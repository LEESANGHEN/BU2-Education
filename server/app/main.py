"""BU2 교육센터 API.

- 사내 직원: 기존 Firebase 로그인(@intekplus.com, 이메일 인증 완료)의 ID 토큰을 확인해 바로 승인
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

FIREBASE_PROJECT = os.environ.get("EDU_FIREBASE_PROJECT", "bu2-education")
INTERNAL_DOMAIN = os.environ.get("EDU_INTERNAL_DOMAIN", "@intekplus.com").lower()
ADMIN_HASHES = {h.strip().lower() for h in os.environ.get(
    "EDU_ADMIN_EMAIL_HASHES",
    "3c4183ada38f61988b337616d449e3a546bc763755b393aca46ea457451a2c1f").split(",") if h.strip()}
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
FAIL_LIMIT, FAIL_WINDOW_MIN = 5, 15
SIGNUP_LIMIT_PER_HOUR = 5
DEFAULT_ACCESS_DAYS = 90

EMAIL_RE = re.compile(r"^[^@\s]{1,64}@[^@\s]{1,190}\.[^@\s]{2,}$")
PW_RE = re.compile(r"^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,128}$")

ph = PasswordHasher()
app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)


# ── Firebase ID 토큰 확인 (시험에서는 바꿔 끼운다) ──
def _verify_firebase(token: str) -> dict:
    from google.oauth2 import id_token
    from google.auth.transport import requests as greq
    return id_token.verify_firebase_token(token, greq.Request(), audience=FIREBASE_PROJECT)

verify_firebase = _verify_firebase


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

def notify_inquiry(cat: str, equip: str, name: str, org: str, message: str, open_n: int):
    facts = [("분류", INQ_CATS.get(cat, cat)), ("이름", _plain(name, 60)), ("소속", _plain(org, 100) if org else "-")]
    if equip:
        facts.append(("설비", "iSIS-" + equip.upper()))
    facts += [("접수 시각", _kst()), ("답변 대기", f"{open_n}건")]
    msg = _plain(message, 300) + ("…" if len(message) > 300 else "")
    _send_card("inquiry", teams_card("교육센터 문의가 들어왔습니다", facts, "문의 화면 열기", "/manage.html#inquiries", msg))


# ── 공통 ──
def today() -> str:
    return dt.date.today().isoformat()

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
        "admin": u["kind"] == "internal" and is_admin_email(u["email"]),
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
        if n >= FAIL_LIMIT:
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

class FirebaseIn(BaseModel):
    idToken: str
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

@app.post("/api/auth/firebase")
def firebase_login(body: FirebaseIn, req: Request, resp: Response):
    try:
        info = verify_firebase(body.idToken)
    except Exception:
        err(401, "bad_token")
    email = str(info.get("email", "")).strip().lower()
    if not email.endswith(INTERNAL_DOMAIN) or not info.get("email_verified"):
        err(403, "staff_only")
    name = str(info.get("name") or email.split("@")[0])[:60]
    u = staff_user(email, name, req, "firebase")
    start_session(resp, req, u["id"], body.stay)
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
    return {"enabled": ms_enabled()}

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
    return {"user": public_user(u)}

@app.get("/api/auth/check")
def check(req: Request):
    """nginx auth_request 용. 열람 가능한 세션이면 204, 아니면 401."""
    u = current_user(req)
    if not u or access_state(u) != "ok":
        return Response(status_code=401)
    return Response(status_code=204)

@app.post("/api/auth/password")
def change_pw(body: PwIn, req: Request):
    u = current_user(req)
    if not u:
        err(401, "login_required")
    if u["kind"] != "external":
        err(400, "staff_use_firebase")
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
    au = body.access_until or (dt.date.today() + dt.timedelta(days=DEFAULT_ACCESS_DAYS)).isoformat()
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
        c.execute("INSERT INTO inquiries(category,equip,message,name,email,org,user_id,lang,ip) VALUES(?,?,?,?,?,?,?,?,?)",
                  (body.category, equip, msg, name, email, org, u["id"] if u else None, body.lang[:10], ip))
    open_n = db.q1("SELECT COUNT(*) n FROM inquiries WHERE status='open'")["n"]
    if TEAMS_WEBHOOK:
        bg.add_task(notify_inquiry, body.category, equip, name, org, msg, open_n)
    return {"ok": True}

@app.get("/api/admin/inquiries")
def admin_inquiries(a=Depends(need_admin)):
    items = [dict(r) for r in db.q("SELECT id,created_at,category,equip,message,name,email,org,lang,status,done_at,done_by "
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
