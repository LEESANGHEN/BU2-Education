// 사전학습 섹션 목록(prelearn-data-*.js)을 서버가 읽는 JSON 으로 뽑는다. 필기평가를 여는 조건(모든 섹션 퀴즈 제출)을 서버가 확인할 때 쓴다.
// 사용: node deploy/gen_course_sections.js > server/app/course_sections.json   (데이터 파일을 고치면 다시 돌린다. 시험이 어긋나면 알려 준다)
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..'), ctx = {};
vm.createContext(ctx);
for (const eq of ['smtv', 'nbga']) vm.runInContext(fs.readFileSync(path.join(root, `prelearn-data-${eq}.js`), 'utf8').replace(/\bvar (PRELEARN_\w+)=/g, 'this.$1='), ctx);
const out = {};
for (const eq of ['smtv', 'nbga']) out[eq] = ctx['PRELEARN_CHAPTERS_' + eq.toUpperCase()].flatMap(c => c.sections.map(s => s.code));
process.stdout.write(JSON.stringify(out, null, 1) + '\n');
