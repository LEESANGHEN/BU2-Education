"""BU2 교육센터 API.

- 사내 직원: 회사 Microsoft 계정(Entra ID, @intekplus.com)으로 로그인하면 바로 승인
- 외부 교육생: 이 서버에 가입(이름·이메일·소속·비밀번호) → 관리자가 승인하면서 열람 기간을 정함
- 로그인하면 HttpOnly 세션 쿠키를 준다. nginx 가 /api/auth/check 로 자료 경로 접근을 막는다
"""
import datetime as dt
import hashlib, json, os, re, secrets, time
from typing import Optional

from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError, InvalidHashError
from fastapi import FastAPI, Request, Response, HTTPException, Depends, BackgroundTasks
from fastapi.responses import JSONResponse, RedirectResponse
from pydantic import BaseModel

from . import db

INTERNAL_DOMAIN = os.environ.get("EDU_INTERNAL_DOMAIN", "@intekplus.com").lower()
ADMIN_HASHES = {h.strip().lower() for h in os.environ.get(
    "EDU_ADMIN_EMAIL_HASHES",
    # 고정 관리자(회사 메일 SHA-256): 이상헌 부장, 한광일 선임, 최한성(2026-12-18 지정). 화면에서 해제할 수 없다
    "3c4183ada38f61988b337616d449e3a546bc763755b393aca46ea457451a2c1f,"
    "c5328ae9da66e074065fe8214c677831159992b47b12984817e14cc695c04843,"
    "877006060b9ccfb04554d455926d8790e45cf062da87532f27375be98a820caa").split(",") if h.strip()}
CATALOG_PATH = os.environ.get("EDU_CATALOG", "/media/catalog.json")
# 쓰기 요청을 받아 줄 사이트 주소(앞단 프록시가 Host 를 바꿔도 통과하도록). 예: edu.intekplus.com
ALLOWED_HOSTS = {h.strip().lower() for h in os.environ.get("EDU_ALLOWED_HOSTS", "").split(",") if h.strip()}
# 가입 신청 알림(Teams 워크플로 웹후크). 비어 있으면 알림을 보내지 않는다. 주소는 서버 .env 에만 둔다.
TEAMS_WEBHOOK = os.environ.get("EDU_TEAMS_WEBHOOK", "").strip()
PUBLIC_URL = os.environ.get("EDU_PUBLIC_URL", "https://edu.intekplus.com").rstrip("/")
# 직원 Microsoft(Entra ID) 로그인. 세 값이 다 있어야 켜진다. 비밀값은 서버 .env 에만 둔다.
MS_TENANT = os.environ.get("EDU_MS_TENANT", "").strip()
MS_CLIENT_ID = os.environ.get("EDU_MS_CLIENT_ID", "").strip()
MS_CLIENT_SECRET = os.environ.get("EDU_MS_CLIENT_SECRET", "").strip()
COOKIE = "edu_sid"
SESSION_HOURS = 12
SESSION_LONG_DAYS = 14
FAIL_LIMIT, FAIL_WINDOW_MIN = 5, 15    # 계정마다
# 고객사 한 곳은 여러 명이 같은 인터넷 주소를 쓴다 → 주소 단위 제한은 한 반이 함께 써도 막히지 않을 만큼 넉넉히
FAIL_LIMIT_IP = 30
SIGNUP_LIMIT_PER_HOUR = 30
DEFAULT_ACCESS_DAYS = 90

EMAIL_RE = re.compile(r"^[^@\s]{1,64}@[^@\s]{1,190}\.[^@\s]{2,}$")
PW_RE = re.compile(r"^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,128}$")

ph = PasswordHasher()
app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)




# ── 가입 신청 Teams 알림 ──
def _post_webhook(url: str, payload: dict) -> int:
    import urllib.request
    req = urllib.request.Request(url, data=json.dumps(payload).encode("utf-8"),
                                 headers={"Content-Type": "application/json"}, method="POST")
    with urllib.request.urlopen(req, timeout=10) as r:
        return r.status

post_webhook = _post_webhook  # 시험에서는 바꿔 끼운다

_MD = re.compile(r"[\[\]<>()*_`#|~\\]")

def _plain(s: str, n: int) -> str:
    """사용자가 적은 값이 카드에서 링크·서식으로 바뀌지 않게 특수문자를 빼고 줄인다."""
    s = _MD.sub("", " ".join(s.split())).replace("://", " ")  # 주소가 자동 링크로 바뀌지 않게
    return s[:n] or "-"

def teams_card(title: str, facts: list, button: str, path: str, text: str = "") -> dict:
    body = [{"type": "TextBlock", "text": title, "weight": "Bolder", "size": "Medium", "wrap": True},
            {"type": "FactSet", "facts": [{"title": k, "value": v} for k, v in facts]}]
    if text:
        body.append({"type": "TextBlock", "text": text, "wrap": True, "spacing": "Medium"})
    return {"type": "message", "attachments": [{
        "contentType": "application/vnd.microsoft.card.adaptive", "contentUrl": None,
        "content": {"$schema": "http://adaptivecards.io/schemas/adaptive-card.json",
                    "type": "AdaptiveCard", "version": "1.4", "body": body,
                    "actions": [{"type": "Action.OpenUrl", "title": button, "url": PUBLIC_URL + path}]}}]}

def _kst() -> str:
    return (now_utc() + dt.timedelta(hours=9)).strftime("%Y-%m-%d %H:%M") + " (KST)"

