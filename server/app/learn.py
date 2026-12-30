"""사전학습 진도 · 필기평가 · 문제은행 — 예전 Google Apps Script(Code-Prelearn.gs)가 하던 일을 이 서버로 옮겼다.

바뀐 점: 학습자는 로그인한 계정으로 구분한다(이름·소속은 계정 값). 그래서 남의 기록을 이름으로 찾아 가로챌 길이 없다.
같은 점: 진도 병합 규칙(이미 제출한 섹션 결과는 안 바뀜), 섹션별로 고르게 20문항 무작위 출제, 보기 순서 섞기,
        채점·합격 판정·제한 시간 확인은 서버가 하고 정답은 학습자에게 내려가지 않는다.
"""
import datetime as dt, json, os, random, re, secrets, time
from typing import Any, Optional

from fastapi import APIRouter, Depends, Request
from pydantic import BaseModel

from . import db

router = APIRouter()
PASS_RATIO = 0.8               # 필기평가 합격, 사전학습 섹션 통과(1~2문항이라 사실상 다 맞혀야 통과)
PRE_PASS_PCT = 60              # 사전학습 전체 정답률이 이 이상이면 필기평가가 열린다
HELP_AFTER = 3                 # 한 섹션을 이보다 많이 풀고도 통과하지 못하면 관리자에게 「도움 필요」로 보인다(막지는 않는다)
EXAM_SIZE = 20
EXAM_TIME_LIMIT_SEC = 30 * 60
EXAM_GRACE_SEC = 60
EXAM_DAILY_LIMIT = 3          # 외부 교육생의 설비별 하루(한국 시간) 필기평가 응시 횟수. 직원은 제한 없음
COURSE_SECTIONS = json.load(open(os.path.join(os.path.dirname(__file__), "course_sections.json"), encoding="utf-8"))
EQUIP_RE = re.compile(r"^[a-z0-9_-]{1,20}$")
CODE_RE = re.compile(r"^[0-9A-Za-z._-]{1,20}$")
ID_RE = re.compile(r"^[A-Za-z0-9_-]{1,60}$")


def _m():
    from . import main  # main 이 이 모듈을 불러오므로 늦게 가져온다
    return main


def _need_user(req: Request):
    return _m().need_user(req)

def _need_admin(req: Request):
    return _m().need_admin(req)


# ── 콘텐츠(문제은행·퀴즈 수정본) ──
def get_content(key: str) -> dict:
    r = db.q1("SELECT value FROM content WHERE key=?", (key,))
    return json.loads(r["value"]) if r else {}

def put_content(c, key: str, value: dict, who: str):
    c.execute("INSERT INTO content(key,value,updated_at,updated_by) VALUES(?,?,datetime('now'),?) "
              "ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_at=excluded.updated_at, updated_by=excluded.updated_by",
              (key, json.dumps(value, ensure_ascii=False), who))


# ── 입력 정리(Code-Prelearn.gs 와 같은 규칙) ──
def _s(v, n=200) -> str:
    return str("" if v is None else v)[:n]

def _i(v, lo, hi) -> int:
    try:
        n = int(v)
    except (TypeError, ValueError):
        return lo
    return max(lo, min(hi, n))

def _clean_progress(p) -> Optional[dict]:
    if not isinstance(p, dict):
        return None
    total = _i(p.get("quizTotal"), 0, 100)
    score = min(_i(p.get("quizScore"), 0, 100), total)
    picks = {}
    if isinstance(p.get("picks"), dict):
        for k in list(p["picks"])[:10]:
            picks[_s(k, 5)] = _i(p["picks"][k], 0, 20)
    return {"viewed": bool(p.get("viewed")), "quizScore": score, "quizTotal": total,
            "passed": total > 0 and score / total >= PASS_RATIO,  # 합격은 점수로 다시 계산
            "attempts": _i(p.get("attempts"), 0, 9999), "at": _i(p.get("at"), 0, 9999),  # at: 점수·고른 답이 몇 번째 응시의 것인지(0 = attempts 와 같음)
            "picks": picks, "rv": bool(p.get("rv"))}

