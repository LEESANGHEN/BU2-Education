import datetime as dt, hashlib, json
import pytest
from fastapi.testclient import TestClient

from app import db, main

ADMIN = "boss@intekplus.com"
PW = "Passw0rd!x"


@pytest.fixture()
def client(tmp_path, monkeypatch):
    db.reset_for_tests(str(tmp_path / "t.sqlite3"))
    main.ADMIN_HASHES.clear()
    main.ADMIN_HASHES.add(hashlib.sha256(ADMIN.encode()).hexdigest())
    cat = tmp_path / "catalog.json"
    cat.write_text(json.dumps({"items": [{"id": "basic-02"}]}), encoding="utf-8")
    monkeypatch.setattr(main, "CATALOG_PATH", str(cat))

    return TestClient(main.app)


def J(c, url, body=None):
    return c.post(url, json=body or {})


def staff(c, email=ADMIN):
    """직원 로그인은 Microsoft 로만 된다 → 가짜 토큰 교환으로 실제 콜백 경로를 그대로 지난다."""
    import urllib.parse as up
    with pytest.MonkeyPatch.context() as mp:
        mp.setattr(main, "MS_TENANT", "tid-1"); mp.setattr(main, "MS_CLIENT_ID", "cid-1"); mp.setattr(main, "MS_CLIENT_SECRET", "sec")
        mp.setattr(main, "PUBLIC_URL", "http://testserver")
        r = c.get("/api/auth/ms/start", follow_redirects=False)
        q = dict(up.parse_qsl(up.urlparse(r.headers["location"]).query))
        claims = {"aud": "cid-1", "tid": "tid-1", "nonce": q["nonce"], "exp": 9e9, "preferred_username": email, "name": email.split("@")[0]}
        mp.setattr(main, "ms_token", lambda code, verifier: {"id_token": _idt(claims)})
        r = c.get("/api/auth/ms/callback", params={"code": "c", "state": q["state"]}, follow_redirects=False)
        assert r.status_code == 302 and "ms_error" not in r.headers["location"], r.headers.get("location")
    return c.get("/api/me").json()["user"]


def signup(c, email="agent@vn.example", name="Nguyen", org="Agent VN"):
    return J(c, "/api/auth/signup", {"name": name, "email": email, "org": org, "password": PW})


# ── 가입 ──
def test_signup_requires_fields(client):
    assert J(client, "/api/auth/signup", {"name": "", "email": "a@b.co", "org": "x", "password": PW}).json()["detail"] == "name_required"
    assert J(client, "/api/auth/signup", {"name": "a", "email": "nope", "org": "x", "password": PW}).json()["detail"] == "email_invalid"
    assert J(client, "/api/auth/signup", {"name": "a", "email": "a@b.co", "org": " ", "password": PW}).json()["detail"] == "org_required"
    assert J(client, "/api/auth/signup", {"name": "a", "email": "a@b.co", "org": "x", "password": "short"}).json()["detail"] == "pw_rule"

def test_signup_staff_email_rejected(client):
    r = signup(client, email="kim@intekplus.com")
    assert r.status_code == 400 and r.json()["detail"] == "use_staff_login"

def test_signup_pending_cannot_login(client):
    assert signup(client).json()["status"] == "pending"
    r = J(client, "/api/auth/login", {"email": "agent@vn.example", "password": PW})
    assert r.status_code == 403 and r.json()["detail"] == "pending"
    assert client.get("/api/auth/check").status_code == 401

def test_duplicate_email(client):
    signup(client)
    assert signup(client).status_code == 409


# ── 승인 · 기간 ──
def approve(c, uid, af=None, au=None):
    admin = TestClient(main.app)
    staff(admin)
    return J(admin, f"/api/admin/users/{uid}/approve", {"access_from": af, "access_until": au})

def test_approve_then_login_and_check(client):
    signup(client)
    r = approve(client, 1)
    assert r.status_code == 200
    r = J(client, "/api/auth/login", {"email": "AGENT@vn.example ", "password": PW})
    assert r.status_code == 200 and r.json()["state"] == "ok"
    assert client.get("/api/auth/check").status_code == 204
    assert client.get("/api/catalog").json()["items"][0]["id"] == "basic-02"

