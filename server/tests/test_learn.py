"""사전학습 진도 · 필기평가 · 문제은행(서버로 옮긴 Google Apps Script 기능)."""
import time
from fastapi.testclient import TestClient
from app import main, learn
from test_api import client, J, staff, signup, approve, PW  # noqa: F401

def Q(ans=0, n=4):
    return {"q": {"ko": "문제"}, "choices": [{"ko": f"보기{i}"} for i in range(n)], "answer": ans}

BANK = {"smtv": {"1.1": [Q(i % 4) for i in range(8)], "1.2": [Q(i % 4) for i in range(8)], "2.1": [Q(1) for _ in range(8)]}}

def learner(c, email="agent@vn.example", name="Nguyen", org="Agent VN"):
    signup(c, email, name, org)
    admin = TestClient(main.app); staff(admin)
    u = [x for x in admin.get("/api/admin/users").json()["items"] if x["email"] == email][0]
    J(admin, f"/api/admin/users/{u['id']}/approve", {})
    assert J(c, "/api/auth/login", {"email": email, "password": PW}).status_code == 200
    return admin

def finish_prelearn(c, eq="smtv", passed=True):
    """사전학습 모든 섹션 퀴즈를 낸 기록(통과 여부는 passed)"""
    prog = {code: {"viewed": True, "quizScore": 2 if passed else 0, "quizTotal": 2, "attempts": 1} for code in learn.COURSE_SECTIONS[eq]}
    assert J(c, "/api/prelearn", {"record": {"courses": {eq: {"startedAt": "t0", "progress": prog}}}}).status_code == 200

def retake(c, code, att, score, eq="smtv"):
    """att 번째까지 푼 섹션을 다시 보고(rv) att+1 번째로 다시 푼다"""
    save = lambda p: J(c, "/api/prelearn", {"record": {"courses": {eq: {"startedAt": "t0", "progress": {code: p}}}}}).json()["record"]["courses"][eq]["progress"][code]
    save({"quizScore": 0, "quizTotal": 2, "attempts": att, "rv": True})
    return save({"quizScore": score, "quizTotal": 2, "attempts": att + 1, "picks": {"0": att}})

def test_learning_needs_login(client):
    assert client.get("/api/prelearn").status_code == 401
    assert J(client, "/api/exam/start", {"equipment": "smtv"}).status_code == 401
    assert client.get("/api/admin/learning").status_code == 401

def test_prelearn_record_is_per_account_and_keeps_submitted(client):
    learner(client)
    r = client.get("/api/prelearn").json()
    assert r["record"] is None and r["quizOverrides"] == {}
    rec = {"name": "남의 이름", "org": "가짜", "orgType": "Agent", "courses": {"smtv": {"startedAt": "t0", "progress": {
        "1.1": {"viewed": True, "quizScore": 2, "quizTotal": 2, "passed": False, "attempts": 1}}}}}
    s = J(client, "/api/prelearn", {"record": rec}).json()
    assert s["id"].startswith("pl_") and s["record"]["name"] == "Nguyen" and s["record"]["org"] == "Agent VN"
    assert s["record"]["courses"]["smtv"]["progress"]["1.1"]["passed"] is True  # 합격은 서버가 점수로 다시 계산
    # 이미 낸 섹션은 덮어쓸 수 없고, 새 섹션은 더해진다
    rec["courses"]["smtv"]["progress"]["1.1"]["quizScore"] = 0
    rec["courses"]["smtv"]["progress"]["1.2"] = {"viewed": True, "quizScore": 1, "quizTotal": 2}
    s2 = J(client, "/api/prelearn", {"record": rec}).json()
    p = s2["record"]["courses"]["smtv"]["progress"]
    assert s2["id"] == s["id"] and p["1.1"]["quizScore"] == 2 and p["1.2"]["passed"] is False
    # 다른 계정은 남의 기록을 못 본다
    other = TestClient(main.app); learner(other, "b@vn.example", "Tran", "B")
    assert other.get("/api/prelearn").json()["record"] is None

