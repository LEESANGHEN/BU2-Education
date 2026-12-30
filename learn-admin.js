/* ═══════════════════════════════════════════
   가입 승인 화면(manage.html)의 「학습 현황」·「문제 관리」 탭 — 관리자 전용
   예전 Google 관리자 앱(prelearn-admin.js)이 하던 일을 교육센터 서버(/api/admin/learning)로 옮겼다.
   참고한 패턴: Coursera·Udemy 강사 대시보드(학습자별 진행 막대 + 상세 펼침), Google Forms 퀴즈 편집(문항 카드·정답 라디오)
═══════════════════════════════════════════ */
var LA={data:null,view:'course',eq:'all',qa:{store:'quiz',equip:null,code:null,pool:[],dirty:false}};
var LA_CH={smtv:(typeof PRELEARN_CHAPTERS_SMTV!=='undefined')?PRELEARN_CHAPTERS_SMTV:null,nbga:(typeof PRELEARN_CHAPTERS_NBGA!=='undefined')?PRELEARN_CHAPTERS_NBGA:null};
var LA_QUIZ={smtv:(typeof PRELEARN_QUIZ_SMTV!=='undefined')?PRELEARN_QUIZ_SMTV:{},nbga:(typeof PRELEARN_QUIZ_NBGA!=='undefined')?PRELEARN_QUIZ_NBGA:{}};
var LA_LANGS=[['ko','한국어'],['en','English'],['zhCN','简体中文'],['zhTW','繁體中文'],['ja','日本語'],['vi','Tiếng Việt']];
function laCopy(o){return JSON.parse(JSON.stringify(o));}
function laSecs(eq){var out=[];(LA_CH[eq]||[]).forEach(function(ch){ch.sections.forEach(function(s){out.push(s);});});return out;}
function laEqName(id){return (typeof equipmentName==='function')?equipmentName(id):id;}
function laStats(course,eq){
  var passed=0,correct=0,total=0,secs=laSecs(eq);
  secs.forEach(function(s){var p=course&&course.progress&&course.progress[s.code];if(p){if(p.passed)passed++;correct+=p.quizScore||0;total+=p.quizTotal||0;}});
  return {passed:passed,secs:secs.length,correct:correct,total:total,pct:total?Math.round(correct/total*100):0};
}
function laKst(iso){if(!iso)return '';var d=new Date(iso);if(isNaN(d))return String(iso).slice(0,16);d=new Date(d.getTime()+9*3600e3);return d.toISOString().slice(0,16).replace('T',' ');}
function laLoad(){
  return eduApi('/api/admin/learning').then(function(d){LA.data=d;if(AM.tab==='learning'||AM.tab==='questions')amRender();})
    .catch(function(){LA.data={records:[],examResults:[],quizOverrides:{},examBank:{},failed:true};amRender();});
}
function laSpin(){return '<div class="e-spin"><img src="Images/spinner.svg" alt="불러오는 중"></div>';}

/* ── 학습 현황 ── */
function laLearningHtml(){
  if(!LA.data)return laSpin();
  if(LA.data.failed)return '<div class="e-msg err">학습 현황을 불러오지 못했습니다. 새로고침해 주세요.</div>';
  var seg='<div class="e-seg" style="max-width:480px">'+[['course','과정 현황'],['prelearn','사전학습 진도'],['exam','필기평가 결과']].map(function(v){return '<button class="'+(LA.view===v[0]?'on':'')+'" onclick="LA.view=\''+v[0]+'\';amRender()">'+v[1]+'</button>';}).join('')+'</div>';
  var chips='<div class="la-chips">'+[['all','전체']].concat(EQUIPMENT_LIST.map(function(e){return [e.id,e.name];})).map(function(x){return '<button class="la-chip'+(LA.eq===x[0]?' on':'')+'" onclick="LA.eq=\''+x[0]+'\';amRender()">'+eesc(x[1])+'</button>';}).join('')+'</div>';
  return seg+chips+(LA.view==='exam'?laExamHtml():LA.view==='course'?laCourseHtml():laPrelearnHtml());
}
/* 과정 현황: 교육생 × 설비 한 줄에 사전학습 → 필기평가 → 이수. 열람이 7일 안에 끝나는데 이수 전인 사람을 맨 위로
   (예전 관리 화면의 「7일 이내 방문인데 사전학습 미완료」 알림을 되살림) */