def signup_card(name: str, org: str, pending: int) -> dict:
    return teams_card("교육센터 가입 신청이 들어왔습니다",
                      [("이름", _plain(name, 60)), ("소속", _plain(org, 100)), ("신청 시각", _kst()), ("승인 대기", f"{pending}건")],
                      "가입 승인 화면 열기", "/manage.html")

def notify_signup(name: str, org: str):
    if not TEAMS_WEBHOOK:
        return
    pending = db.q1("SELECT COUNT(*) n FROM users WHERE kind='external' AND status='pending'")["n"]
    _send_card("signup", signup_card(name, org, pending))


def _send_card(kind: str, card: dict):
    if not TEAMS_WEBHOOK:
        return
    try:
        code = post_webhook(TEAMS_WEBHOOK, card)
        print(f"teams_notify {kind} ok status={code}", flush=True)
    except Exception as e:  # 알림이 실패해도 접수는 그대로 둔다
        print(f"teams_notify {kind} fail {type(e).__name__}", flush=True)

INQ_CATS = {"signup": "가입·승인", "schedule": "교육 일정", "exam": "평가·이수증", "material": "자료 오류", "etc": "기타"}
INQ_EQUIPS = {"", "smtv", "nbga", "qpm", "fcb3d"}
INQ_LIMIT_PER_HOUR = 5

def notify_inquiry(cat: str, equip: str, name: str, org: str, message: str, open_n: int, title: str = "", post_id: Optional[int] = None):
    facts = ([("제목", _plain(title, 100))] if title else []) + [("분류", INQ_CATS.get(cat, cat)), ("이름", _plain(name, 60)), ("소속", _plain(org, 100) if org else "-")]
    if equip:
        facts.append(("설비", "iSIS-" + equip.upper()))
    facts += [("접수 시각", _kst()), ("답변 대기", f"{open_n}건")]
    msg = _plain(message, 300) + ("…" if len(message) > 300 else "")
    if post_id:  # 로그인한 교육생이 게시판에 쓴 글 → 그 글로 바로 가서 답변
        _send_card("inquiry", teams_card("교육센터 문의 게시판에 글이 올라왔습니다", facts, "글 열고 답변하기", f"/help.html#board/{post_id}", msg))
    else:
        _send_card("inquiry", teams_card("교육센터 문의가 들어왔습니다", facts, "문의 화면 열기", "/manage.html#inquiries", msg))


# ── 공통 ──
def today_kst() -> dt.date:
    """열람 기간은 한국 날짜로 센다. 서버 시계는 UTC 라 그대로 쓰면 오전 9시까지 어제로 본다"""
    return (now_utc() + dt.timedelta(hours=9)).date()

def today() -> str:
    return today_kst().isoformat()

def now_utc() -> dt.datetime:
    return dt.datetime.now(dt.timezone.utc).replace(tzinfo=None)

def client_ip(req: Request) -> str:
    xff = req.headers.get("x-forwarded-for", "")
    return (xff.split(",")[0].strip() if xff else (req.client.host if req.client else "")) or "-"

def is_admin_email(email: str) -> bool:
    return hashlib.sha256(email.strip().lower().encode()).hexdigest() in ADMIN_HASHES

def err(status: int, code: str):
    raise HTTPException(status_code=status, detail=code)

def access_state(u) -> str:
    """ok / pending / rejected / disabled / not_started / expired"""
    if u["status"] != "approved":
        return u["status"]
    if u["kind"] == "internal":
        return "ok"
    t = today()
    if u["access_from"] and t < u["access_from"]:
        return "not_started"
    if not u["access_until"] or t > u["access_until"]:
        return "expired"
    return "ok"

def public_user(u) -> dict:
    return {
        "id": u["id"], "kind": u["kind"], "email": u["email"], "name": u["name"], "org": u["org"],
        "status": u["status"], "access_from": u["access_from"], "access_until": u["access_until"],
        "admin": u["kind"] == "internal" and (is_admin_email(u["email"]) or bool(u["is_admin"])),
        "base_admin": u["kind"] == "internal" and is_admin_email(u["email"]),
        "must_change_pw": bool(u["must_change_pw"]), "state": access_state(u),
    }


@app.middleware("http")
async def same_origin_writes(request: Request, call_next):
    """상태를 바꾸는 요청은 JSON 으로만, 다른 사이트에서 온 요청은 거절(CSRF)."""
    if request.method in ("POST", "PUT", "PATCH", "DELETE"):
        ctype = request.headers.get("content-type", "")
        if not ctype.startswith("application/json"):
            return JSONResponse({"detail": "json_required"}, status_code=415)
        origin = request.headers.get("origin")
        if origin:
            ohost = origin.split("://", 1)[-1].lower()
            hosts = {request.headers.get("x-forwarded-host", "").lower(), request.headers.get("host", "").lower()} | ALLOWED_HOSTS
            if ohost not in hosts:
                return JSONResponse({"detail": "bad_origin"}, status_code=403)
    resp = await call_next(request)
    resp.headers["Cache-Control"] = "no-store"
    return resp


# ── 세션 ──
def _hash_token(t: str) -> str:
    return hashlib.sha256(t.encode()).hexdigest()

def start_session(resp: Response, req: Request, user_id: int, long: bool):
    token = secrets.token_urlsafe(32)
    exp = now_utc() + (dt.timedelta(days=SESSION_LONG_DAYS) if long else dt.timedelta(hours=SESSION_HOURS))
    with db.tx() as c:
        c.execute("INSERT INTO sessions(token_hash,user_id,expires_at,ip) VALUES(?,?,?,?)",
                  (_hash_token(token), user_id, exp.isoformat(" ", "seconds"), client_ip(req)))
        c.execute("UPDATE users SET last_login_at=datetime('now') WHERE id=?", (user_id,))
        c.execute("DELETE FROM sessions WHERE expires_at < datetime('now')")
    secure = req.headers.get("x-forwarded-proto", req.url.scheme) == "https"
    resp.set_cookie(COOKIE, token, httponly=True, samesite="lax", secure=secure, path="/",
                    max_age=int((exp - now_utc()).total_seconds()) if long else None)