def test_expired_period_blocks(client):
    signup(client)
    past = (dt.date.today() - dt.timedelta(days=10)).isoformat()
    yday = (dt.date.today() - dt.timedelta(days=1)).isoformat()
    approve(client, 1, past, yday)
    r = J(client, "/api/auth/login", {"email": "agent@vn.example", "password": PW})
    assert r.status_code == 403 and r.json()["detail"] == "expired"

def test_not_started_blocks(client):
    signup(client)
    fut = (dt.date.today() + dt.timedelta(days=3)).isoformat()
    approve(client, 1, fut, fut)
    r = J(client, "/api/auth/login", {"email": "agent@vn.example", "password": PW})
    assert r.json()["detail"] == "not_started"

def test_session_dies_when_period_ends(client, monkeypatch):
    signup(client); approve(client, 1)
    J(client, "/api/auth/login", {"email": "agent@vn.example", "password": PW})
    assert client.get("/api/auth/check").status_code == 204
    monkeypatch.setattr(main, "today", lambda: "2999-01-01")
    assert client.get("/api/auth/check").status_code == 401
    assert client.get("/api/catalog").status_code == 403

def test_bad_period_rejected(client):
    signup(client)
    assert approve(client, 1, "2026-12-10", "2026-12-01").status_code == 400

def test_reject_and_disable_kill_session(client):
    signup(client); approve(client, 1)
    J(client, "/api/auth/login", {"email": "agent@vn.example", "password": PW})
    admin = TestClient(main.app); staff(admin)
    assert J(admin, "/api/admin/users/1/disable").status_code == 200
    assert client.get("/api/auth/check").status_code == 401


# ── 로그인 실패 제한 ──
def test_lockout_after_5_failures(client):
    signup(client); approve(client, 1)
    for _ in range(5):
        assert J(client, "/api/auth/login", {"email": "agent@vn.example", "password": "Wrong0!xx"}).status_code == 401
    r = J(client, "/api/auth/login", {"email": "agent@vn.example", "password": PW})
    assert r.status_code == 429


# ── 사내 직원 ──
def test_staff_auto_approved(client):
    u = staff(client, "kim@intekplus.com")
    assert u["kind"] == "internal" and u["state"] == "ok" and not u["admin"]
    assert client.get("/api/auth/check").status_code == 204

def test_firebase_login_removed(client):
    # 직원 사번·비밀번호(Firebase) 로그인은 없앴다. 직원은 Microsoft 로만 들어온다
    assert J(client, "/api/auth/firebase", {"idToken": "kim@intekplus.com|1"}).status_code in (404, 405)

def test_admin_flag_and_admin_only(client):
    assert staff(client)["admin"] is True
    other = TestClient(main.app); staff(other, "kim@intekplus.com")
    assert other.get("/api/admin/users").status_code == 403
    assert client.get("/api/admin/users").status_code == 200

def test_admin_cannot_touch_internal(client):
    staff(client)
    assert J(client, "/api/admin/users/1/disable").status_code == 400


# ── 비밀번호 ──
def test_reset_and_change_password(client):
    signup(client); approve(client, 1)
    admin = TestClient(main.app); staff(admin)
    temp = J(admin, "/api/admin/users/1/reset-password").json()["temp_password"]
    r = J(client, "/api/auth/login", {"email": "agent@vn.example", "password": temp})
    assert r.status_code == 200 and r.json()["must_change_pw"] is True
    assert J(client, "/api/auth/password", {"current": temp, "new": "NewPassw0rd!"}).status_code == 200
    assert client.get("/api/me").json()["user"]["must_change_pw"] is False


# ── 진도 ──
def test_progress(client):
    staff(client, "kim@intekplus.com")
    for p in (1, 2, 2, 5):
        assert J(client, "/api/progress", {"doc": "basic-02", "lang": "ko", "page": p, "total": 17}).status_code == 200
    it = client.get("/api/progress").json()["items"][0]
    assert it["last_page"] == 5 and it["seen"] == 3 and it["pages_total"] == 17
    assert J(client, "/api/progress", {"doc": "../x", "lang": "ko", "page": 1, "total": 1}).status_code == 400
    assert J(client, "/api/progress", {"doc": "a", "lang": "ko", "page": 9, "total": 3}).status_code == 400


# ── 보안 ──
def test_logged_out_blocked(client):
    assert client.get("/api/catalog").status_code == 401
    assert client.get("/api/progress").status_code == 401

def test_non_json_and_cross_origin_writes_refused(client):
    assert client.post("/api/auth/login", data="email=a").status_code == 415
    r = client.post("/api/auth/login", json={"email": "a@b.co", "password": "x"}, headers={"origin": "https://evil.example"})
    assert r.status_code == 403