def _clean_course(c) -> dict:
    c = c if isinstance(c, dict) else {}
    out = {"progress": {}, "startedAt": _s(c.get("startedAt"), 40)}
    if c.get("completedAt"):
        out["completedAt"] = _s(c["completedAt"], 40)
    last = c.get("last")
    if isinstance(last, dict) and CODE_RE.match(str(last.get("code", ""))):
        out["last"] = {"code": str(last["code"]), "li": _i(last.get("li"), 0, 500)}
    prog = c.get("progress") if isinstance(c.get("progress"), dict) else {}
    for code in list(prog)[:60]:
        if CODE_RE.match(code):
            cp = _clean_progress(prog[code])
            if cp:
                out["progress"][code] = cp
    return out

def _clean_record(rec: dict) -> dict:
    courses = rec.get("courses") if isinstance(rec.get("courses"), dict) else {}
    return {"orgType": _s(rec.get("orgType"), 60), "contact": _s(rec.get("contact"), 60),
            "startedAt": _s(rec.get("startedAt"), 40),
            "courses": {eq: _clean_course(courses[eq]) for eq in list(courses)[:10] if EQUIP_RE.match(eq)}}

def _merge_prog(o, i):
    """제출한 섹션 결과는 그대로 둔다. 예외는 미통과 섹션의 재응시 하나뿐:
    슬라이드를 끝까지 다시 봤다는 표시(rv)가 먼저 저장돼 있고, 응시 횟수가 정확히 1 늘었을 때만 새 결과를 받는다.
    횟수 제한은 없고, 점수는 지금까지 가장 높은 것을 남긴다."""
    if not o:
        return i
    if not i or o.get("passed"):
        return o
    oa, ia = o.get("attempts") or 1, i.get("attempts") or 1
    if o.get("rv") and ia == oa + 1:
        if i["quizScore"] * o["quizTotal"] < o["quizScore"] * i["quizTotal"]:
            return {**o, "at": o.get("at") or oa, "attempts": ia, "rv": False}
        return {**i, "rv": False}
    if i.get("rv") and ia == oa:
        return {**o, "rv": True}
    return o

def _merge(ex: dict, inc: dict) -> dict:
    """이미 제출한 섹션 결과와 시작·완료 시각은 어떤 요청으로도 바뀌지 않는다(두 탭에서 따로 제출해 덮어쓰기·재응시 방지)."""
    out = dict(ex)
    out["orgType"] = inc["orgType"] or ex.get("orgType", "")
    out["contact"] = inc["contact"] or ex.get("contact", "")
    courses = {}
    for eq in set(ex.get("courses", {})) | set(inc["courses"]):
        oc, ic = ex.get("courses", {}).get(eq), inc["courses"].get(eq)
        if not oc:
            courses[eq] = ic
            continue
        ip, op = (ic or {}).get("progress", {}), oc.get("progress", {})
        prog = {code: _merge_prog(op.get(code), ip.get(code)) for code in set(op) | set(ip)}
        course = {"progress": prog, "startedAt": oc.get("startedAt") or (ic or {}).get("startedAt", "")}
        last = (ic or {}).get("last") or oc.get("last")
        if last:
            course["last"] = last
        done = oc.get("completedAt") or (ic or {}).get("completedAt")
        if done:
            course["completedAt"] = done
        courses[eq] = course
    out["courses"] = courses
    return out

def _now_iso() -> str:
    return time.strftime("%Y-%m-%dT%H:%M:%S", time.gmtime()) + ".000Z"

def _with_account(rec: dict, u) -> dict:
    rec = dict(rec)
    rec["name"], rec["org"] = u["name"], u["org"]
    return rec


# ── 학습자: 사전학습 ──
class PrelearnIn(BaseModel):
    record: dict