def current_user(req: Request):
    tok = req.cookies.get(COOKIE)
    if not tok:
        return None
    return db.q1("SELECT u.* FROM sessions s JOIN users u ON u.id=s.user_id "
                 "WHERE s.token_hash=? AND s.expires_at > datetime('now')", (_hash_token(tok),))

def need_user(req: Request):
    u = current_user(req)
    if not u:
        err(401, "login_required")
    st = access_state(u)
    if st != "ok":
        err(403, st)
    return u

def need_admin(req: Request):
    u = need_user(req)
    if not public_user(u)["admin"]:
        err(403, "admin_only")
    return u


# ── 로그인 실패 제한 ──
def _too_many(keys) -> bool:
    for k in keys:
        n = db.q1(f"SELECT COUNT(*) n FROM login_fail WHERE key=? AND at > datetime('now','-{FAIL_WINDOW_MIN} minutes')", (k,))["n"]
        if n >= (FAIL_LIMIT_IP if k.startswith("i:") else FAIL_LIMIT):
            return True
    return False

def _fail(keys):
    with db.tx() as c:
        for k in keys:
            c.execute("INSERT INTO login_fail(key) VALUES(?)", (k,))
        c.execute("DELETE FROM login_fail WHERE at < datetime('now','-1 day')")


# ── 요청 모델 ──
class SignupIn(BaseModel):
    name: str
    email: str
    org: str
    password: str

class InquiryIn(BaseModel):
    category: str
    equip: str = ""
    message: str
    name: str = ""
    email: str = ""
    org: str = ""
    lang: str = ""
    website: str = ""   # 사람 눈에 안 보이는 칸: 채워져 오면 자동 입력으로 보고 조용히 버린다

class InqStatusIn(BaseModel):
    status: str

class LoginIn(BaseModel):
    email: str
    password: str
    stay: bool = False

class PwIn(BaseModel):
    current: str
    new: str

class ApproveIn(BaseModel):
    access_from: Optional[str] = None
    access_until: Optional[str] = None
    note: Optional[str] = None

class ProgressIn(BaseModel):
    doc: str
    lang: str
    page: int
    total: int


def _date_ok(s: Optional[str]) -> bool:
    if s is None:
        return True
    try:
        dt.date.fromisoformat(s)
        return True
    except ValueError:
        return False


# ── 인증 ──
@app.get("/api/health")
def health():
    db.q1("SELECT 1")
    return {"ok": True}

@app.post("/api/auth/signup")
def signup(body: SignupIn, req: Request, bg: BackgroundTasks):
    name, email, org = body.name.strip(), body.email.strip().lower(), body.org.strip()
    if not (1 <= len(name) <= 60):
        err(400, "name_required")
    if not EMAIL_RE.match(email):
        err(400, "email_invalid")
    if not (1 <= len(org) <= 100):
        err(400, "org_required")
    if email.endswith(INTERNAL_DOMAIN):
        err(400, "use_staff_login")
    if not PW_RE.match(body.password):
        err(400, "pw_rule")
    ip = client_ip(req)
    n = db.q1("SELECT COUNT(*) n FROM audit WHERE action='signup' AND ip=? AND at > datetime('now','-1 hour')", (ip,))["n"]
    if n >= SIGNUP_LIMIT_PER_HOUR:
        err(429, "too_many")
    if db.q1("SELECT id FROM users WHERE email=?", (email,)):
        err(409, "email_taken")
    with db.tx() as c:
        c.execute("INSERT INTO users(kind,email,name,org,pw_hash,status) VALUES('external',?,?,?,?,'pending')",
                  (email, name, org, ph.hash(body.password)))
        db.audit(c, email, "signup", email, org, ip)
    bg.add_task(notify_signup, name, org)
    return {"ok": True, "status": "pending"}

@app.post("/api/auth/login")
def login(body: LoginIn, req: Request, resp: Response):
    email = body.email.strip().lower()
    ip = client_ip(req)
    keys = ["e:" + email, "i:" + ip]
    if _too_many(keys):
        err(429, "locked")
    u = db.q1("SELECT * FROM users WHERE email=? AND kind='external'", (email,))
    ok = False
    if u and u["pw_hash"]:
        try:
            ok = ph.verify(u["pw_hash"], body.password)
        except (VerifyMismatchError, InvalidHashError):
            ok = False
    if not ok:
        _fail(keys)
        err(401, "bad_credentials")
    st = access_state(u)
    if st != "ok":
        err(403, st)   # 비밀번호가 맞을 때만 상태를 알려 준다
    if ph.check_needs_rehash(u["pw_hash"]):
        with db.tx() as c:
            c.execute("UPDATE users SET pw_hash=? WHERE id=?", (ph.hash(body.password), u["id"]))
    start_session(resp, req, u["id"], body.stay)
    with db.tx() as c:
        db.audit(c, email, "login", "", "", ip)
    return public_user(u)