function laDaysLeft(until){if(!until)return null;var t=new Date();t.setHours(0,0,0,0);var d=Math.round((new Date(until+'T00:00:00')-t)/864e5);return isNaN(d)?null:d;}
function laCourseRows(){
  var rows=[];
  (LA.data.people||[]).forEach(function(p){
    var eqs=Object.keys(p.courses||{}).filter(function(eq){var c=p.courses[eq];return c.started||c.examTries||c.openedByAdmin;});
    var d=laDaysLeft(p.accessUntil);
    if(!eqs.length){if(!p.admin)rows.push({p:p,eq:null,c:null,d:d,urgent:p.kind==='external'&&d!=null&&d>=0&&d<=7});return;}
    eqs.forEach(function(eq){if(LA.eq!=='all'&&LA.eq!==eq)return;var c=p.courses[eq];
      rows.push({p:p,eq:eq,c:c,d:d,urgent:p.kind==='external'&&!c.completedAt&&d!=null&&d>=0&&d<=7});});
  });
  rows.sort(function(a,b){var h=function(r){return r.c&&r.c.needHelp?1:0;};return (b.urgent-a.urgent)||(h(b)-h(a))||String(b.p.lastActivityAt||'').localeCompare(String(a.p.lastActivityAt||''));});
  return rows;
}
function laCourseHtml(){
  var rows=laCourseRows();
  if(!rows.length)return '<div class="m-empty">아직 과정을 시작한 교육생이 없습니다.</div>';
  var seen={},urgent=0,hs={},help=0;rows.forEach(function(r){if(r.c&&r.c.needHelp&&!hs[r.p.id]){hs[r.p.id]=1;help++;}});rows.forEach(function(r){if(r.urgent&&!seen[r.p.id]){seen[r.p.id]=1;urgent++;}}); // 사람 수(한 사람이 설비 둘이면 한 명)
  return (urgent?'<div class="e-msg warn" style="margin-bottom:12px">열람 기간이 7일 안에 끝나는데 아직 이수하지 않은 교육생이 '+urgent+'명 있습니다. 맨 위에 모아 두었습니다.</div>':'')
    +(help?'<div class="e-msg warn" style="margin-bottom:12px">같은 섹션을 '+LA.data.helpAfter+'번 넘게 풀고도 통과하지 못한 사람이 '+help+'명 있습니다. 내용을 설명해 주거나 「평가 바로 열기」로 열어 주세요.</div>':'')
    +'<table class="a-table"><thead><tr><th>교육생</th><th>설비</th><th style="width:170px">사전학습</th><th>필기평가</th><th>이수</th><th>열람 종료</th><th></th></tr></thead><tbody>'
    +rows.map(function(r){
      var p=r.p,c=r.c;
      var who='<td class="who"><b>'+eesc(p.name)+'</b><span>'+eesc(p.org)+' · '+eesc(p.email)+'</span></td>';
      var end=p.accessUntil?eesc(p.accessUntil)+(r.d!=null&&r.d>=0?' <span class="e-badge'+(r.d<=7?' warn':'')+'">'+(r.d===0?'오늘까지':r.d+'일 남음')+'</span>':(r.d!=null&&r.d<0?' <span class="e-badge bad">끝남</span>':'')):'<span style="color:var(--e-tx3)">-</span>';
      if(!c)return '<tr'+(r.urgent?' class="la-urgent"':'')+'>'+who+'<td colspan="4" style="color:var(--e-tx3)">'+(p.kind==='internal'?'<span class="e-badge">직원</span> ':'')+'아직 시작하지 않음</td><td style="font-size:13px">'+end+'</td><td><div class="a-acts">'
        +Object.keys(p.courses||{}).filter(function(eq){return LA.eq==='all'||LA.eq===eq;}).map(function(eq){return '<button class="e-btn sm" onclick="laUnlock('+p.id+',\''+eq+'\',true)">'+eesc(eq.toUpperCase())+' 평가 바로 열기</button>';}).join('')+'</div></td></tr>';
      var w=c.sections?Math.round(c.submitted/c.sections*100):0;
      var ex=c.examTries?'최고 '+c.best+'% <span style="color:var(--e-tx3);font-size:12px">('+c.examTries+'회)</span>':(c.examOpen?'<span class="e-badge">응시 가능</span>':'<span class="e-badge">잠김</span>');
      if(c.openedByAdmin&&!c.prelearnDone)ex+=' <span class="e-badge pri">담당자가 열어 둠</span>';
      var act='';
      if(!p.admin&&!c.prelearnDone&&!c.completedAt)act=c.openedByAdmin?'<button class="e-btn sm" onclick="laUnlock('+p.id+',\''+r.eq+'\',false)">평가 다시 잠그기</button>':'<button class="e-btn sm" onclick="laUnlock('+p.id+',\''+r.eq+'\',true)">평가 바로 열기</button>';
      return '<tr'+(r.urgent?' class="la-urgent"':'')+'>'+who+'<td>'+eesc(laEqName(r.eq))+(p.kind==='internal'?' <span class="e-badge">직원</span>':'')+'</td>'
        +'<td><div class="la-bar"><i style="width:'+w+'%"></i></div><span class="la-num">'+c.submitted+'/'+c.sections+'</span>'+laPreNote(p,r.eq,c)+'</td>'
        +'<td>'+ex+'</td>'
        +'<td>'+(c.completedAt?'<span class="e-badge ok">'+eesc(String(c.completedAt).slice(0,10))+'</span>':'<span style="color:var(--e-tx3)">-</span>')+'</td>'
        +'<td style="font-size:13px">'+end+'</td><td><div class="a-acts">'+act+'</div></td></tr>';
    }).join('')+'</tbody></table>'
    +'<p class="la-note">필기평가는 교육생과 직원 모두 사전학습의 모든 섹션 퀴즈를 내고 전체 정답률이 '+LA.data.prePassPct+'% 이상이면 열립니다. 관리자는 바로 볼 수 있습니다. 외부 교육생은 설비마다 하루 '+(LA.data.dailyLimit||3)+'회까지 볼 수 있고, 합격하면 이수로 바뀝니다. 경력자나 재교육 대상은 「평가 바로 열기」로 사전학습 없이 열어 줄 수 있습니다.</p>';
}
/* 사전학습 칸 아래 줄: 정답률, 도움 필요 표시, 틀린 섹션 수(누르면 섹션별 점수) */
function laPreNote(p,eq,c){
  if(c.prePct==null)return '';
  var rec=LA.data.records.filter(function(x){return x.email===p.email;})[0];
  return '<div class="la-pre">정답률 '+c.prePct+'%'
    +(c.weak.length&&rec?' <button class="e-link" onclick="laDetail(\''+eesc(rec.id)+'\',\''+eq+'\')">취약 섹션 '+c.weak.length+'개</button>':'')
    +(c.needHelp?' <span class="e-badge warn">도움 필요</span>':'')+'</div>';
}
/* 평가 바로 열기·다시 잠그기: 확인 창 한 번(GitHub 「Change role」 처럼) */
function laUnlock(uid,eq,on){
  var p=(LA.data.people||[]).filter(function(x){return x.id===uid;})[0];if(!p)return;
  var label=on?'평가 바로 열기':'평가 다시 잠그기';
  eduModal(eduHead()+'<div class="e-modal-bd"><h2>'+label+'</h2><p class="sub"><b>'+eesc(p.name)+'</b> ('+eesc(p.email)+'), '+eesc(laEqName(eq))+'. '
    +(on?'사전학습을 마치지 않아도 바로 필기평가를 볼 수 있게 됩니다.':'다시 사전학습 기준을 넘어야 필기평가를 볼 수 있습니다.')+'</p>'
    +'<div id="eduMsgBox"></div><div style="display:flex;gap:8px;justify-content:flex-end"><button class="e-btn" onclick="eduCloseModal()">취소</button>'
    +'<button class="e-btn pri" onclick="laDoUnlock('+uid+',\''+eq+'\','+on+',this)">'+label+'</button></div></div>');
}
function laDoUnlock(uid,eq,on,btn){
  btn.disabled=true;
  eduApi('/api/admin/users/'+uid+'/exam-unlock',{equipment:eq,open:on}).then(function(){eduCloseModal();laLoad();},function(){btn.disabled=false;eduShowMsg('err','처리하지 못했습니다. 잠시 뒤 다시 시도해 주세요.');});
}
function laPrelearnHtml(){
  var rows=[];
  LA.data.records.forEach(function(r){Object.keys(r.courses||{}).forEach(function(eq){if(LA.eq==='all'||LA.eq===eq)rows.push({r:r,eq:eq,c:r.courses[eq]});});});
  if(!rows.length)return '<div class="m-empty">아직 사전학습을 시작한 교육생이 없습니다.</div>';
  return '<table class="a-table"><thead><tr><th>교육생</th><th>설비</th><th style="width:200px">통과한 섹션</th><th>퀴즈 정답</th><th>시작</th><th>최근 학습</th><th>상태</th><th></th></tr></thead><tbody>'
    +rows.map(function(x){
      var st=laStats(x.c,x.eq),w=st.secs?Math.round(st.passed/st.secs*100):0;
      var badge=!x.c.completedAt?'<span class="e-badge">진행 중</span>':(st.total&&st.correct*100>=LA.data.prePassPct*st.total?'<span class="e-badge ok">기준 충족</span>':'<span class="e-badge bad">재응시 필요</span>');
      return '<tr><td class="who"><b>'+eesc(x.r.name)+'</b><span>'+eesc(x.r.org)+' · '+eesc(x.r.email)+'</span></td>'
        +'<td>'+eesc(laEqName(x.eq))+'</td>'
        +'<td><div class="la-bar"><i style="width:'+w+'%"></i></div><span class="la-num">'+st.passed+'/'+st.secs+'</span></td>'
        +'<td>'+st.correct+'/'+st.total+(st.total?' ('+st.pct+'%)':'')+'</td>'
        +'<td style="font-size:13px">'+eesc(laKst(x.c.startedAt).slice(0,10))+'</td>'
        +'<td style="font-size:13px">'+eesc(laKst(x.r.lastActivityAt))+'</td>'
        +'<td>'+badge+'</td>'
        +'<td><button class="e-btn sm" onclick="laDetail(\''+eesc(x.r.id)+'\',\''+eesc(x.eq)+'\')">자세히</button></td></tr>';
    }).join('')+'</tbody></table>'
    +'<p class="la-note">상태 기준: 모든 섹션을 마쳤고 퀴즈 전체 정답률이 '+LA.data.prePassPct+'% 이상이면 기준 충족입니다. 못 미치면 통과하지 못한 섹션을 횟수 제한 없이 다시 풉니다.</p>';
}
function laDetail(id,eq){
  var r=LA.data.records.filter(function(x){return x.id===id;})[0];if(!r)return;
  var c=r.courses[eq],st=laStats(c,eq);
  var rows=laSecs(eq).map(function(s){
    var p=c.progress&&c.progress[s.code];
    return '<tr><td>'+eesc(s.code)+'</td><td>'+eesc((s.title&&s.title.ko)||'')+'</td><td>'+(p?p.quizScore+'/'+p.quizTotal:'-')+'</td><td>'+(p?(p.attempts||1):'-')+'</td><td>'+(p?(p.passed?'<span class="e-badge ok">통과</span>':'<span class="e-badge bad">미통과</span>'+((p.attempts||1)>LA.data.helpAfter?' <span class="e-badge warn">도움 필요</span>':'')):'<span style="color:var(--e-tx3)">안 함</span>')+'</td></tr>';
  }).join('');
  eduModal(eduHead()+'<div class="e-modal-bd"><h2>'+eesc(r.name)+' · '+eesc(laEqName(eq))+'</h2><p class="sub">'+eesc(r.org)+' · '+eesc(r.email)+(r.contact?' · '+eesc(r.contact):'')+'</p>'
    +'<p style="font-size:14px;margin:0 0 12px">통과 '+st.passed+'/'+st.secs+'섹션, 퀴즈 정답 '+st.correct+'/'+st.total+(st.total?' ('+st.pct+'%)':'')+', 시작 '+eesc(laKst(c.startedAt).slice(0,10))+(c.completedAt?', 완료 '+eesc(laKst(c.completedAt).slice(0,10)):'')+'</p>'
    +'<div style="max-height:50vh;overflow:auto"><table class="a-table"><thead><tr><th>섹션</th><th>제목</th><th>점수</th><th>시도</th><th>결과</th></tr></thead><tbody>'+rows+'</tbody></table></div>'
    +'<div class="a-acts" style="margin-top:16px"><button class="e-btn sm danger" style="margin-right:auto" onclick="laDelRecord(\''+eesc(id)+'\')">이 교육생의 사전학습 기록 삭제</button><button class="e-btn sm" onclick="eduCloseModal()">닫기</button></div></div>',true);
}
function laDelRecord(id){
  if(!confirm('이 교육생의 모든 설비 사전학습 기록을 지울까요? 되돌릴 수 없습니다.'))return;
  eduApi('/api/admin/learning/delete-records',{ids:[id]}).then(function(){eduCloseModal();laLoad();},function(){alert('지우지 못했습니다. 다시 시도해 주세요.');});
}
function laExamHtml(){
  var list=LA.data.examResults.filter(function(x){return LA.eq==='all'||x.equipment===LA.eq;});
  if(!list.length)return '<div class="m-empty">아직 필기평가 응시 기록이 없습니다.</div>';
  return '<table class="a-table"><thead><tr><th>응시자</th><th>설비</th><th>점수</th><th>결과</th><th>걸린 시간</th><th>제출</th><th></th></tr></thead><tbody>'
    +list.map(function(x){
      var m=Math.floor((x.durationSec||0)/60),s=(x.durationSec||0)%60;
      return '<tr><td class="who"><b>'+eesc(x.traineeName)+'</b><span>'+eesc(x.traineeOrg)+(x.traineeEmail?' · '+eesc(x.traineeEmail):'')+'</span></td>'
        +'<td>'+eesc(laEqName(x.equipment))+'</td><td>'+x.score+'/'+x.total+' ('+x.pct+'%)</td>'
        +'<td>'+(x.passed?'<span class="e-badge ok">합격</span>':'<span class="e-badge bad">불합격</span>')+'</td>'
        +'<td style="font-size:13px">'+m+'분 '+s+'초</td><td style="font-size:13px">'+eesc(laKst(x.submittedAt))+'</td>'
        +'<td><button class="e-btn sm danger" onclick="laDelExam(\''+eesc(x.id)+'\')">삭제</button></td></tr>';
    }).join('')+'</tbody></table>';
}
function laDelExam(id){
  if(!confirm('이 응시 기록을 지울까요? 되돌릴 수 없습니다.'))return;
  eduApi('/api/admin/learning/delete-exams',{ids:[id]}).then(laLoad,function(){alert('지우지 못했습니다. 다시 시도해 주세요.');});
}