def test_exam_flow_grades_on_server(client):
    admin = learner(client)
    assert J(client, "/api/admin/learning/exam-bank", {"value": BANK}).status_code == 403
    assert J(admin, "/api/admin/learning/exam-bank", {"value": BANK}).json()["ok"]
    info = client.get("/api/exam/info").json()
    assert info["equipment"]["smtv"] == {"count": 24, "size": 20} and info["timeLimitSec"] == 1800
    finish_prelearn(client)
    st = J(client, "/api/exam/start", {"equipment": "smtv"}).json()
    qs = st["questions"]
    assert len(qs) == 20 and all("answer" not in q for q in qs)
    assert {q["sec"] for q in qs} == {"1.1", "1.2", "2.1"}  # 섹션별로 고르게
    sess = __import__("app.db", fromlist=["q1"]).q1("SELECT items FROM exam_sessions WHERE id=?", (st["examId"],))
    import json as _j
    right = [it["a"] for it in _j.loads(sess["items"])]
    ans = right[:16] + [(a + 1) % 4 for a in right[16:]]
    r = J(client, "/api/exam/submit", {"examId": st["examId"], "answers": ans}).json()
    assert r["score"] == 16 and r["pct"] == 80 and r["passed"] is True
    assert J(client, "/api/exam/submit", {"examId": st["examId"], "answers": right}).json()["score"] == 16  # 다시 내도 같은 결과
    res = admin.get("/api/admin/learning").json()["examResults"]
    assert len(res) == 1 and res[0]["traineeName"] == "Nguyen" and res[0]["traineeEmail"] == "agent@vn.example"

def test_exam_time_limit_and_owner(client, monkeypatch):
    admin = learner(client)
    J(admin, "/api/admin/learning/exam-bank", {"value": BANK})
    finish_prelearn(client)
    st = J(client, "/api/exam/start", {"equipment": "smtv"}).json()
    other = TestClient(main.app); learner(other, "b@vn.example", "Tran", "B")
    assert J(other, "/api/exam/submit", {"examId": st["examId"], "answers": []}).status_code == 404  # 남의 응시
    t0 = time.time()
    monkeypatch.setattr(learn.time, "time", lambda: t0 + 1800 + 61)
    assert J(client, "/api/exam/submit", {"examId": st["examId"], "answers": []}).status_code == 410

def test_no_bank_and_bad_input(client):
    admin = learner(client)
    assert J(client, "/api/exam/start", {"equipment": "smtv"}).status_code == 404
    assert J(client, "/api/exam/start", {"equipment": "../x"}).status_code == 400
    bad = {"smtv": {"1.1": [{"q": {}, "choices": [{}], "answer": 0}]}}
    assert J(admin, "/api/admin/learning/exam-bank", {"value": bad}).status_code == 400
    assert J(admin, "/api/admin/learning/quiz-overrides", {"value": {"smtv": {"1.1": [Q(5)]}}}).status_code == 400

def test_admin_overrides_and_delete(client):
    admin = learner(client)
    assert J(admin, "/api/admin/learning/quiz-overrides", {"value": {"smtv": {"1.1": [Q(1)]}}}).json()["ok"]
    assert client.get("/api/prelearn").json()["quizOverrides"]["smtv"]["1.1"][0]["answer"] == 1
    rid = J(client, "/api/prelearn", {"record": {"courses": {}}}).json()["id"]
    d = admin.get("/api/admin/learning").json()
    assert d["records"][0]["id"] == rid and d["records"][0]["email"] == "agent@vn.example"
    assert J(admin, "/api/admin/learning/delete-records", {"ids": [rid]}).json()["deleted"] == 1
    assert admin.get("/api/admin/learning").json()["records"] == []
    assert any(a["action"] == "prelearn_delete" for a in admin.get("/api/admin/audit").json()["items"])