def staff_user(email: str, name: str, req: Request, via: str):
    """직원은 처음 로그인할 때 자동 승인. 같은 메일로 외부 가입한 계정이 있으면 막는다."""
    with db.tx() as c:
        u = c.execute("SELECT * FROM users WHERE email=?", (email,)).fetchone()
        if u is None:
            c.execute("INSERT INTO users(kind,email,name,org,status,approved_at,approved_by) "
                      "VALUES('internal',?,?,'INTEKPLUS','approved',datetime('now'),'auto')", (email, name))
            db.audit(c, email, "internal_auto_approve", email, via, client_ip(req))
        elif u["kind"] != "internal":
            err(409, "email_conflict")
        elif u["last_login_at"] is None:  # 관리자가 로그인 전에 미리 지정한 계정: 첫 로그인 때 실제 이름으로
            c.execute("UPDATE users SET name=? WHERE id=?", (name, u["id"]))
    u = db.q1("SELECT * FROM users WHERE email=?", (email,))
    st = access_state(u)
    if st != "ok":
        err(403, st)
    return u


# ── 직원 Microsoft 로그인(OpenID Connect, 인가 코드 + PKCE) ──
MS_COOKIE = "edu_ms"
MS_PENDING: dict = {}          # state → 로그인 진행 정보(10분). 작업자 하나라 메모리로 충분
NEXT_RE = re.compile(r"^[a-z0-9_-]+\.html(\?[^#\s]*)?$", re.I)

def ms_enabled() -> bool:
    return bool(MS_TENANT and MS_CLIENT_ID and MS_CLIENT_SECRET)

def ms_redirect_uri() -> str:
    return PUBLIC_URL + "/api/auth/ms/callback"

def _b64url(b: bytes) -> str:
    import base64
    return base64.urlsafe_b64encode(b).rstrip(b"=").decode()

def _jwt_claims(tok: str) -> dict:
    import base64
    part = tok.split(".")[1]
    return json.loads(base64.urlsafe_b64decode(part + "=" * (-len(part) % 4)))

def _ms_token(code: str, verifier: str) -> dict:
    import urllib.parse, urllib.request
    data = urllib.parse.urlencode({
        "client_id": MS_CLIENT_ID, "client_secret": MS_CLIENT_SECRET, "grant_type": "authorization_code",
        "code": code, "redirect_uri": ms_redirect_uri(), "code_verifier": verifier,
        "scope": "openid email profile"}).encode()
    req = urllib.request.Request(f"https://login.microsoftonline.com/{MS_TENANT}/oauth2/v2.0/token", data=data,
                                 headers={"Content-Type": "application/x-www-form-urlencoded"})
    with urllib.request.urlopen(req, timeout=15) as r:
        return json.loads(r.read())

ms_token = _ms_token  # 시험에서는 바꿔 끼운다

def _ms_fail(code: str):
    r = RedirectResponse(f"/?login=1&ms_error={code}", status_code=302)
    r.delete_cookie(MS_COOKIE, path="/api/auth/ms")
    return r

@app.get("/api/auth/ms/enabled")
def ms_on():
    # origin: Microsoft 가 로그인 뒤 돌려보내는 주소의 출처. 다른 주소(IP 등)로 연 화면은 여기로 옮겨 로그인을 시작해야
    # 확인용 쿠키가 돌아오는 주소와 같은 곳에 남는다(다르면 콜백에서 쿠키가 없어 「로그인 시간이 지났습니다」가 뜸)
    return {"enabled": ms_enabled(), "origin": PUBLIC_URL}

@app.get("/api/auth/ms/start")
def ms_start(next: str = "", stay: int = 0, hint: str = ""):
    import urllib.parse
    if not ms_enabled():
        err(404, "ms_off")
    now = time.time()
    for k in [k for k, v in MS_PENDING.items() if v["ts"] < now - 600]:
        MS_PENDING.pop(k, None)
    state, nonce, verifier = secrets.token_urlsafe(24), secrets.token_urlsafe(24), secrets.token_urlsafe(48)
    MS_PENDING[state] = {"nonce": nonce, "verifier": verifier, "stay": bool(stay), "ts": now,
                         "next": next if NEXT_RE.match(next or "") else ""}
    q = {"client_id": MS_CLIENT_ID, "response_type": "code", "redirect_uri": ms_redirect_uri(),
         "response_mode": "query", "scope": "openid email profile", "state": state, "nonce": nonce,
         "code_challenge": _b64url(hashlib.sha256(verifier.encode()).digest()), "code_challenge_method": "S256"}
    if hint and EMAIL_RE.match(hint.strip()):
        q["login_hint"] = hint.strip()
    r = RedirectResponse(f"https://login.microsoftonline.com/{MS_TENANT}/oauth2/v2.0/authorize?" + urllib.parse.urlencode(q), status_code=302)
    r.set_cookie(MS_COOKIE, state, max_age=600, httponly=True, samesite="lax", path="/api/auth/ms",
                 secure=PUBLIC_URL.startswith("https://"))
    return r

@app.get("/api/auth/ms/callback")
def ms_callback(req: Request, code: str = "", state: str = "", error: str = ""):
    if not ms_enabled():
        err(404, "ms_off")
    p = MS_PENDING.pop(state, None) if state else None
    if not p or req.cookies.get(MS_COOKIE) != state or p["ts"] < time.time() - 600:
        return _ms_fail("expired")
    if error or not code:
        return _ms_fail("cancelled")
    try:
        tok = ms_token(code, p["verifier"])
        c = _jwt_claims(tok["id_token"])  # 토큰 엔드포인트에서 TLS 로 직접 받은 값(OIDC Core 3.1.3.7)
    except Exception as e:
        print(f"ms_login token_fail {type(e).__name__}", flush=True)
        return _ms_fail("failed")
    if (c.get("aud") != MS_CLIENT_ID or c.get("tid") != MS_TENANT or c.get("nonce") != p["nonce"]
            or float(c.get("exp", 0)) < time.time()):
        return _ms_fail("failed")
    email = str(c.get("email") or c.get("preferred_username") or "").strip().lower()
    if not email.endswith(INTERNAL_DOMAIN):
        return _ms_fail("staff_only")
    try:
        u = staff_user(email, str(c.get("name") or email.split("@")[0])[:60], req, "microsoft")
    except HTTPException as e:
        return _ms_fail(str(e.detail))
    r = RedirectResponse("/" + (p["next"] or ""), status_code=302)
    r.delete_cookie(MS_COOKIE, path="/api/auth/ms")
    start_session(r, req, u["id"], p["stay"])
    return r