def test_logout(client):
    staff(client, "kim@intekplus.com")
    J(client, "/api/auth/logout")
    assert client.get("/api/auth/check").status_code == 401


def test_allowed_host_passes_behind_proxy(client, monkeypatch):
    # 앞단 프록시가 Host 를 내부 주소로 바꿔도, 허용한 사이트 주소에서 온 쓰기는 통과하고 다른 곳은 막힌다
    monkeypatch.setattr(main, "ALLOWED_HOSTS", {"edu.intekplus.com"})
    h = {"Host": "172.30.0.1:18080"}
    r = client.post("/api/auth/logout", json={}, headers=dict(h, Origin="https://edu.intekplus.com"))
    assert r.status_code == 200
    r = client.post("/api/auth/logout", json={}, headers=dict(h, Origin="https://evil.example"))
    assert r.status_code == 403


# ── 가입 신청 Teams 알림 ──
def test_signup_sends_teams_card(client, monkeypatch):
    sent = []
    monkeypatch.setattr(main, "TEAMS_WEBHOOK", "https://hook.example/x")
    monkeypatch.setattr(main, "post_webhook", lambda url, p: sent.append((url, p)) or 202)
    assert signup(client, name="Nguyen [x](http://evil)", org="Agent *VN*").status_code == 200
    assert len(sent) == 1 and sent[0][0] == "https://hook.example/x"
    card = sent[0][1]["attachments"][0]["content"]
    facts = {f["title"]: f["value"] for f in card["body"][1]["facts"]}
    assert facts["이름"] == "Nguyen xhttp evil" and facts["소속"] == "Agent VN"
    assert facts["승인 대기"] == "1건"
    assert "agent@vn.example" not in json.dumps(sent[0][1])  # 이메일은 알림에 넣지 않는다
    assert card["actions"][0]["url"].endswith("/manage.html")

def test_signup_ok_when_teams_fails(client, monkeypatch):
    monkeypatch.setattr(main, "TEAMS_WEBHOOK", "https://hook.example/x")
    def boom(url, p):
        raise OSError("down")
    monkeypatch.setattr(main, "post_webhook", boom)
    r = signup(client)
    assert r.status_code == 200 and r.json()["status"] == "pending"

def test_no_teams_call_without_url_or_on_rejected_signup(client, monkeypatch):
    sent = []
    monkeypatch.setattr(main, "post_webhook", lambda url, p: sent.append(p) or 202)
    monkeypatch.setattr(main, "TEAMS_WEBHOOK", "")
    signup(client)
    monkeypatch.setattr(main, "TEAMS_WEBHOOK", "https://hook.example/x")
    assert signup(client).status_code == 409  # 중복 가입은 알림 없음
    assert sent == []


# ── 직원 Microsoft 로그인 ──
import base64, urllib.parse
def _idt(claims):
    enc = lambda d: base64.urlsafe_b64encode(json.dumps(d).encode()).rstrip(b"=").decode()
    return enc({"alg": "none"}) + "." + enc(claims) + ".sig"

@pytest.fixture()
def ms(client, monkeypatch):
    monkeypatch.setattr(main, "MS_TENANT", "tid-1"); monkeypatch.setattr(main, "MS_CLIENT_ID", "cid-1")
    monkeypatch.setattr(main, "MS_CLIENT_SECRET", "sec"); main.MS_PENDING.clear()
    monkeypatch.setattr(main, "PUBLIC_URL", "http://testserver")
    box = {}
    def fake_token(code, verifier):
        box["verifier"] = verifier
        return {"id_token": _idt(box["claims"])}
    monkeypatch.setattr(main, "ms_token", fake_token)
    return box

def _ms_start(c, **q):
    r = c.get("/api/auth/ms/start", params=q, follow_redirects=False)
    assert r.status_code == 302
    return dict(urllib.parse.parse_qsl(urllib.parse.urlparse(r.headers["location"]).query))

def test_ms_off_by_default(client):
    d = client.get("/api/auth/ms/enabled").json()
    assert d["enabled"] is False and d["origin"].startswith("http")
    assert client.get("/api/auth/ms/start", follow_redirects=False).status_code == 404