@router.get("/api/prelearn")
def prelearn_get(u=Depends(_need_user)):
    r = db.q1("SELECT rec FROM prelearn WHERE user_id=?", (u["id"],))
    return {"quizOverrides": get_content("quiz_overrides"),
            "record": _with_account(json.loads(r["rec"]), u) if r else None}

@router.post("/api/prelearn")
def prelearn_save(body: PrelearnIn, u=Depends(_need_user)):
    if len(json.dumps(body.record)) > 60000:
        _m().err(413, "too_large")
    inc = _clean_record(body.record)
    with db.tx() as c:
        r = c.execute("SELECT rec FROM prelearn WHERE user_id=?", (u["id"],)).fetchone()
        if r:
            saved = _merge(json.loads(r["rec"]), inc)
        else:
            saved = inc
            saved["id"] = "pl_" + secrets.token_hex(10)  # 퀴즈 문항 고르기·보기 섞기의 시드라 한 번 정하면 안 바뀐다
            saved["shuf"] = 1
            saved["startedAt"] = saved["startedAt"] or _now_iso()
        saved["lastActivityAt"] = _now_iso()
        c.execute("INSERT INTO prelearn(user_id,rec,updated_at) VALUES(?,?,datetime('now')) "
                  "ON CONFLICT(user_id) DO UPDATE SET rec=excluded.rec, updated_at=excluded.updated_at",
                  (u["id"], json.dumps(saved, ensure_ascii=False)))
    return {"ok": True, "id": saved["id"], "record": _with_account(saved, u)}


# ── 과정(사전학습 → 필기평가 → 이수) 상태 ──
def _kst_day_start() -> float:
    """오늘 한국 시간 0시의 epoch 초"""
    now = dt.datetime.now(dt.timezone.utc) + dt.timedelta(hours=9)
    return (now.replace(hour=0, minute=0, second=0, microsecond=0) - dt.timedelta(hours=9)).timestamp()

def _kst_date(iso) -> Optional[str]:
    """저장된 UTC 시각 → 한국 날짜(YYYY-MM-DD). 새벽에 합격해도 이수일이 하루 앞서지 않게"""
    try:
        return (dt.datetime.fromisoformat(str(iso)[:19]) + dt.timedelta(hours=9)).date().isoformat()
    except ValueError:
        return str(iso)[:10] or None

def _unlocked_set(u) -> set:
    return {x for x in (u["exam_unlock"] or "").split(",") if x}