@app.post("/api/auth/logout")
def logout(req: Request, resp: Response):
    tok = req.cookies.get(COOKIE)
    if tok:
        with db.tx() as c:
            c.execute("DELETE FROM sessions WHERE token_hash=?", (_hash_token(tok),))
    resp.delete_cookie(COOKIE, path="/")
    return {"ok": True}

@app.get("/api/me")
def me(req: Request):
    u = current_user(req)
    if not u:
        return {"user": None}
    new = db.q("SELECT id FROM inquiries WHERE user_id=? AND answer_seen=0", (u["id"],))
    return {"user": dict(public_user(u), new_answers=len(new), new_answer_id=new[0]["id"] if len(new) == 1 else None)}

@app.get("/api/auth/check")
def check(req: Request):
    """nginx auth_request 용. 열람 가능한 세션이면 204, 아니면 401."""
    u = current_user(req)
    if not u or access_state(u) != "ok":
        return Response(status_code=401)
    return Response(status_code=204)

@app.get("/api/auth/check-admin")
def check_admin(req: Request):
    """nginx auth_request 용(옛 관리 화면 admin.html). 관리자면 204, 로그인 안 했으면 401, 관리자가 아니면 403."""
    u = current_user(req)
    if not u or access_state(u) != "ok":
        return Response(status_code=401)
    if not public_user(u)["admin"]:
        return Response(status_code=403)
    return Response(status_code=204)

@app.post("/api/auth/password")
def change_pw(body: PwIn, req: Request):
    u = current_user(req)
    if not u:
        err(401, "login_required")
    if u["kind"] != "external":
        err(400, "staff_use_ms")
    try:
        ph.verify(u["pw_hash"], body.current)
    except (VerifyMismatchError, InvalidHashError):
        err(401, "bad_credentials")
    if not PW_RE.match(body.new):
        err(400, "pw_rule")
    with db.tx() as c:
        c.execute("UPDATE users SET pw_hash=?, must_change_pw=0 WHERE id=?", (ph.hash(body.new), u["id"]))
        c.execute("DELETE FROM sessions WHERE user_id=? AND token_hash<>?", (u["id"], _hash_token(req.cookies.get(COOKIE, ""))))
        db.audit(c, u["email"], "password_change", u["email"], "", client_ip(req))
    return {"ok": True}


# ── 자료 목록 · 진도 ──
_catalog_cache = {"mtime": 0, "data": None}

def load_catalog():
    try:
        m = os.path.getmtime(CATALOG_PATH)
    except OSError:
        return {"items": []}
    if m != _catalog_cache["mtime"]:
        with open(CATALOG_PATH, encoding="utf-8") as f:
            _catalog_cache["data"] = json.load(f)
        _catalog_cache["mtime"] = m
    return _catalog_cache["data"]

@app.get("/api/catalog")
def catalog(u=Depends(need_user)):
    return load_catalog()

def _bits_set(hexbits: str, page: int) -> str:
    n = int(hexbits, 16) if hexbits else 0
    n |= 1 << (page - 1)
    return format(n, "x")

@app.post("/api/progress")
def save_progress(body: ProgressIn, u=Depends(need_user)):
    if not re.fullmatch(r"[a-z0-9-]{1,60}", body.doc) or not re.fullmatch(r"[a-z]{2}", body.lang):
        err(400, "bad_doc")
    if not (1 <= body.page <= body.total <= 5000):
        err(400, "bad_page")
    with db.tx() as c:
        row = c.execute("SELECT * FROM progress WHERE user_id=? AND doc=? AND lang=?", (u["id"], body.doc, body.lang)).fetchone()
        if row:
            c.execute("UPDATE progress SET last_page=?, max_page=max(max_page,?), pages_total=?, seen=?, updated_at=datetime('now') "
                      "WHERE user_id=? AND doc=? AND lang=?",
                      (body.page, body.page, body.total, _bits_set(row["seen"], body.page), u["id"], body.doc, body.lang))
        else:
            c.execute("INSERT INTO progress(user_id,doc,lang,last_page,max_page,pages_total,seen) VALUES(?,?,?,?,?,?,?)",
                      (u["id"], body.doc, body.lang, body.page, body.page, body.total, _bits_set("", body.page)))
    return {"ok": True}

@app.get("/api/progress")
def get_progress(u=Depends(need_user)):
    rows = db.q("SELECT doc,lang,last_page,max_page,pages_total,seen,updated_at FROM progress WHERE user_id=? ORDER BY updated_at DESC", (u["id"],))
    out = []
    for r in rows:
        seen = bin(int(r["seen"], 16)).count("1") if r["seen"] else 0
        out.append({"doc": r["doc"], "lang": r["lang"], "last_page": r["last_page"], "pages_total": r["pages_total"],
                    "seen": seen, "updated_at": r["updated_at"]})
    return {"items": out}