/* ── 문제 관리 ── */
function laQaLoadPool(){
  var q=LA.qa;
  if(!q.equip)q.equip=EQUIPMENT_LIST[0].id;
  var secs=laSecs(q.equip);
  if(!q.code||!secs.some(function(s){return s.code===q.code;}))q.code=secs.length?secs[0].code:null;
  if(q.store==='exam')q.pool=laCopy(((LA.data.examBank||{})[q.equip]||{})[q.code]||[]);
  else{var ov=((LA.data.quizOverrides||{})[q.equip]||{})[q.code];q.pool=laCopy((ov&&ov.length)?ov:((LA_QUIZ[q.equip]||{})[q.code]||[]));}
  q.dirty=false;
}
function laQaGuard(){
  if(!LA.qa.dirty)return true;
  if(!confirm('저장하지 않은 수정 내용이 있습니다. 버리고 이동할까요?'))return false;
  LA.qa.dirty=false;LA.qa.pool=[];return true; // 버리기로 했으면 다음에 열 때 저장된 문항을 다시 불러온다
}
function laQaSet(k,v){if(!laQaGuard())return amRender();LA.qa[k]=v;if(k==='equip')LA.qa.code=null;laQaLoadPool();amRender();}
function laQuestionsHtml(){
  if(!LA.data)return laSpin();
  if(LA.data.failed)return '<div class="e-msg err">문제를 불러오지 못했습니다. 새로고침해 주세요.</div>';
  var q=LA.qa;if(q.pool.length===0&&!q.dirty)laQaLoadPool();
  var isExam=q.store==='exam',secs=laSecs(q.equip);
  var hasOv=!isExam&&!!(((LA.data.quizOverrides||{})[q.equip]||{})[q.code]||[]).length;
  var bankN=0,offN=0;Object.keys((LA.data.examBank||{})[q.equip]||{}).forEach(function(c){(LA.data.examBank[q.equip][c]||[]).forEach(function(x){bankN++;if(x.off)offN++;});});
  return '<div class="e-seg" style="max-width:360px"><button class="'+(isExam?'':'on')+'" onclick="laQaSet(\'store\',\'quiz\')">사전학습 퀴즈</button><button class="'+(isExam?'on':'')+'" onclick="laQaSet(\'store\',\'exam\')">필기평가 문제은행</button></div>'
    +'<div class="la-qbar"><select class="e-in" onchange="laQaSet(\'equip\',this.value)">'+EQUIPMENT_LIST.map(function(e){return '<option value="'+e.id+'"'+(e.id===q.equip?' selected':'')+'>'+eesc(e.name)+'</option>';}).join('')+'</select>'
      +'<select class="e-in" style="flex:2" onchange="laQaSet(\'code\',this.value)">'+secs.map(function(s){return '<option value="'+eesc(s.code)+'"'+(s.code===q.code?' selected':'')+'>'+eesc(s.code)+' '+eesc((s.title&&s.title.ko)||'')+'</option>';}).join('')+'</select></div>'
    +'<p class="la-note" style="margin:0 0 16px">'+(isExam
      ?'필기평가는 응시할 때마다 이 문제은행에서 섹션별로 고르게 20문항을 뽑고 서버가 채점합니다. 정답은 응시자에게 보내지 않습니다. 이 설비 문제은행 '+bankN+'문항'+(offN?' 중 '+(bankN-offN)+'문항을 출제':'')+', 이 섹션 '+q.pool.length+'문항. 「출제 안 함」으로 바꾼 문항은 지워지지 않고 시험에만 나오지 않습니다.'
      :(hasOv?'이 섹션은 관리자가 고친 문제를 쓰고 있습니다. ':'이 섹션은 기본 문제를 쓰고 있습니다. ')+'사전학습은 섹션마다 이 중 1~2문항을 교육생별로 골라 보여 줍니다.')
      +(hasOv?' <button class="e-btn sm" onclick="laQaReset()">기본 문제로 되돌리기</button>':'')+'</p>'
    +q.pool.map(laQaCard).join('')
    +(q.pool.length?'':'<div class="m-empty">이 섹션에는 문항이 없습니다.</div>')
    +'<div class="la-qfoot"><button class="e-btn" onclick="laQaAdd()">문항 추가</button><span class="la-dirty">'+(q.dirty?'저장하지 않은 수정 있음':'')+'</span><button class="e-btn pri" onclick="laQaSave()">저장</button></div>';
}
function laQaCard(item,qi){
  var langs=function(obj,idp,setter){return LA_LANGS.map(function(l){return '<label class="la-lang"><span>'+l[1]+'</span><input class="e-in" id="'+idp+l[0]+'" value="'+eesc(obj[l[0]]||'')+'" oninput="'+setter+'(\''+l[0]+'\',this.value)"></label>';}).join('');};
  var off=LA.qa.store==='exam'&&!!item.off;
  return '<article class="la-q'+(off?' off':'')+'" id="la_q_'+qi+'"><div class="la-q-hd"><b>문항 '+(qi+1)+(off?' <span class="la-off">출제 안 함</span>':'')+'</b><span>'
      +(LA.qa.store==='exam'?'<button class="e-btn sm" onclick="laQaOff('+qi+')">'+(off?'다시 출제':'출제 안 함')+'</button> ':'')
      +'<button class="e-btn sm danger" onclick="laQaDel('+qi+')">삭제</button></span></div>'
    +'<div class="la-langs">'+langs(item.q,'la_q'+qi+'_','(function(k,v){LA.qa.pool['+qi+'].q[k]=v;LA.qa.dirty=true;})')+'</div>'
    +item.choices.map(function(ch,ci){
      return '<div class="la-choice'+(item.answer===ci?' ans':'')+'"><label class="la-radio"><input type="radio" name="la_ans_'+qi+'"'+(item.answer===ci?' checked':'')+' onchange="LA.qa.pool['+qi+'].answer='+ci+';LA.qa.dirty=true;amRender()"> 보기 '+(ci+1)+(item.answer===ci?' (정답)':'')+'</label>'
        +'<div class="la-langs">'+langs(ch,'la_c'+qi+'_'+ci+'_','(function(k,v){LA.qa.pool['+qi+'].choices['+ci+'][k]=v;LA.qa.dirty=true;})')+'</div></div>';
    }).join('')+'</article>';
}
function laQaAdd(){
  var blank=function(){var o={};LA_LANGS.forEach(function(l){o[l[0]]='';});return o;};
  LA.qa.pool.push({q:blank(),choices:[blank(),blank(),blank(),blank()],answer:0});LA.qa.dirty=true;amRender();
  var el=document.getElementById('la_q_'+(LA.qa.pool.length-1));if(el)el.scrollIntoView({behavior:'smooth',block:'center'});
}
function laQaOff(qi){var it=LA.qa.pool[qi];if(it.off)delete it.off;else it.off=true;LA.qa.dirty=true;amRender();}
function laQaDel(qi){if(!confirm('문항 '+(qi+1)+'을 지울까요? 저장을 눌러야 반영됩니다.'))return;LA.qa.pool.splice(qi,1);LA.qa.dirty=true;amRender();}
function laQaValid(){
  for(var i=0;i<LA.qa.pool.length;i++){
    var it=LA.qa.pool[i];
    if(!it.q.ko&&!it.q.en){alert('문항 '+(i+1)+': 문제를 한국어나 영어로 적어 주세요.');return false;}
    for(var c=0;c<it.choices.length;c++)if(!it.choices[c].ko&&!it.choices[c].en){alert('문항 '+(i+1)+' 보기 '+(c+1)+': 한국어나 영어로 적어 주세요.');return false;}
  }
  return true;
}
/* 고친 섹션 하나만 보낸다. 그사이 다른 관리자가 같은 섹션을 고쳤으면 서버가 거절한다(구글 문서·위키의 편집 충돌 안내처럼) */
function laSaveSection(key,eq,code,items){
  var cur=((LA.data[key]||{})[eq]||{})[code]||[],sent=laCopy(items);
  return eduApi('/api/admin/learning/section',{store:key==='examBank'?'exam':'quiz',equipment:eq,code:code,items:sent,base:cur}).then(function(){
    var t=LA.data[key]=LA.data[key]||{};t[eq]=t[eq]||{};
    if(sent.length)t[eq][code]=sent;else delete t[eq][code];
  });
}
function laSaveErr(e,head){
  if(e.code==='changed')return '그사이 다른 관리자가 이 섹션을 고쳤습니다. 고친 내용을 따로 적어 두고 위쪽 「새로고침」으로 최신 문제를 불러온 뒤 다시 고쳐 주세요.';
  return head+(e.code&&e.code.indexOf('invalid')===0?': 문항 형식을 확인해 주세요.':'. 다시 시도해 주세요.');
}
function laQaSave(){
  if(!laQaValid())return;
  var q=LA.qa,isExam=q.store==='exam',key=isExam?'examBank':'quizOverrides';
  laSaveSection(key,q.equip,q.code,q.pool)
    .then(function(){q.dirty=false;amRender();laToast('저장했습니다.');},function(e){alert(laSaveErr(e,'저장하지 못했습니다'));});
}
function laQaReset(){
  if(!confirm('이 섹션을 기본 문제로 되돌릴까요? 관리자가 고친 내용이 사라집니다.'))return;
  laSaveSection('quizOverrides',LA.qa.equip,LA.qa.code,[]).then(function(){laQaLoadPool();amRender();laToast('기본 문제로 되돌렸습니다.');},function(e){alert(laSaveErr(e,'되돌리지 못했습니다'));});
}
function laToast(msg){var t=document.createElement('div');t.className='la-toast';t.textContent=msg;document.body.appendChild(t);setTimeout(function(){t.remove();},2200);}
window.addEventListener('beforeunload',function(e){if(LA.qa.dirty){e.preventDefault();e.returnValue='';}});
