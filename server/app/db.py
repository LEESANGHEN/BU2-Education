"""SQLite 저장소. 사용자·세션·로그인 실패·학습 진도·문의·감사 기록."""
import sqlite3, os, threading
from contextlib import contextmanager

DB_PATH = os.environ.get("EDU_DB", "/data/edu.sqlite3")
_lock = threading.Lock()

SCHEMA = """
CREATE TABLE IF NOT EXISTS users(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kind TEXT NOT NULL CHECK(kind IN ('internal','external')),
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  name TEXT NOT NULL,
  org TEXT NOT NULL DEFAULT '',
  pw_hash TEXT,
  status TEXT NOT NULL CHECK(status IN ('pending','approved','rejected','disabled')),
  access_from TEXT,            -- YYYY-MM-DD, 외부 교육생 열람 시작일
  access_until TEXT,           -- YYYY-MM-DD, 이 날까지(포함) 열람 가능
  must_change_pw INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  approved_at TEXT,
  approved_by TEXT,
  last_login_at TEXT,
  note TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS sessions(
  token_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  expires_at TEXT NOT NULL,
  ip TEXT
);
CREATE TABLE IF NOT EXISTS login_fail(
  key TEXT NOT NULL,
  at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS login_fail_key ON login_fail(key, at);
CREATE TABLE IF NOT EXISTS progress(
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  doc TEXT NOT NULL,
  lang TEXT NOT NULL,
  last_page INTEGER NOT NULL,
  max_page INTEGER NOT NULL,
  pages_total INTEGER NOT NULL,
  seen TEXT NOT NULL DEFAULT '',   -- 본 쪽 번호 비트맵(16진수)
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY(user_id, doc, lang)
);
CREATE TABLE IF NOT EXISTS inquiries(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  category TEXT NOT NULL,
  equip TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  org TEXT NOT NULL DEFAULT '',
  user_id INTEGER,
  lang TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open','done')),
  done_at TEXT,
  done_by TEXT,
  ip TEXT
);
CREATE TABLE IF NOT EXISTS content(          -- 관리자가 고치는 학습 콘텐츠: exam_bank(필기평가 문제은행·정답 포함), quiz_overrides(사전학습 퀴즈 수정본)
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_by TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS prelearn(         -- 사전학습 진도: 계정당 한 건(설비별 섹션 결과를 JSON 으로)
  user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  rec TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS exam_sessions(    -- 응시 중인 필기평가: 정답 위치는 여기에만(학습자에게 내려가지 않는다)
  id TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  equip TEXT NOT NULL,
  info TEXT NOT NULL,
  items TEXT NOT NULL,
  started_at REAL NOT NULL,
  result TEXT
);
CREATE TABLE IF NOT EXISTS exam_results(
  id TEXT PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  doc TEXT NOT NULL,
  submitted_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS audit(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  at TEXT NOT NULL DEFAULT (datetime('now')),
  actor TEXT NOT NULL,
  action TEXT NOT NULL,
  target TEXT NOT NULL DEFAULT '',
  detail TEXT NOT NULL DEFAULT '',
  ip TEXT
);
"""

_conn = None

def conn():
    global _conn
    if _conn is None:
        d = os.path.dirname(DB_PATH)
        if d:
            os.makedirs(d, exist_ok=True)
        _conn = sqlite3.connect(DB_PATH, check_same_thread=False, isolation_level=None)
        _conn.row_factory = sqlite3.Row
        _conn.execute("PRAGMA journal_mode=WAL")
        _conn.execute("PRAGMA foreign_keys=ON")
        _conn.executescript(SCHEMA)
        _migrate(_conn)
    return _conn

# 이미 만들어진 DB 에 나중에 생긴 칸을 더한다(SQLite 는 ADD COLUMN 만 하면 기존 행은 기본값을 갖는다)
_ADD_COLUMNS = {
    "users": [("is_admin", "INTEGER NOT NULL DEFAULT 0"),
              ("exam_unlock", "TEXT NOT NULL DEFAULT ''")],          # 관리자가 필기평가를 바로 열어 준 설비(쉼표 구분)   # 관리자가 화면에서 지정한 관리자(고정 관리자 3명은 코드의 ADMIN_HASHES)
    "inquiries": [("title", "TEXT NOT NULL DEFAULT ''"), ("secret", "INTEGER NOT NULL DEFAULT 1"),
                  ("answer", "TEXT"), ("answered_at", "TEXT"), ("answered_by", "TEXT"), ("updated_at", "TEXT"),
                  ("answer_seen", "INTEGER NOT NULL DEFAULT 1")],        # 0 = 글쓴이가 아직 안 본 새 답변
    "exam_sessions": [("questions", "TEXT NOT NULL DEFAULT ''"),       # 응시자에게 보낸 문항 그대로(이어 보기용, 정답 없음)
                      ("picks", "TEXT NOT NULL DEFAULT '{}'")],        # 지금까지 고른 답
}

def _migrate(c):
    for table, cols in _ADD_COLUMNS.items():
        have = {r[1] for r in c.execute(f"PRAGMA table_info({table})")}
        for name, decl in cols:
            if name not in have:
                c.execute(f"ALTER TABLE {table} ADD COLUMN {name} {decl}")

def reset_for_tests(path):
    global _conn, DB_PATH
    if _conn is not None:
        _conn.close()
    _conn = None
    DB_PATH = path

@contextmanager
def tx():
    with _lock:
        c = conn()
        c.execute("BEGIN IMMEDIATE")
        try:
            yield c
            c.execute("COMMIT")
        except Exception:
            c.execute("ROLLBACK")
            raise

def q(sql, args=()):
    with _lock:
        return conn().execute(sql, args).fetchall()

def q1(sql, args=()):
    rows = q(sql, args)
    return rows[0] if rows else None

def audit(c, actor, action, target="", detail="", ip=None):
    c.execute("INSERT INTO audit(actor,action,target,detail,ip) VALUES(?,?,?,?,?)",
              (actor, action, target, detail, ip))