def test_prelearn_retake_rules(client):
    """미통과 섹션 재응시: 슬라이드를 다시 본 표시(rv)가 먼저 있어야 하고, 한 번에 1회씩. 통과한 섹션은 못 바꾼다."""
    learner(client)
    def save(progress, last=None):
        c = {"startedAt": "t0", "progress": progress}
        if last: c["last"] = last
        return J(client, "/api/prelearn", {"record": {"courses": {"smtv": c}}}).json()["record"]["courses"]["smtv"]
    fail = lambda att, score=0, rv=False: {"viewed": True, "quizScore": score, "quizTotal": 2, "attempts": att, "rv": rv}
    c = save({"1.1": fail(1), "1.2": fail(1, 2)}, {"code": "1.3", "li": 4})
    assert c["last"] == {"code": "1.3", "li": 4} and c["progress"]["1.2"]["passed"]
    assert save({"1.1": fail(2, 2)})["progress"]["1.1"]["attempts"] == 1          # 다시 보기 전 재응시는 거절
    assert save({"1.1": fail(1, 0, True)})["progress"]["1.1"]["rv"] is True        # 끝까지 다시 봄
    assert save({"1.1": fail(3, 2)})["progress"]["1.1"]["attempts"] == 1          # 횟수를 건너뛸 수 없다
    p = save({"1.1": fail(2, 1)})["progress"]["1.1"]                                # 2회차 저장(1/2 → 미통과)
    assert p["attempts"] == 2 and p["quizScore"] == 1 and p["rv"] is False
    assert save({"1.1": fail(2, 2)})["progress"]["1.1"]["quizScore"] == 1          # 같은 회차는 덮어쓰지 못함
    save({"1.1": fail(2, 1, True)}); p = save({"1.1": fail(3, 2)})["progress"]["1.1"]
    assert p["attempts"] == 3 and p["passed"]
    assert save({"1.1": fail(3, 0, True)})["progress"]["1.1"]["rv"] is False       # 통과 뒤에는 그대로
    assert save({"1.2": fail(2, 0)})["progress"]["1.2"]["passed"]                  # 통과한 섹션은 못 바꾼다

def test_prelearn_retake_has_no_limit_and_keeps_best(client):
    admin = learner(client)
    J(client, "/api/prelearn", {"record": {"courses": {"smtv": {"startedAt": "t0", "progress": {"1.1.1": {"quizScore": 0, "quizTotal": 2, "attempts": 1}}}}}})
    p = retake(client, "1.1.1", 1, 1); assert (p["quizScore"], p["attempts"], p["picks"]) == (1, 2, {"0": 1})
    p = retake(client, "1.1.1", 2, 0)                                                   # 낮아져도 높은 점수와 그때 고른 답이 남는다
    assert (p["quizScore"], p["attempts"], p["at"], p["picks"]) == (1, 3, 2, {"0": 1})
    row = lambda: [x for x in admin.get("/api/admin/learning").json()["people"] if x["email"] == "agent@vn.example"][0]
    assert not row()["courses"]["smtv"]["needHelp"]                                   # 3번까지는 표시하지 않는다
    retake(client, "1.1.1", 3, 0); c = row()["courses"]["smtv"]
    assert c["needHelp"] and c["stuck"] == ["1.1.1"]                                    # 4번째에도 못 넘으면 도움 필요
    uid = row()["id"]
    J(admin, f"/api/admin/users/{uid}/exam-unlock", {"equipment": "smtv", "open": True}); assert not row()["courses"]["smtv"]["needHelp"]
    J(admin, f"/api/admin/users/{uid}/exam-unlock", {"equipment": "smtv", "open": False})
    for i in range(4, 60): p = retake(client, "1.1.1", i, 0)
    assert p["attempts"] == 60                                                        # 막히지 않는다
    p = retake(client, "1.1.1", 60, 2); assert p["passed"] and not row()["courses"]["smtv"]["needHelp"]


