"""문의 게시판: 로그인한 사용자 글쓰기·비밀글·이름 가림·답변·수정 제한."""
from fastapi.testclient import TestClient
from app import main, db
from test_api import client, J, staff, signup, PW  # noqa: F401

def member(email, name, org="Agent VN"):
    c = TestClient(main.app)
    signup(c, email, name, org)
    admin = TestClient(main.app); staff(admin)
    uid = [x for x in admin.get("/api/admin/users").json()["items"] if x["email"] == email][0]["id"]
    J(admin, f"/api/admin/users/{uid}/approve", {})
    assert J(c, "/api/auth/login", {"email": email, "password": PW}).status_code == 200
    return c

def post(c, title="자료가 안 열려요", secret=False, msg="뷰어에서 3쪽이 안 보입니다."):
    return J(c, "/api/board", {"category": "material", "equip": "smtv", "title": title, "message": msg, "secret": secret})

def test_board_needs_login(client):
    assert client.get("/api/board").status_code == 401
    assert post(client).status_code == 401

def test_board_visibility_secret_and_masking(client):
    a = member("a@vn.example", "Nguyen"); b = member("b@vn.example", "Tran")
    pub = post(a).json()["id"]; sec = post(a, "비밀 질문", True).json()["id"]
    J(TestClient(main.app), "/api/inquiry", {"category": "etc", "message": "게스트 문의입니다", "name": "G", "email": "g@x.example"})
    items = {i["id"]: i for i in b.get("/api/board").json()["items"]}
    assert len(items) == 2  # 게스트 문의는 안 보임
    assert items[pub]["title"] == "자료가 안 열려요" and items[pub]["author"] == "N**" and not items[pub]["mine"]
    assert items[sec]["locked"] and items[sec]["title"] == "" and items[sec]["secret"]
    assert b.get(f"/api/board/{sec}").status_code == 403
    assert b.get(f"/api/board/{pub}").json()["message"].startswith("뷰어")
    mine = {i["id"]: i for i in a.get("/api/board").json()["items"]}
    assert mine[sec]["title"] == "비밀 질문" and mine[sec]["author"] == "Nguyen"
    # 검색으로 남의 비밀글 내용을 찾을 수 없다
    assert b.get("/api/board", params={"q": "비밀"}).json()["total"] == 0
    assert a.get("/api/board", params={"q": "비밀"}).json()["total"] == 1
    admin = TestClient(main.app); staff(admin)
    al = admin.get("/api/board").json()
    assert al["admin"] and len(al["items"]) == 3 and all(not i["locked"] for i in al["items"])

def test_board_answer_edit_delete(client):
    a = member("a@vn.example", "Nguyen"); b = member("b@vn.example", "Tran")
    pid = post(a).json()["id"]
    body = {"category": "material", "equip": "", "title": "고친 제목", "message": "고친 내용입니다", "secret": True}
    assert J(b, f"/api/board/{pid}/edit", body).status_code == 403
    assert J(a, f"/api/board/{pid}/edit", body).json()["ok"]
    d = a.get(f"/api/board/{pid}").json()
    assert d["title"] == "고친 제목" and d["secret"] and d["can_edit"] and d["status"] == "open"
    assert J(a, f"/api/admin/board/{pid}/answer", {"answer": "x"}).status_code == 403
    admin = TestClient(main.app); staff(admin)
    assert J(admin, f"/api/admin/board/{pid}/answer", {"answer": "3쪽 이미지를 다시 올렸습니다."}).json()["ok"]
    d = a.get(f"/api/board/{pid}").json()
    assert d["answer"].startswith("3쪽") and d["status"] == "done" and not d["can_edit"]
    assert J(a, f"/api/board/{pid}/edit", body).status_code == 409  # 답변 뒤에는 못 고침
    assert J(b, f"/api/board/{pid}/delete", {}).status_code == 403
    assert J(a, f"/api/board/{pid}/delete", {}).json()["ok"]
    assert a.get(f"/api/board/{pid}").status_code == 404

def test_board_validation_and_limit(client, monkeypatch):
    a = member("a@vn.example", "Nguyen")
    assert post(a, title="x").json()["detail"] == "title_length"
    assert post(a, msg="짧음").json()["detail"] == "message_length"
    monkeypatch.setattr(main, "BOARD_LIMIT_PER_HOUR", 2)
    post(a); post(a)
    assert post(a).status_code == 429

def test_board_teams_card_links_to_post(client, monkeypatch):
    sent = []
    monkeypatch.setattr(main, "TEAMS_WEBHOOK", "https://hook.example")
    monkeypatch.setattr(main, "post_webhook", lambda url, payload: sent.append(payload) or 202)
    a = member("a@vn.example", "Nguyen")
    pid = post(a).json()["id"]
    card = sent[-1]["attachments"][0]["content"]
    assert card["actions"][0]["url"].endswith(f"/help.html#board/{pid}")
    assert any(f["title"] == "제목" for f in card["body"][1]["facts"])

def test_new_answer_badge(client):
    a = member("a@vn.example", "Nguyen"); b = member("b@vn.example", "Tran")
    admin = TestClient(main.app); staff(admin)
    p1, p2 = post(a).json()["id"], post(a, "두 번째 질문").json()["id"]
    me = lambda c: (lambda u: (u["new_answers"], u["new_answer_id"]))(c.get("/api/me").json()["user"])
    ans = lambda i, t: J(admin, f"/api/admin/board/{i}/answer", {"answer": t}).json()["ok"]
    assert me(a) == (0, None)
    ans(p1, "답변입니다"); assert me(a) == (1, p1) and me(b) == (0, None)
    ans(p2, "두 번째 답변"); assert me(a) == (2, None)
    assert {i["id"]: i["new_answer"] for i in a.get("/api/board").json()["items"]} == {p1: True, p2: True}
    b.get(f"/api/board/{p1}"); admin.get(f"/api/board/{p1}"); assert me(a) == (2, None)      # 남이 열어 봐도 그대로
    assert not any(i["new_answer"] for i in b.get("/api/board").json()["items"])
    assert a.get(f"/api/board/{p1}").json()["new_answer"] is True and me(a) == (1, p2)      # 글쓴이가 열면 지워진다
    ans(p1, "답변입니다"); assert me(a) == (1, p2)                                            # 같은 글로 다시 저장하면 알리지 않는다
    ans(p1, "고친 답변"); assert me(a) == (2, None)
    ans(p2, ""); assert me(a) == (1, p1)                                                      # 답변을 지우면 표시도 없앤다
    own = post(admin, "관리자 글").json()["id"]; ans(own, "스스로 답변"); assert me(admin) == (0, None)