def _pre_state(codes, prog: dict) -> dict:
    """사전학습 상태. 모든 섹션을 냈고 전체 정답률이 기준 이상이면 done, 모자라면 need(더 맞혀야 할 문항 수)"""
    got = [(c, prog[c]) for c in codes if c in prog]
    correct, total = sum(p.get("quizScore") or 0 for _, p in got), sum(p.get("quizTotal") or 0 for _, p in got)
    all_in, enough = len(got) == len(codes), total > 0 and correct * 100 >= PRE_PASS_PCT * total
    return {"submitted": len(got), "passed": sum(1 for _, p in got if p.get("passed")), "correct": correct, "quizTotal": total,
            "prePct": correct * 100 // total if total else None, "prelearnDone": all_in and enough,
            "need": max(0, -(-PRE_PASS_PCT * total // 100) - correct) if all_in else None,
            "weak": [c for c, p in got if not p.get("passed")],
            "stuck": [c for c, p in got if not p.get("passed") and (p.get("attempts") or 1) > HELP_AFTER]}

def course_status(u, rec=None, results=None) -> dict:
    """설비별 진행: 사전학습 제출·통과 섹션, 필기평가가 열렸는지, 오늘 남은 응시, 최고 점수, 이수일.
    필기평가는 교육생·직원 모두 사전학습 모든 섹션의 퀴즈를 내고 전체 정답률이 60% 이상이면 열린다.
    관리자 본인과, 관리자가 열어 준 설비만 바로 열린다. 하루 응시 횟수는 직원에게 두지 않는다."""
    if rec is None:
        r = db.q1("SELECT rec FROM prelearn WHERE user_id=?", (u["id"],))
        rec = json.loads(r["rec"]) if r else {}
    if results is None:
        results = [json.loads(r["doc"]) for r in db.q("SELECT doc FROM exam_results WHERE user_id=? ORDER BY submitted_at", (u["id"],))]
    day0 = _kst_day_start()
    started_today = {}
    for r in db.q("SELECT equip, COUNT(*) n FROM exam_sessions WHERE user_id=? AND started_at>=? GROUP BY equip", (u["id"], day0)):
        started_today[r["equip"]] = r["n"]
    staff, admin, opened = u["kind"] == "internal", _m().public_user(u)["admin"], _unlocked_set(u)
    out = {}
    for eq, codes in COURSE_SECTIONS.items():
        prog = ((rec.get("courses") or {}).get(eq) or {}).get("progress") or {}
        pre = _pre_state(codes, prog)
        mine = [x for x in results if x.get("equipment") == eq]
        first_pass = next((x for x in mine if x.get("passed")), None)
        used = started_today.get(eq, 0)
        is_open = admin or eq in opened or pre["prelearnDone"]
        out[eq] = {"sections": len(codes), **pre, "started": bool(prog),
                   "examOpen": is_open, "openedByAdmin": eq in opened, "needHelp": bool(pre["stuck"]) and not is_open,
                   "examTries": len(mine), "best": max((x.get("pct", 0) for x in mine), default=None),
                   "todayLeft": None if staff else max(0, EXAM_DAILY_LIMIT - used),
                   "completedAt": _kst_date(first_pass.get("submittedAt")) if first_pass else None}
    return out

@router.get("/api/course/status")
def course_status_api(u=Depends(_need_user)):
    return {"courses": course_status(u), "dailyLimit": EXAM_DAILY_LIMIT, "passRatio": PASS_RATIO, "prePassPct": PRE_PASS_PCT,
            "accessUntil": u["access_until"] if u["kind"] == "external" else None}


# ── 학습자: 필기평가 ──
def _cmp_key(code: str):
    return [int(x) if x.isdigit() else 0 for x in str(code).split(".")]

def _drawable(bank_eq) -> dict:
    """출제할 문항만. 관리자가 「출제 안 함」(off)으로 둔 문항은 원문을 그대로 두고 시험에만 내지 않는다."""
    out = {}
    for code, items in (bank_eq or {}).items():
        on = [q for q in items if not q.get("off")] if isinstance(items, list) else []
        if on:
            out[code] = on
    return out

def _pick(bank_eq: dict, n: int) -> list:
    bank_eq = _drawable(bank_eq)
    codes = list(bank_eq)
    random.shuffle(codes)
    lists = []
    for c in codes:
        items = [{"s": c, "q": q} for q in bank_eq[c]]
        random.shuffle(items)
        lists.append(items)
    out, rnd = [], 0
    while len(out) < n:
        added = False
        for lst in lists:
            if len(out) >= n:
                break
            if len(lst) > rnd:
                out.append(lst[rnd])
                added = True
        if not added:
            break
        rnd += 1
    return sorted(out, key=lambda x: _cmp_key(x["s"]))

def _active_exam(c, uid: int, eq: str):
    """아직 내지 않았고 제한 시간이 남은 응시(새로고침·연결 끊김 뒤 이어 본다). 없으면 None"""
    return c.execute("SELECT * FROM exam_sessions WHERE user_id=? AND equip=? AND result IS NULL AND questions<>'' AND started_at>? "
                     "ORDER BY started_at DESC LIMIT 1", (uid, eq, time.time() - EXAM_TIME_LIMIT_SEC)).fetchone()

def _time_left(s) -> int:
    return max(0, int(EXAM_TIME_LIMIT_SEC - (time.time() - s["started_at"])))

def _resume_out(s) -> dict:
    return {"ok": True, "examId": s["id"], "timeLimitSec": EXAM_TIME_LIMIT_SEC, "timeLeftSec": _time_left(s), "resumed": True,
            "questions": json.loads(s["questions"]), "picks": json.loads(s["picks"])}

@router.get("/api/exam/info")
def exam_info(u=Depends(_need_user)):
    bank = get_content("exam_bank")
    eq_info = {}
    for eq, secs in bank.items():
        cnt = sum(len(v) for v in _drawable(secs).values())
        if cnt:
            eq_info[eq] = {"count": cnt, "size": min(EXAM_SIZE, cnt)}
    active = {}
    with db.tx() as c:
        for eq in COURSE_SECTIONS:
            s = _active_exam(c, u["id"], eq)
            if s:
                active[eq] = {"timeLeftSec": _time_left(s), "answered": len(json.loads(s["picks"])), "total": len(json.loads(s["items"]))}
    return {"equipment": eq_info, "timeLimitSec": EXAM_TIME_LIMIT_SEC, "passRatio": PASS_RATIO,
            "courses": course_status(u), "dailyLimit": EXAM_DAILY_LIMIT, "active": active}

class ExamStartIn(BaseModel):
    equipment: str
    orgType: str = ""
    contact: str = ""

@router.post("/api/exam/start")
def exam_start(body: ExamStartIn, u=Depends(_need_user)):
    eq = body.equipment.strip().lower()
    if not EQUIP_RE.match(eq):
        _m().err(400, "invalid_start")
    with db.tx() as c:  # 보던 시험이 있으면 새로 뽑지 않고 그대로 이어 준다(응시 횟수도 줄지 않는다)
        s = _active_exam(c, u["id"], eq)
    if s:
        return _resume_out(s)
    picked = _pick(get_content("exam_bank").get(eq), EXAM_SIZE)
    if not picked:
        _m().err(404, "no_questions")
    st = course_status(u).get(eq)
    if st and not st["examOpen"]:
        _m().err(403, "prelearn_required")
    if st and st["todayLeft"] is not None and st["todayLeft"] <= 0:
        _m().err(429, "daily_limit")
    q_out, items = [], []
    for i, it in enumerate(picked):
        order = list(range(len(it["q"]["choices"])))
        random.shuffle(order)
        q_out.append({"id": i, "sec": it["s"], "q": it["q"]["q"], "choices": [it["q"]["choices"][k] for k in order]})
        items.append({"s": it["s"], "a": order.index(it["q"]["answer"])})
    exam_id = "ex_" + secrets.token_hex(12)
    info = {"orgType": _s(body.orgType, 60), "contact": _s(body.contact, 60)}
    with db.tx() as c:
        c.execute("DELETE FROM exam_sessions WHERE started_at < ?", (time.time() - 3 * 86400,))  # 하루 응시 횟수를 세야 해서 사흘 둔다
        s = _active_exam(c, u["id"], eq)  # 거의 동시에 두 번 눌렀을 때
        if s:
            return _resume_out(s)
        # 횟수는 저장과 한 묶음으로 다시 센다(동시에 여러 번 눌러도 한도를 못 넘게)
        if u["kind"] != "internal" and c.execute("SELECT COUNT(*) FROM exam_sessions WHERE user_id=? AND equip=? AND started_at>=?",
                                                 (u["id"], eq, _kst_day_start())).fetchone()[0] >= EXAM_DAILY_LIMIT:
            _m().err(429, "daily_limit")
        c.execute("INSERT INTO exam_sessions(id,user_id,equip,info,items,started_at,questions) VALUES(?,?,?,?,?,?,?)",
                  (exam_id, u["id"], eq, json.dumps(info), json.dumps(items), time.time(), json.dumps(q_out, ensure_ascii=False)))
    return {"ok": True, "examId": exam_id, "timeLimitSec": EXAM_TIME_LIMIT_SEC, "timeLeftSec": EXAM_TIME_LIMIT_SEC, "questions": q_out}

class ExamPicksIn(BaseModel):
    examId: str
    picks: dict[str, int]

@router.post("/api/exam/picks")
def exam_picks(body: ExamPicksIn, u=Depends(_need_user)):
    """고른 답을 고를 때마다 저장한다. 채점은 제출할 때만 하고 맞았는지는 알려 주지 않는다."""
    with db.tx() as c:
        s = c.execute("SELECT * FROM exam_sessions WHERE id=? AND user_id=?", (body.examId, u["id"])).fetchone()
        if not s:
            _m().err(404, "session_lost")
        if s["result"]:
            return {"ok": True}
        if time.time() - s["started_at"] > EXAM_TIME_LIMIT_SEC + EXAM_GRACE_SEC:
            return _expired()
        n, picks = len(json.loads(s["items"])), json.loads(s["picks"])
        for k, v in body.picks.items():
            if not re.fullmatch(r"\d{1,2}", k) or int(k) >= n or not 0 <= v <= 5:
                _m().err(400, "bad_pick")
            picks[str(int(k))] = v
        c.execute("UPDATE exam_sessions SET picks=? WHERE id=?", (json.dumps(picks), s["id"]))
    return {"ok": True, "answered": len(picks)}

class ExamSubmitIn(BaseModel):
    examId: str
    answers: list = []

@router.post("/api/exam/submit")
def exam_submit(body: ExamSubmitIn, u=Depends(_need_user)):
    if not ID_RE.match(body.examId or ""):
        _m().err(400, "invalid_exam")
    with db.tx() as c:
        s = c.execute("SELECT * FROM exam_sessions WHERE id=? AND user_id=?", (body.examId, u["id"])).fetchone()
        if not s:
            _m().err(404, "session_lost")
        if s["result"]:  # 같은 응시를 다시 보내면 같은 결과
            return json.loads(s["result"])
        elapsed = round(time.time() - s["started_at"])
        if elapsed > EXAM_TIME_LIMIT_SEC + EXAM_GRACE_SEC:
            return _expired()  # 기록은 남긴다: 지우면 시간을 넘긴 응시가 하루 횟수에서 빠진다
        items, ans, saved = json.loads(s["items"]), body.answers, json.loads(s["picks"])
        score, agg = 0, {}
        for i, it in enumerate(items):
            got = ans[i] if i < len(ans) and isinstance(ans[i], int) and not isinstance(ans[i], bool) else -1
            if got < 0:
                got = saved.get(str(i), -1)  # 다른 기기에서 고른 답
            ok = got == it["a"]
            score += ok
            a = agg.setdefault(it["s"], {"code": it["s"], "correct": 0, "total": 0})
            a["total"] += 1
            a["correct"] += ok
        total = len(items)
        sections = [agg[k] for k in sorted(agg, key=_cmp_key)]
        info = json.loads(s["info"])
        rid = "exam_" + secrets.token_hex(10)
        doc = {"id": rid, "equipment": s["equip"], "traineeName": u["name"], "traineeOrg": u["org"],
               "traineeEmail": u["email"], "traineeOrgType": info.get("orgType", ""), "traineeContact": info.get("contact", ""),
               "score": score, "total": total, "pct": round(score / total * 100), "passed": score / total >= PASS_RATIO,
               "durationSec": elapsed, "sections": sections, "submittedAt": _now_iso()}
        c.execute("INSERT INTO exam_results(id,user_id,doc) VALUES(?,?,?)", (rid, u["id"], json.dumps(doc, ensure_ascii=False)))
        out = {"ok": True, "id": rid, "score": score, "total": total, "pct": doc["pct"], "passed": doc["passed"],
               "durationSec": elapsed, "sections": sections}
        c.execute("UPDATE exam_sessions SET result=? WHERE id=?", (json.dumps(out), s["id"]))
    return out

def _expired():
    from fastapi.responses import JSONResponse
    return JSONResponse({"detail": "expired"}, status_code=410)


# ── 관리자 ──
@router.get("/api/admin/learning")
def admin_learning(a=Depends(_need_admin)):
    recs = []
    for r in db.q("SELECT p.rec, u.name, u.org, u.email FROM prelearn p JOIN users u ON u.id=p.user_id ORDER BY p.updated_at DESC"):
        rec = json.loads(r["rec"])
        rec.update({"name": r["name"], "org": r["org"], "email": r["email"]})
        recs.append(rec)
    exams = [json.loads(r["doc"]) for r in db.q("SELECT doc FROM exam_results ORDER BY submitted_at DESC LIMIT 5000")]
    # 과정 현황: 승인된 교육생과 직원 한 명당(관리자는 기록이 있을 때만) 설비별 상태
    people = []
    by_user = {}
    for r in db.q("SELECT user_id, doc FROM exam_results WHERE user_id IS NOT NULL ORDER BY submitted_at"):
        by_user.setdefault(r["user_id"], []).append(json.loads(r["doc"]))
    recs_by_user = {r["user_id"]: json.loads(r["rec"]) for r in db.q("SELECT user_id, rec FROM prelearn")}
    for u in db.q("SELECT * FROM users WHERE status='approved' ORDER BY id"):
        admin = _m().public_user(u)["admin"]
        if admin and u["id"] not in recs_by_user and u["id"] not in by_user:
            continue
        people.append({"id": u["id"], "name": u["name"], "org": u["org"], "email": u["email"], "kind": u["kind"], "admin": admin,
                       "accessUntil": u["access_until"], "lastActivityAt": (recs_by_user.get(u["id"]) or {}).get("lastActivityAt"),
                       "courses": course_status(u, recs_by_user.get(u["id"], {}), by_user.get(u["id"], []))})
    return {"records": recs, "examResults": exams, "people": people, "dailyLimit": EXAM_DAILY_LIMIT, "prePassPct": PRE_PASS_PCT, "helpAfter": HELP_AFTER,
            "quizOverrides": get_content("quiz_overrides"), "examBank": get_content("exam_bank")}

class ExamUnlockIn(BaseModel):
    equipment: str
    open: bool

@router.post("/api/admin/users/{uid}/exam-unlock")
def admin_exam_unlock(uid: int, body: ExamUnlockIn, req: Request, a=Depends(_need_admin)):
    """사전학습을 마치지 않은 교육생에게 필기평가를 바로 열어 준다(경력자·재교육). 닫으면 원래 규칙으로 돌아간다."""
    eq = body.equipment.strip().lower()
    if eq not in COURSE_SECTIONS:
        _m().err(400, "bad_equipment")
    with db.tx() as c:
        u = c.execute("SELECT * FROM users WHERE id=?", (uid,)).fetchone()
        if not u:
            _m().err(404, "no_user")
        s = _unlocked_set(u)
        s = (s | {eq}) if body.open else (s - {eq})
        c.execute("UPDATE users SET exam_unlock=? WHERE id=?", (",".join(sorted(s)), uid))
        db.audit(c, a["email"], "exam_unlock" if body.open else "exam_relock", u["email"], eq, _m().client_ip(req))
    return {"ok": True}

class IdsIn(BaseModel):
    ids: list

@router.post("/api/admin/learning/delete-records")
def admin_del_records(body: IdsIn, req: Request, a=Depends(_need_admin)):
    ids = {str(x) for x in body.ids}
    n = 0
    with db.tx() as c:
        for r in c.execute("SELECT user_id, rec FROM prelearn").fetchall():
            if json.loads(r["rec"]).get("id") in ids:
                c.execute("DELETE FROM prelearn WHERE user_id=?", (r["user_id"],))
                n += 1
        db.audit(c, a["email"], "prelearn_delete", ",".join(sorted(ids))[:200], f"{n}건", _m().client_ip(req))
    return {"ok": True, "deleted": n}

@router.post("/api/admin/learning/delete-exams")
def admin_del_exams(body: IdsIn, req: Request, a=Depends(_need_admin)):
    ids = [str(x) for x in body.ids][:500]
    with db.tx() as c:
        n = sum(c.execute("DELETE FROM exam_results WHERE id=?", (i,)).rowcount for i in ids)
        db.audit(c, a["email"], "exam_delete", ",".join(ids)[:200], f"{n}건", _m().client_ip(req))
    return {"ok": True, "deleted": n}

def _valid_pool(lst) -> bool:
    if not isinstance(lst, list) or len(lst) > 100:
        return False
    for q in lst:
        if not isinstance(q, dict) or not isinstance(q.get("q"), dict) or not isinstance(q.get("choices"), list):
            return False
        if not 2 <= len(q["choices"]) <= 6:
            return False
        a = q.get("answer")
        if not isinstance(a, int) or isinstance(a, bool) or not 0 <= a < len(q["choices"]):
            return False
        if "off" in q and not isinstance(q["off"], bool):
            return False
    return True

def _valid_tree(tree) -> bool:
    if not isinstance(tree, dict):
        return False
    for eq, secs in tree.items():
        if not EQUIP_RE.match(eq) or not isinstance(secs, dict):
            return False
        for code, lst in secs.items():
            if not CODE_RE.match(code) or not _valid_pool(lst):
                return False
    return True

class TreeIn(BaseModel):
    value: Any

class SectionIn(BaseModel):
    store: str            # exam(필기평가 문제은행) / quiz(사전학습 퀴즈 수정본)
    equipment: str
    code: str
    items: list
    base: list = []       # 화면이 불러왔을 때의 문항. 지금 저장된 것과 다르면 그사이 다른 관리자가 고친 것이다

@router.post("/api/admin/learning/section")
def admin_save_section(body: SectionIn, req: Request, a=Depends(_need_admin)):
    """문제 관리 화면의 저장: 섹션 하나만 바꾼다. 전체를 덮어쓰면 다른 관리자가 다른 섹션에 저장한 수정이 사라진다."""
    key = {"exam": "exam_bank", "quiz": "quiz_overrides"}.get(body.store)
    if not key or body.code not in COURSE_SECTIONS.get(body.equipment, []) or not _valid_pool(body.items):
        _m().err(400, "invalid_section")
    with db.tx() as c:
        r = c.execute("SELECT value FROM content WHERE key=?", (key,)).fetchone()
        tree = json.loads(r["value"]) if r else {}
        secs = tree.setdefault(body.equipment, {})
        if (secs.get(body.code) or []) != body.base:
            _m().err(409, "changed")
        if body.items:
            secs[body.code] = body.items
        else:
            secs.pop(body.code, None)
        if len(json.dumps(tree)) > 1500000:
            _m().err(413, "too_large")
        put_content(c, key, tree, a["email"])
        db.audit(c, a["email"], key + "_save", f"{body.equipment} {body.code}", f"{len(body.items)}문항", _m().client_ip(req))
    return {"ok": True}

@router.post("/api/admin/learning/exam-bank")
def admin_save_bank(body: TreeIn, req: Request, a=Depends(_need_admin)):
    if not _valid_tree(body.value):
        _m().err(400, "invalid_examBank")
    if len(json.dumps(body.value)) > 700000:
        _m().err(413, "too_large")
    with db.tx() as c:
        put_content(c, "exam_bank", body.value, a["email"])
        db.audit(c, a["email"], "exam_bank_save", "", "", _m().client_ip(req))
    return {"ok": True}

@router.post("/api/admin/learning/quiz-overrides")
def admin_save_overrides(body: TreeIn, req: Request, a=Depends(_need_admin)):
    if not _valid_tree(body.value):
        _m().err(400, "invalid_quizOverrides")
    if len(json.dumps(body.value)) > 400000:
        _m().err(413, "too_large")
    with db.tx() as c:
        put_content(c, "quiz_overrides", body.value, a["email"])
        db.audit(c, a["email"], "quiz_overrides_save", "", "", _m().client_ip(req))
    return {"ok": True}