# ── 과정: 사전학습 → 필기평가 → 이수 ──
def test_exam_opens_at_60_percent(client):
    admin = learner(client)
    J(admin, "/api/admin/learning/exam-bank", {"value": BANK})
    st = client.get("/api/course/status").json()["courses"]["smtv"]
    assert st["examOpen"] is False and st["sections"] == len(learn.COURSE_SECTIONS["smtv"]) and st["todayLeft"] == 3
    r = J(client, "/api/exam/start", {"equipment": "smtv"})
    assert r.status_code == 403 and r.json()["detail"] == "prelearn_required"
    # 섹션 하나만 남겨 두면 아직 잠김
    codes = learn.COURSE_SECTIONS["smtv"]
    J(client, "/api/prelearn", {"record": {"courses": {"smtv": {"progress": {c: {"quizScore": 0, "quizTotal": 2, "attempts": 1} for c in codes[:-1]}}}}})
    assert client.get("/api/course/status").json()["courses"]["smtv"]["examOpen"] is False
    # 다 냈어도 정답률이 60% 미만이면 잠겨 있고, 더 맞혀야 할 문항 수를 알려 준다(16섹션 32문항 → 20개부터)
    n = len(codes); assert n == 16
    J(client, "/api/prelearn", {"record": {"courses": {"smtv": {"progress": {codes[-1]: {"quizScore": 0, "quizTotal": 2, "attempts": 1}}}}}})
    st = client.get("/api/course/status").json()["courses"]["smtv"]
    assert not st["examOpen"] and not st["prelearnDone"] and (st["prePct"], st["need"], len(st["weak"])) == (0, 20, 16)
    assert J(client, "/api/exam/start", {"equipment": "smtv"}).json()["detail"] == "prelearn_required"
    for i, c in enumerate(codes[:10]):
        retake(client, c, 1, 2)
        st = client.get("/api/course/status").json()["courses"]["smtv"]
        assert st["need"] == 20 - 2 * (i + 1) and st["examOpen"] is (i == 9)
    assert st["prelearnDone"] and st["passed"] == 10 and st["prePct"] == 62   # 통과 못 한 섹션이 있어도 전체가 넘으면 열린다
    assert J(client, "/api/exam/start", {"equipment": "smtv"}).status_code == 200
    # 다른 설비는 따로 잠김
    assert client.get("/api/course/status").json()["courses"]["nbga"]["examOpen"] is False

def new_exam(c, eq="smtv"):
    """새 시험을 하나 시작하고, 다음에 또 새로 시작할 수 있게 이어 보기 대상에서 뺀다."""
    from app import db
    eid = J(c, "/api/exam/start", {"equipment": eq}).json()["examId"]
    with db.tx() as k:
        k.execute("UPDATE exam_sessions SET questions='' WHERE id=?", (eid,))
    return eid

def test_exam_daily_limit_and_completion(client, monkeypatch):
    import json as _j
    from app import db
    admin = learner(client)
    J(admin, "/api/admin/learning/exam-bank", {"value": BANK})
    finish_prelearn(client)
    ids = [new_exam(client) for _ in range(3)]
    r = J(client, "/api/exam/start", {"equipment": "smtv"})
    assert r.status_code == 429 and r.json()["detail"] == "daily_limit"
    assert client.get("/api/course/status").json()["courses"]["smtv"]["todayLeft"] == 0
    # 합격하면 이수일이 생긴다
    right = [it["a"] for it in _j.loads(db.q1("SELECT items FROM exam_sessions WHERE id=?", (ids[0],))["items"])]
    assert J(client, "/api/exam/submit", {"examId": ids[0], "answers": right}).json()["passed"]
    st = client.get("/api/course/status").json()["courses"]["smtv"]
    assert st["completedAt"] and st["best"] == 100 and st["examTries"] == 1
    # 다음 날(한국 시간)에는 다시 3회
    t0 = time.time()
    monkeypatch.setattr(learn, "_kst_day_start", lambda: t0 + 1)
    assert client.get("/api/course/status").json()["courses"]["smtv"]["todayLeft"] == 3