# ── 관리자 ──
@app.get("/api/admin/users")
def admin_users(status: Optional[str] = None, a=Depends(need_admin)):
    sql, args = "SELECT * FROM users", []
    if status:
        sql += " WHERE status=?"; args.append(status)
    sql += " ORDER BY CASE status WHEN 'pending' THEN 0 ELSE 1 END, created_at DESC"
    users = [dict(public_user(u), created_at=u["created_at"], last_login_at=u["last_login_at"],
                  approved_at=u["approved_at"], approved_by=u["approved_by"], note=u["note"])
             for u in db.q(sql, args)]
    pending = db.q1("SELECT COUNT(*) n FROM users WHERE status='pending'")["n"]
    return {"items": users, "pending": pending}

def _target(uid: int, c):
    u = c.execute("SELECT * FROM users WHERE id=?", (uid,)).fetchone()
    if not u:
        err(404, "no_user")
    if u["kind"] != "external":
        err(400, "internal_user")
    return u

@app.post("/api/admin/users/{uid}/approve")
def admin_approve(uid: int, body: ApproveIn, req: Request, a=Depends(need_admin)):
    af = body.access_from or today()
    au = body.access_until or (today_kst() + dt.timedelta(days=DEFAULT_ACCESS_DAYS)).isoformat()
    if not (_date_ok(af) and _date_ok(au)) or au < af:
        err(400, "bad_period")
    with db.tx() as c:
        u = _target(uid, c)
        c.execute("UPDATE users SET status='approved', access_from=?, access_until=?, approved_at=datetime('now'), approved_by=?, note=COALESCE(?,note) WHERE id=?",
                  (af, au, a["email"], body.note, uid))
        db.audit(c, a["email"], "approve", u["email"], f"{af}~{au}", client_ip(req))
    return {"ok": True}

def _set_status(uid, status, a, req, action):
    with db.tx() as c:
        u = _target(uid, c)
        c.execute("UPDATE users SET status=? WHERE id=?", (status, uid))
        if status != "approved":
            c.execute("DELETE FROM sessions WHERE user_id=?", (uid,))
        db.audit(c, a["email"], action, u["email"], "", client_ip(req))
    return {"ok": True}

@app.post("/api/admin/users/{uid}/reject")
def admin_reject(uid: int, req: Request, a=Depends(need_admin)):
    return _set_status(uid, "rejected", a, req, "reject")

@app.post("/api/admin/users/{uid}/disable")
def admin_disable(uid: int, req: Request, a=Depends(need_admin)):
    return _set_status(uid, "disabled", a, req, "disable")

@app.post("/api/admin/users/{uid}/reset-password")
def admin_reset_pw(uid: int, req: Request, a=Depends(need_admin)):
    alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789"
    temp = "".join(secrets.choice(alphabet) for _ in range(10)) + "!" + secrets.choice("23456789")
    with db.tx() as c:
        u = _target(uid, c)
        c.execute("UPDATE users SET pw_hash=?, must_change_pw=1 WHERE id=?", (ph.hash(temp), uid))
        c.execute("DELETE FROM sessions WHERE user_id=?", (uid,))
        c.execute("DELETE FROM login_fail WHERE key=?", ("e:" + u["email"],))
        db.audit(c, a["email"], "reset_password", u["email"], "", client_ip(req))
    return {"ok": True, "temp_password": temp}

class StaffAdminIn(BaseModel):
    email: str
    admin: bool

STAFF_EMAIL_RE = re.compile(r"^[a-z0-9._%+-]+@[a-z0-9.-]+$")

@app.post("/api/admin/staff/admin")
def admin_set_staff_admin(body: StaffAdminIn, req: Request, a=Depends(need_admin)):
    """관리자가 직원을 관리자로 지정·해제한다. 아직 로그인한 적 없는 직원도 회사 메일로 미리 지정할 수 있다.
    고정 관리자(ADMIN_HASHES)는 해제할 수 없고, 자기 자신도 해제할 수 없다(관리자가 사라지는 일을 막는다)."""
    email = body.email.strip().lower()
    if not (email.endswith(INTERNAL_DOMAIN) and STAFF_EMAIL_RE.match(email)) or len(email) > 120:
        err(400, "staff_email_only")
    with db.tx() as c:
        u = c.execute("SELECT * FROM users WHERE email=?", (email,)).fetchone()
        if u is not None and u["kind"] != "internal":
            err(409, "email_conflict")
        if body.admin:
            if u is None:
                c.execute("INSERT INTO users(kind,email,name,org,status,approved_at,approved_by,is_admin) "
                          "VALUES('internal',?,?,'INTEKPLUS','approved',datetime('now'),?,1)", (email, email.split("@")[0], a["email"]))
            else:
                c.execute("UPDATE users SET is_admin=1 WHERE id=?", (u["id"],))
            db.audit(c, a["email"], "grant_admin", email, "", client_ip(req))
        else:
            if u is None:
                err(404, "no_user")
            if is_admin_email(email):
                err(400, "base_admin")
            if email == a["email"].lower():
                err(400, "self")
            c.execute("UPDATE users SET is_admin=0 WHERE id=?", (u["id"],))
            db.audit(c, a["email"], "revoke_admin", email, "", client_ip(req))
    return {"ok": True}

@app.get("/api/admin/audit")
def admin_audit(a=Depends(need_admin)):
    rows = db.q("SELECT at,actor,action,target,detail,ip FROM audit ORDER BY id DESC LIMIT 300")
    return {"items": [dict(r) for r in rows]}