def test_ms_login_creates_staff_session(client, ms):
    q = _ms_start(client, next="materials.html?x=1", hint="kim@intekplus.com")
    assert q["code_challenge_method"] == "S256" and q["login_hint"] == "kim@intekplus.com"
    ms["claims"] = {"aud": "cid-1", "tid": "tid-1", "nonce": q["nonce"], "exp": 9e9, "preferred_username": "Kim@IntekPlus.com", "name": "김"}
    r = client.get("/api/auth/ms/callback", params={"code": "c", "state": q["state"]}, follow_redirects=False)
    assert r.status_code == 302 and r.headers["location"] == "/materials.html?x=1"
    me = client.get("/api/me").json()["user"]
    assert me["email"] == "kim@intekplus.com" and me["kind"] == "internal" and me["state"] == "ok"
    # PKCE: 보낸 challenge 와 verifier 가 맞는다
    assert base64.urlsafe_b64encode(hashlib.sha256(ms["verifier"].encode()).digest()).rstrip(b"=").decode() == q["code_challenge"]

def test_ms_admin_flag(client, ms):
    q = _ms_start(client)
    ms["claims"] = {"aud": "cid-1", "tid": "tid-1", "nonce": q["nonce"], "exp": 9e9, "email": ADMIN}
    client.get("/api/auth/ms/callback", params={"code": "c", "state": q["state"]}, follow_redirects=False)
    assert client.get("/api/me").json()["user"]["admin"] is True

def test_ms_rejects_bad_tokens_and_state(client, ms):
    q = _ms_start(client)
    for bad in ({"aud": "other"}, {"tid": "other"}, {"nonce": "x"}, {"exp": 1}, {"preferred_username": "a@gmail.com"}):
        c = {"aud": "cid-1", "tid": "tid-1", "nonce": q["nonce"], "exp": 9e9, "preferred_username": "kim@intekplus.com"}
        c.update(bad); ms["claims"] = c
        q = _ms_start(client) if bad is not None else q
        c["nonce"] = q["nonce"] if "nonce" not in bad else "x"
        r = client.get("/api/auth/ms/callback", params={"code": "c", "state": q["state"]}, follow_redirects=False)
        assert r.status_code == 302 and "ms_error=" in r.headers["location"], bad
    assert client.get("/api/me").json()["user"] is None
    # 쿠키 없이 온 콜백(다른 브라우저에서 state 재사용) 거절
    q = _ms_start(client)
    other = TestClient(main.app)
    r = other.get("/api/auth/ms/callback", params={"code": "c", "state": q["state"]}, follow_redirects=False)
    assert "ms_error=expired" in r.headers["location"]

def test_ms_next_only_same_site(client, ms):
    q = _ms_start(client, next="//evil.example/x.html")
    ms["claims"] = {"aud": "cid-1", "tid": "tid-1", "nonce": q["nonce"], "exp": 9e9, "email": "kim@intekplus.com"}
    r = client.get("/api/auth/ms/callback", params={"code": "c", "state": q["state"]}, follow_redirects=False)
    assert r.headers["location"] == "/"

def test_ms_external_email_conflict(client, ms):
    # 같은 회사 메일로 외부 가입 계정이 있으면 막힘 → 서버가 직접 만든 외부 계정으로 재현
    with main.db.tx() as c:
        c.execute("INSERT INTO users(kind,email,name,org,status) VALUES('external','kim@intekplus.com','x','y','pending')")
    q = _ms_start(client)
    ms["claims"] = {"aud": "cid-1", "tid": "tid-1", "nonce": q["nonce"], "exp": 9e9, "email": "kim@intekplus.com"}
    r = client.get("/api/auth/ms/callback", params={"code": "c", "state": q["state"]}, follow_redirects=False)
    assert "ms_error=email_conflict" in r.headers["location"]


# ── 문의 ──
def inq(c, **kw):
    b = {"category": "signup", "equip": "smtv", "message": "승인은 언제 되나요?", "name": "Lan", "email": "lan@vn.example", "org": "VN"}
    b.update(kw)
    return J(c, "/api/inquiry", b)