def test_staff_needs_prelearn_too_but_no_daily_limit(client):
    admin = TestClient(main.app); staff(admin)
    J(admin, "/api/admin/learning/exam-bank", {"value": BANK})
    kim = TestClient(main.app); staff(kim, "kim@intekplus.com")
    st = kim.get("/api/course/status").json()["courses"]["smtv"]
    assert not st["examOpen"] and st["todayLeft"] is None
    assert J(kim, "/api/exam/start", {"equipment": "smtv"}).json()["detail"] == "prelearn_required"
    # 관리자 화면에는 아직 시작하지 않은 직원도 보이고(관리자는 빼고), 담당자가 바로 열어 줄 수 있다
    people = admin.get("/api/admin/learning").json()["people"]
    assert [(p["email"], p["admin"]) for p in people] == [("kim@intekplus.com", False)]
    J(admin, f"/api/admin/users/{people[0]['id']}/exam-unlock", {"equipment": "nbga", "open": True})
    c = kim.get("/api/course/status").json()["courses"]; assert c["nbga"]["examOpen"] and not c["smtv"]["examOpen"]
    assert admin.get("/api/course/status").json()["courses"]["smtv"]["examOpen"]  # 관리자는 점검용으로 바로 열림
    finish_prelearn(kim)
    assert kim.get("/api/course/status").json()["courses"]["smtv"]["examOpen"]
    for _ in range(4):
        assert J(kim, "/api/exam/start", {"equipment": "smtv"}).status_code == 200

def test_admin_can_open_exam_and_sees_course_status(client):
    admin = learner(client)
    J(admin, "/api/admin/learning/exam-bank", {"value": BANK})
    uid = [x for x in admin.get("/api/admin/users").json()["items"] if x["email"] == "agent@vn.example"][0]["id"]
    assert J(client, f"/api/admin/users/{uid}/exam-unlock", {"equipment": "smtv", "open": True}).status_code == 403
    assert J(admin, f"/api/admin/users/{uid}/exam-unlock", {"equipment": "xx", "open": True}).status_code == 400
    assert J(admin, f"/api/admin/users/{uid}/exam-unlock", {"equipment": "smtv", "open": True}).json()["ok"]
    st = client.get("/api/course/status").json()["courses"]["smtv"]
    assert st["examOpen"] and st["openedByAdmin"] and not st["prelearnDone"]
    assert J(client, "/api/exam/start", {"equipment": "smtv"}).status_code == 200
    people = admin.get("/api/admin/learning").json()["people"]
    me = [p for p in people if p["email"] == "agent@vn.example"][0]
    assert me["courses"]["smtv"]["openedByAdmin"] and me["accessUntil"]
    J(admin, f"/api/admin/users/{uid}/exam-unlock", {"equipment": "smtv", "open": False})
    eid = J(client, "/api/exam/start", {"equipment": "smtv"}).json()["examId"]  # 보던 시험은 다시 잠가도 끝까지 볼 수 있다
    J(client, "/api/exam/submit", {"examId": eid, "answers": []})
    assert J(client, "/api/exam/start", {"equipment": "smtv"}).json()["detail"] == "prelearn_required"
    acts = [a["action"] for a in admin.get("/api/admin/audit").json()["items"]]
    assert "exam_unlock" in acts and "exam_relock" in acts

def test_course_sections_match_prelearn_data():
    """서버의 섹션 목록이 화면 데이터(prelearn-data-*.js)와 같아야 한다. 어긋나면 node deploy/gen_course_sections.js 를 다시 돌린다"""
    import json as _j, os, re, shutil, subprocess
    node = shutil.which("node")
    if not node:
        import pytest; pytest.skip("node 없음")
    root = os.path.join(os.path.dirname(__file__), "..", "..")
    out = subprocess.run([node, os.path.join(root, "deploy", "gen_course_sections.js")], capture_output=True, text=True, check=True).stdout
    assert _j.loads(out) == learn.COURSE_SECTIONS

def test_completed_date_is_korean_date():
    assert learn._kst_date("2026-12-28T15:30:00.000Z") == "2026-12-29"  # 한국 시간 29일 0시 30분
    assert learn._kst_date("2026-12-29T14:59:59.000Z") == "2026-12-29"

