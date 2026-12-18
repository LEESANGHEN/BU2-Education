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
    """미통과 섹션 재응시: 슬라이드를 다시 본 표시(rv)가 먼저 있어야 하고, 한 번에 1회씩, 최대 3회. 통과한 섹션은 못 바꾼다."""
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

def test_prelearn_retake_limit(client):
    learner(client)
    def save(p):
        return J(client, "/api/prelearn", {"record": {"courses": {"smtv": {"startedAt": "t0", "progress": {"2.1": p}}}}}).json()["record"]["courses"]["smtv"]["progress"]["2.1"]
    f = lambda att, rv=False: {"quizScore": 0, "quizTotal": 2, "attempts": att, "rv": rv}
    save(f(1)); save(f(1, True)); save(f(2)); save(f(2, True)); save(f(3))
    assert save(f(3, True))["rv"] is False and save(f(4))["attempts"] == 3          # 3회 다 쓰면 끝