def test_inquiry_guest_and_admin_flow(client, monkeypatch):
    sent = []
    monkeypatch.setattr(main, "TEAMS_WEBHOOK", "https://hook.example/x")
    monkeypatch.setattr(main, "post_webhook", lambda url, p: sent.append(p) or 202)
    assert inq(client).json() == {"ok": True}
    card = sent[0]["attachments"][0]["content"]
    facts = {f["title"]: f["value"] for f in card["body"][1]["facts"]}
    assert facts["분류"] == "가입·승인" and facts["설비"] == "iSIS-SMTV" and facts["답변 대기"] == "1건"
    assert card["actions"][0]["url"].endswith("/manage.html#inquiries")
    assert "lan@vn.example" not in json.dumps(sent[0])
    admin = TestClient(main.app); staff(admin)
    d = admin.get("/api/admin/inquiries").json()
    assert d["open"] == 1 and d["items"][0]["email"] == "lan@vn.example"
    iid = d["items"][0]["id"]
    assert J(admin, f"/api/admin/inquiries/{iid}/status", {"status": "done"}).status_code == 200
    assert admin.get("/api/admin/inquiries").json()["open"] == 0
    assert client.get("/api/admin/inquiries").status_code == 401

def test_inquiry_validation_and_honeypot(client, monkeypatch):
    sent = []
    monkeypatch.setattr(main, "TEAMS_WEBHOOK", "https://hook.example/x")
    monkeypatch.setattr(main, "post_webhook", lambda url, p: sent.append(p) or 202)
    assert inq(client, category="spam").json()["detail"] == "category_invalid"
    assert inq(client, equip="zzz").json()["detail"] == "equip_invalid"
    assert inq(client, message="hi").json()["detail"] == "message_length"
    assert inq(client, email="nope").json()["detail"] == "email_invalid"
    assert inq(client, name="").json()["detail"] == "name_required"
    assert inq(client, website="http://spam").json() == {"ok": True}
    assert sent == []
    admin = TestClient(main.app); staff(admin)
    assert admin.get("/api/admin/inquiries").json()["items"] == []

def test_inquiry_logged_in_uses_account(client):
    staff(client, "kim@intekplus.com")
    assert inq(client, name="", email="", org="").status_code == 200
    admin = TestClient(main.app); staff(admin)
    it = admin.get("/api/admin/inquiries").json()["items"][0]
    assert it["email"] == "kim@intekplus.com" and it["org"] == "INTEKPLUS"

def test_inquiry_rate_limit(client):
    for i in range(5):
        assert inq(client, message=f"질문 {i} 입니다").status_code == 200
    assert inq(client).status_code == 429

def test_inquiry_needs_same_origin(client):
    r = client.post("/api/inquiry", json={"category": "etc", "message": "hello there", "name": "a", "email": "a@b.co"},
                    headers={"Origin": "https://evil.example"})
    assert r.status_code == 403


def test_check_admin_only_admins(client):
    """옛 관리 화면(admin.html) 문지기: 비로그인 401, 교육생·직원 403, 관리자 204"""
    assert client.get("/api/auth/check-admin").status_code == 401
    ext = TestClient(main.app); signup(ext)
    assert approve(ext, 1).status_code == 200
    other = TestClient(main.app); staff(other, "kim@intekplus.com")
    assert other.get("/api/auth/check-admin").status_code == 403
    admin = TestClient(main.app); staff(admin)
    J(ext, "/api/auth/login", {"email": "agent@vn.example", "password": PW})
    assert ext.get("/api/auth/check").status_code == 204 and ext.get("/api/auth/check-admin").status_code == 403
    assert admin.get("/api/auth/check-admin").status_code == 204


# ── 관리자 지정 ──
def test_admin_can_grant_and_revoke_staff_admin(client):
    staff(client)  # 고정 관리자
    kim = TestClient(main.app); staff(kim, "kim@intekplus.com")
    assert kim.get("/api/admin/users").status_code == 403
    assert J(client, "/api/admin/staff/admin", {"email": "Kim@intekplus.com", "admin": True}).json()["ok"]
    me = kim.get("/api/me").json()["user"]
    assert me["admin"] is True and me["base_admin"] is False
    assert kim.get("/api/admin/users").status_code == 200  # 다시 로그인하지 않아도 바로
    # 지정된 관리자도 다른 직원을 지정할 수 있다
    assert J(kim, "/api/admin/staff/admin", {"email": "lee@intekplus.com", "admin": True}).status_code == 200
    assert J(client, "/api/admin/staff/admin", {"email": "kim@intekplus.com", "admin": False}).status_code == 200
    assert kim.get("/api/admin/users").status_code == 403
    acts = [(r["action"], r["target"]) for r in client.get("/api/admin/audit").json()["items"]]
    assert ("grant_admin", "kim@intekplus.com") in acts and ("revoke_admin", "kim@intekplus.com") in acts