def test_expired_attempt_still_counts_today(client, monkeypatch):
    admin = learner(client)
    J(admin, "/api/admin/learning/exam-bank", {"value": BANK})
    finish_prelearn(client)
    t0, day0 = time.time(), learn._kst_day_start()
    monkeypatch.setattr(learn, "_kst_day_start", lambda: day0)
    eid = J(client, "/api/exam/start", {"equipment": "smtv"}).json()["examId"]
    monkeypatch.setattr(learn.time, "time", lambda: t0 + 1800 + 61)
    assert J(client, "/api/exam/submit", {"examId": eid, "answers": []}).status_code == 410
    assert client.get("/api/course/status").json()["courses"]["smtv"]["todayLeft"] == 2

def test_daily_limit_holds_under_parallel_starts(client):
    from concurrent.futures import ThreadPoolExecutor
    admin = learner(client)
    J(admin, "/api/admin/learning/exam-bank", {"value": BANK})
    finish_prelearn(client)
    with ThreadPoolExecutor(8) as ex:
        ids = {r.json()["examId"] for r in ex.map(lambda _: J(client, "/api/exam/start", {"equipment": "smtv"}), range(8))}
    assert len(ids) == 1, ids  # 동시에 여러 번 눌러도 시험은 하나, 횟수도 한 번만 준다
    assert client.get("/api/course/status").json()["courses"]["smtv"]["todayLeft"] == 2


def test_off_questions_are_kept_but_not_drawn(client):
    """「출제 안 함」 문항은 원문 그대로 남고 시험에는 나오지 않는다."""
    admin = TestClient(main.app); staff(admin)
    on, off = Q(), Q()
    on["q"], off["q"] = {"ko": "나오는 문항"}, {"ko": "안 나오는 문항"}
    off["off"] = True
    bank = {"smtv": {"1.1.1": [on, off], "1.1.2": [dict(off)]}}
    assert J(admin, "/api/admin/learning/exam-bank", {"value": bank}).json()["ok"]
    assert admin.get("/api/admin/learning").json()["examBank"] == bank      # 원문·표시 그대로
    assert admin.get("/api/exam/info").json()["equipment"]["smtv"]["count"] == 1
    for _ in range(5):
        st = J(admin, "/api/exam/start", {"equipment": "smtv"}).json(); qs = st["questions"]
        J(admin, "/api/exam/submit", {"examId": st["examId"], "answers": []})
        assert [q["q"]["ko"] for q in qs] == ["나오는 문항"]
    # 모두 끄면 시험이 열리지 않고, 표시 값은 참/거짓만 받는다
    assert J(admin, "/api/admin/learning/exam-bank", {"value": {"smtv": {"1.1.1": [off]}}}).json()["ok"]
    assert J(admin, "/api/exam/start", {"equipment": "smtv"}).status_code == 404
    assert "smtv" not in admin.get("/api/exam/info").json()["equipment"]
    bad = dict(on, off="yes")
    assert J(admin, "/api/admin/learning/exam-bank", {"value": {"smtv": {"1.1.1": [bad]}}}).status_code == 400

def test_section_save_keeps_other_sections(client):
    admin = learner(client)
    url = "/api/admin/learning/section"
    body = lambda code, items, base, store="quiz": {"store": store, "equipment": "smtv", "code": code, "items": items, "base": base}
    get = lambda k: admin.get("/api/admin/learning").json()[k]
    assert J(client, url, body("1.1.1", [Q(1)], [])).status_code == 403
    # 같은 화면을 연 두 관리자가 서로 다른 섹션을 저장해도 둘 다 남는다
    assert J(admin, url, body("1.1.1", [Q(1)], [])).json()["ok"] and J(admin, url, body("1.1.2", [Q(2)], [])).json()["ok"]
    assert get("quizOverrides")["smtv"] == {"1.1.1": [Q(1)], "1.1.2": [Q(2)]}
    # 같은 섹션을 옛 내용 위에서 저장하면 거절하고 그대로 둔다
    r = J(admin, url, body("1.1.1", [Q(3)], []))
    assert r.status_code == 409 and r.json()["detail"] == "changed" and get("quizOverrides")["smtv"]["1.1.1"] == [Q(1)]
    assert J(admin, url, body("1.1.1", [Q(3)], [Q(1)])).json()["ok"]
    assert J(admin, url, body("1.1.1", [], [Q(3)])).json()["ok"] and "1.1.1" not in get("quizOverrides")["smtv"]  # 기본 문제로
    assert J(admin, url, body("1.1.1", [Q(0)], [], "exam")).json()["ok"] and get("examBank")["smtv"] == {"1.1.1": [Q(0)]}
    for bad in (body("9.9.9", [Q()], []), body("1.1.1", [Q(5)], []), body("1.1.1", [Q()], [], "x"), dict(body("1.1.1", [Q()], []), equipment="zz")):
        assert J(admin, url, bad).status_code == 400