# ── 문의 ──
@app.post("/api/inquiry")
def inquiry(body: InquiryIn, req: Request, bg: BackgroundTasks):
    if body.website.strip():
        return {"ok": True}
    if body.category not in INQ_CATS:
        err(400, "category_invalid")
    equip = body.equip.strip().lower()
    if equip not in INQ_EQUIPS:
        err(400, "equip_invalid")
    msg = body.message.strip()
    if not (5 <= len(msg) <= 3000):
        err(400, "message_length")
    u = current_user(req)
    if u:
        name, email, org = u["name"], u["email"], u["org"]
    else:
        name, email, org = body.name.strip(), body.email.strip().lower(), body.org.strip()
        if not (1 <= len(name) <= 60):
            err(400, "name_required")
        if not EMAIL_RE.match(email):
            err(400, "email_invalid")
        org = org[:100]
    ip = client_ip(req)
    n = db.q1("SELECT COUNT(*) n FROM inquiries WHERE ip=? AND created_at > datetime('now','-1 hour')", (ip,))["n"]
    if n >= INQ_LIMIT_PER_HOUR:
        err(429, "too_many")
    with db.tx() as c:
        c.execute("INSERT INTO inquiries(category,equip,title,message,secret,name,email,org,user_id,lang,ip) VALUES(?,?,?,?,1,?,?,?,?,?,?)",
                  (body.category, equip, _title_from(msg), msg, name, email, org, u["id"] if u else None, body.lang[:10], ip))
    open_n = db.q1("SELECT COUNT(*) n FROM inquiries WHERE status='open'")["n"]
    if TEAMS_WEBHOOK:
        bg.add_task(notify_inquiry, body.category, equip, name, org, msg, open_n)
    return {"ok": True}

@app.get("/api/admin/inquiries")
def admin_inquiries(a=Depends(need_admin)):
    items = [dict(r) for r in db.q("SELECT id,created_at,category,equip,title,message,secret,user_id,answer,answered_at,answered_by,name,email,org,lang,status,done_at,done_by "
                                    "FROM inquiries ORDER BY CASE status WHEN 'open' THEN 0 ELSE 1 END, created_at DESC LIMIT 500")]
    return {"items": items, "open": sum(1 for i in items if i["status"] == "open")}

@app.post("/api/admin/inquiries/{iid}/status")
def admin_inquiry_status(iid: int, body: InqStatusIn, req: Request, a=Depends(need_admin)):
    if body.status not in ("open", "done"):
        err(400, "status_invalid")
    with db.tx() as c:
        if not c.execute("SELECT id FROM inquiries WHERE id=?", (iid,)).fetchone():
            err(404, "not_found")
        if body.status == "done":
            c.execute("UPDATE inquiries SET status='done',done_at=datetime('now'),done_by=? WHERE id=?", (a["email"], iid))
        else:
            c.execute("UPDATE inquiries SET status='open',done_at=NULL,done_by=NULL WHERE id=?", (iid,))
        db.audit(c, a["email"], "inquiry_" + body.status, str(iid), "", client_ip(req))
    return {"ok": True}


# ── 사전학습 · 필기평가 · 문제은행(예전 Google Apps Script 를 대신한다) ──
from .learn import router as _learn_router  # noqa: E402
app.include_router(_learn_router)



# ── 문의 게시판(로그인한 사용자) ──
# 참고한 패턴: 국내 서비스 1:1 문의 게시판(비밀글 자물쇠·답변 상태 배지), GitHub Discussions 의 답변 표시
BOARD_PAGE = 15
BOARD_LIMIT_PER_HOUR = 10

def _title_from(msg: str) -> str:
    t = " ".join(msg.split())
    return t[:40] + ("…" if len(t) > 40 else "")

def _mask(name: str) -> str:
    name = (name or "").strip()
    return name[:1] + "**" if name else "***"

def _can_read(row, u, admin: bool) -> bool:
    return admin or row["user_id"] == u["id"] or (row["user_id"] is not None and not row["secret"])

def _board_item(row, u, admin: bool) -> dict:
    mine = row["user_id"] == u["id"]
    readable = _can_read(row, u, admin)
    return {"id": row["id"], "category": row["category"], "equip": row["equip"],
            "title": row["title"] if readable else "", "secret": bool(row["secret"]), "locked": not readable,
            "author": (row["name"] if (mine or admin) else _mask(row["name"])), "org": row["org"] if admin else "",
            "guest": row["user_id"] is None, "mine": mine, "new_answer": mine and not row["answer_seen"], "status": row["status"], "created_at": row["created_at"]}

class BoardIn(BaseModel):
    category: str
    equip: str = ""
    title: str
    message: str
    secret: bool = False
    lang: str = ""

class AnswerIn(BaseModel):
    answer: str

def _board_check(body: BoardIn):
    if body.category not in INQ_CATS:
        err(400, "category_invalid")
    equip = body.equip.strip().lower()
    if equip not in INQ_EQUIPS:
        err(400, "equip_invalid")
    title, msg = " ".join(body.title.split()), body.message.strip()
    if not (2 <= len(title) <= 100):
        err(400, "title_length")
    if not (5 <= len(msg) <= 3000):
        err(400, "message_length")
    return equip, title, msg

def _row(iid: int):
    r = db.q1("SELECT * FROM inquiries WHERE id=?", (iid,))
    if not r:
        err(404, "not_found")
    return r

