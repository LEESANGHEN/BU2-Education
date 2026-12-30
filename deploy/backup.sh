#!/bin/bash
# 매일 새벽 DB 백업. bu2svc 의 crontab: 0 3 * * * /bin/bash $HOME/bu2-edu/src/deploy/backup.sh
# 만들고 검사한 뒤에만 오래된 자동 백업(auto-*)을 지운다. 배포 때 손으로 만든 백업(edu-*)은 건드리지 않는다.
set -euo pipefail
export PATH=/usr/local/bin:/usr/bin:/bin
umask 077
DIR=${BACKUP_DIR:-$HOME/bu2-edu/backup}; KEEP_DAYS=30
OUT="$DIR/auto-$(date +%Y%m%d).sqlite3"; LOG="$DIR/auto.log"
trap 'echo "$(date "+%F %T") 실패 (줄 $LINENO)" >> "$LOG"' ERR
docker exec bu2-edu-api python -c "
import sqlite3
a=sqlite3.connect('/data/edu.sqlite3',timeout=30); b=sqlite3.connect('/data/bk-auto.sqlite3'); a.backup(b); b.close()" </dev/null
docker cp -q bu2-edu-api:/data/bk-auto.sqlite3 "$OUT.tmp" </dev/null
docker exec bu2-edu-api rm -f /data/bk-auto.sqlite3 </dev/null
R=$(python3 -c "
import sqlite3,sys
c=sqlite3.connect('file:'+sys.argv[1]+'?mode=ro&immutable=1',uri=True); ok=c.execute('PRAGMA integrity_check').fetchone()[0]
assert ok=='ok',ok
print('사용자',c.execute('SELECT count(*) FROM users').fetchone()[0],'문제',c.execute('SELECT count(*) FROM content').fetchone()[0])" "$OUT.tmp")
chmod 600 "$OUT.tmp"; mv -f "$OUT.tmp" "$OUT"
find "$DIR" -maxdepth 1 -name 'auto-*.sqlite3' -mtime +$KEEP_DAYS -delete
echo "$(date "+%F %T") 완료 $(basename "$OUT") $(stat -c %s "$OUT")바이트 $R" >> "$LOG"