def test_exam_resume_after_refresh(client, monkeypatch):
    import json as _j
    from app import db
    admin = learner(client)
    J(admin, "/api/admin/learning/exam-bank", {"value": BANK})
    finish_prelearn(client)
    st = J(client, "/api/exam/start", {"equipment": "smtv"}).json()
    save = lambda c, p, eid=st["examId"]: J(c, "/api/exam/picks", {"examId": eid, "picks": p})
    assert save(client, {"0": 2}).json()["ok"] and save(client, {"0": 1, "3": 0}).json()["answered"] == 2
    t0 = time.time()
    monkeypatch.setattr(learn.time, "time", lambda: t0 + 600)
    act = client.get("/api/exam/info").json()["active"]["smtv"]
    assert act["answered"] == 2 and act["total"] == 20 and 1195 <= act["timeLeftSec"] <= 1200
    # 새로고침 뒤 다시 시작을 눌러도 같은 문항·같은 답·남은 시간, 횟수는 그대로
    r = J(client, "/api/exam/start", {"equipment": "smtv"}).json()
    assert r["examId"] == st["examId"] and r["questions"] == st["questions"] and r["picks"] == {"0": 1, "3": 0} and 1195 <= r["timeLeftSec"] <= 1200
    assert "answer" not in _j.dumps(r["questions"]) and client.get("/api/course/status").json()["courses"]["smtv"]["todayLeft"] == 2
    # 남의 시험·이상한 값은 거절
    other = TestClient(main.app); learner(other, "b@vn.example", "Tran", "B")
    assert save(other, {"0": 1}).status_code == 404 and other.get("/api/exam/info").json()["active"] == {}
    for bad in ({"20": 0}, {"-1": 0}, {"0": 9}, {"x": 0}):
        assert save(client, bad).status_code == 400
    # 제출 때 화면에 없는 답은 저장해 둔 답으로 채점하고, 낸 뒤에는 바뀌지 않는다
    right = [it["a"] for it in _j.loads(db.q1("SELECT items FROM exam_sessions WHERE id=?", (st["examId"],))["items"])]
    save(client, {str(i): a for i, a in enumerate(right)})
    assert J(client, "/api/exam/submit", {"examId": st["examId"], "answers": [-1] * 20}).json()["score"] == 20
    save(client, {"0": 5}); assert client.get("/api/exam/info").json()["active"] == {}
    assert J(client, "/api/exam/start", {"equipment": "smtv"}).json()["examId"] != st["examId"]

def test_exam_not_resumed_after_time_limit(client, monkeypatch):
    admin = learner(client)
    J(admin, "/api/admin/learning/exam-bank", {"value": BANK})
    finish_prelearn(client)
    t0, day0 = time.time(), learn._kst_day_start()
    monkeypatch.setattr(learn, "_kst_day_start", lambda: day0)
    a = J(client, "/api/exam/start", {"equipment": "smtv"}).json()["examId"]
    monkeypatch.setattr(learn.time, "time", lambda: t0 + 1800 + 61)
    assert client.get("/api/exam/info").json()["active"] == {} and J(client, "/api/exam/picks", {"examId": a, "picks": {"0": 0}}).status_code == 410
    assert J(client, "/api/exam/start", {"equipment": "smtv"}).json()["examId"] != a