@app.get("/api/board")
def board_list(q: str = "", cat: str = "", mine: int = 0, page: int = 1, u=Depends(need_user)):
    admin = public_user(u)["admin"]
    where, args = [], []
    if not admin:
        where.append("user_id IS NOT NULL")  # 로그인 없이 보낸 문의는 관리자만
    if mine:
        where.append("user_id=?"); args.append(u["id"])
    if cat in INQ_CATS:
        where.append("category=?"); args.append(cat)
    q = q.strip()[:50]
    if q:  # 비밀글 내용은 남이 검색으로 찾지 못하게 볼 수 있는 글에서만 찾는다
        where.append("(title LIKE ? OR message LIKE ?)"); args += [f"%{q}%"] * 2
        if not admin:
            where.append("(secret=0 OR user_id=?)"); args.append(u["id"])
    w = (" WHERE " + " AND ".join(where)) if where else ""
    total = db.q1(f"SELECT COUNT(*) n FROM inquiries{w}", tuple(args))["n"]
    page = max(1, page)
    rows = db.q(f"SELECT * FROM inquiries{w} ORDER BY id DESC LIMIT ? OFFSET ?", tuple(args) + (BOARD_PAGE, (page - 1) * BOARD_PAGE))
    return {"items": [_board_item(r, u, admin) for r in rows], "total": total, "page": page, "size": BOARD_PAGE, "admin": admin}

@app.get("/api/board/{iid}")
def board_get(iid: int, u=Depends(need_user)):
    admin = public_user(u)["admin"]
    r = _row(iid)
    if not _can_read(r, u, admin):
        err(403, "secret")
    d = _board_item(r, u, admin)
    if d["new_answer"]:  # 글쓴이가 열어 보면 새 답변 표시를 지운다
        with db.tx() as c:
            c.execute("UPDATE inquiries SET answer_seen=1 WHERE id=?", (iid,))
    d.update({"message": r["message"], "answer": r["answer"] or "", "answered_at": r["answered_at"],
              "updated_at": r["updated_at"], "can_edit": d["mine"] and not r["answer"], "can_delete": d["mine"] or admin})
    if admin:
        d.update({"email": r["email"], "answered_by": r["answered_by"], "lang": r["lang"]})
    return d

@app.post("/api/board")
def board_create(body: BoardIn, req: Request, bg: BackgroundTasks, u=Depends(need_user)):
    equip, title, msg = _board_check(body)
    n = db.q1("SELECT COUNT(*) n FROM inquiries WHERE user_id=? AND created_at > datetime('now','-1 hour')", (u["id"],))["n"]
    if n >= BOARD_LIMIT_PER_HOUR:
        err(429, "too_many")
    with db.tx() as c:
        cur = c.execute("INSERT INTO inquiries(category,equip,title,message,secret,name,email,org,user_id,lang,ip) VALUES(?,?,?,?,?,?,?,?,?,?,?)",
                        (body.category, equip, title, msg, 1 if body.secret else 0, u["name"], u["email"], u["org"], u["id"], body.lang[:10], client_ip(req)))
        iid = cur.lastrowid
    open_n = db.q1("SELECT COUNT(*) n FROM inquiries WHERE status='open'")["n"]
    if TEAMS_WEBHOOK:
        bg.add_task(notify_inquiry, body.category, equip, u["name"], u["org"], msg, open_n, title, iid)
    return {"ok": True, "id": iid}

@app.post("/api/board/{iid}/edit")
def board_edit(iid: int, body: BoardIn, u=Depends(need_user)):
    r = _row(iid)
    if r["user_id"] != u["id"]:
        err(403, "not_owner")
    if r["answer"]:
        err(409, "answered")  # 답변이 달린 글은 고치지 않는다(답과 질문이 어긋나지 않게)
    equip, title, msg = _board_check(body)
    with db.tx() as c:
        c.execute("UPDATE inquiries SET category=?,equip=?,title=?,message=?,secret=?,updated_at=datetime('now') WHERE id=?",
                  (body.category, equip, title, msg, 1 if body.secret else 0, iid))
    return {"ok": True}

@app.post("/api/board/{iid}/delete")
def board_delete(iid: int, req: Request, u=Depends(need_user)):
    r = _row(iid)
    admin = public_user(u)["admin"]
    if not (admin or r["user_id"] == u["id"]):
        err(403, "not_owner")
    with db.tx() as c:
        c.execute("DELETE FROM inquiries WHERE id=?", (iid,))
        if admin and r["user_id"] != u["id"]:
            db.audit(c, u["email"], "inquiry_delete", str(iid), _plain(r["title"], 60), client_ip(req))
    return {"ok": True}

@app.post("/api/admin/board/{iid}/answer")
def board_answer(iid: int, body: AnswerIn, req: Request, a=Depends(need_admin)):
    r = _row(iid)
    ans = body.answer.strip()
    if len(ans) > 5000:
        err(400, "answer_length")
    with db.tx() as c:
        if ans:
            seen = 1 if r["user_id"] in (None, a["id"]) or ans == r["answer"] else 0  # 새 답변이나 고친 답변은 글쓴이에게 표시
            c.execute("UPDATE inquiries SET answer=?,answered_at=datetime('now'),answered_by=?,status='done',done_at=datetime('now'),done_by=?,answer_seen=min(?,CASE WHEN answer IS NULL THEN 1 ELSE answer_seen END) WHERE id=?",
                      (ans, a["name"] or a["email"], a["email"], seen, iid))
        else:
            c.execute("UPDATE inquiries SET answer=NULL,answered_at=NULL,answered_by=NULL,answer_seen=1,status='open',done_at=NULL,done_by=NULL WHERE id=?", (iid,))
        db.audit(c, a["email"], "inquiry_answer" if ans else "inquiry_answer_clear", str(iid), "", client_ip(req))
    return {"ok": True}