def test_grant_admin_before_first_login(client):
    staff(client)
    assert J(client, "/api/admin/staff/admin", {"email": "park@intekplus.com", "admin": True}).status_code == 200
    row = [u for u in client.get("/api/admin/users").json()["items"] if u["email"] == "park@intekplus.com"][0]
    assert row["kind"] == "internal" and row["admin"] and row["last_login_at"] is None
    park = TestClient(main.app); me = staff(park, "park@intekplus.com")
    assert me["admin"] is True and me["name"] == "park"
    assert park.get("/api/auth/check-admin").status_code == 204

def test_grant_admin_rules(client):
    staff(client)
    for e in ("agent@vn.example", "x@intekplus.com.evil", "a b@intekplus.com", ""):
        assert J(client, "/api/admin/staff/admin", {"email": e, "admin": True}).status_code == 400, e
    signup(client, email="ext@intekplus.co")  # 외부 계정과 같은 메일은 직원 관리자로 만들 수 없다
    assert J(client, "/api/admin/staff/admin", {"email": "ext@intekplus.co", "admin": True}).status_code == 400
    # 고정 관리자와 자기 자신은 해제할 수 없다
    assert J(client, "/api/admin/staff/admin", {"email": ADMIN, "admin": False}).json()["detail"] == "base_admin"
    assert J(client, "/api/admin/staff/admin", {"email": "nobody@intekplus.com", "admin": False}).status_code == 404
    J(client, "/api/admin/staff/admin", {"email": "kim@intekplus.com", "admin": True})
    kim = TestClient(main.app); staff(kim, "kim@intekplus.com")
    assert J(kim, "/api/admin/staff/admin", {"email": "kim@intekplus.com", "admin": False}).json()["detail"] == "self"
    # 관리자가 아니면 못 한다
    lee = TestClient(main.app); staff(lee, "lee@intekplus.com")
    assert J(lee, "/api/admin/staff/admin", {"email": "lee@intekplus.com", "admin": True}).status_code == 403
    assert J(TestClient(main.app), "/api/admin/staff/admin", {"email": "lee@intekplus.com", "admin": True}).status_code == 401

# ── 같은 회사에서 여러 명이 쓸 때 · 한국 날짜 ──
def test_same_ip_class_not_blocked(client):
    h = {"x-forwarded-for": "9.9.9.9"}
    for i in range(30):
        r = client.post("/api/auth/signup", json={"name": "n", "email": f"t{i}@cust.example", "org": "c", "password": PW}, headers=h)
        assert r.status_code == 200, i
    assert client.post("/api/auth/signup", json={"name": "n", "email": "over@cust.example", "org": "c", "password": PW}, headers=h).status_code == 429
    with db.tx() as c:
        c.execute("UPDATE users SET status='approved',access_from='2020-01-01',access_until='2099-01-01'")
    bad = lambda i: client.post("/api/auth/login", json={"email": f"t{i}@cust.example", "password": "x"}, headers=h).status_code
    good = lambda i: client.post("/api/auth/login", json={"email": f"t{i}@cust.example", "password": PW}, headers=h).status_code
    assert [bad(i) for i in range(1, 8)] == [401] * 7 and good(0) == 200   # 옆 사람들이 틀려도 나는 들어간다
    assert [bad(9) for _ in range(5)] == [401] * 5 and good(9) == 429       # 한 계정은 지금처럼 5번
    assert [bad(i) for i in range(10, 28)] == [401] * 18 and bad(28) == 429  # 한 주소에서 30번이면 막힌다

def test_access_period_uses_korean_date(client, monkeypatch):
    u = lambda a, b: {"status": "approved", "kind": "external", "access_from": a, "access_until": b}
    monkeypatch.setattr(main, "now_utc", lambda: dt.datetime(2026, 12, 29, 23, 30))  # 한국 12-30 08:30
    assert main.today() == "2026-12-30"
    assert main.access_state(u("2026-12-30", "2027-01-30")) == "ok"
    assert main.access_state(u("2026-12-01", "2026-12-29")) == "expired"
    monkeypatch.setattr(main, "now_utc", lambda: dt.datetime(2026, 12, 29, 14, 59))  # 한국 12-29 23:59
    assert main.access_state(u("2026-12-01", "2026-12-29")) == "ok" and main.access_state(u("2026-12-30", "2027-01-30")) == "not_started"
