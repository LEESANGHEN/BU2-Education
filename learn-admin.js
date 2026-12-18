/* ═══════════════════════════════════════════
   가입 승인 화면(manage.html)의 「학습 현황」·「문제 관리」 탭 — 관리자 전용
   예전 Google 관리자 앱(prelearn-admin.js)이 하던 일을 교육센터 서버(/api/admin/learning)로 옮겼다.
   참고한 패턴: Coursera·Udemy 강사 대시보드(학습자별 진행 막대 + 상세 펼침), Google Forms 퀴즈 편집(문항 카드·정답 라디오)
═══════════════════════════════════════════ */
var LA={data:null,view:'prelearn',eq:'all',qa:{store:'quiz',equip:null,code:null,pool:[],dirty:false}};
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
  var seg='<div class="e-seg" style="max-width:360px"><button class="'+(LA.view==='prelearn'?'on':'')+'" onclick="LA.view=\'prelearn\';amRender()">사전학습 진도</button><button class="'+(LA.view==='exam'?'on':'')+'" onclick="LA.view=\'exam\';amRender()">필기평가 결과</button></div>';
  var chips='<div class="la-chips">'+[['all','전체']].concat(EQUIPMENT_LIST.map(function(e){return [e.id,e.name];})).map(function(x){return '<button class="la-chip'+(LA.eq===x[0]?' on':'')+'" onclick="LA.eq=\''+x[0]+'\';amRender()">'+eesc(x[1])+'</button>';}).join('')+'</div>';
  return seg+chips+(LA.view==='exam'?laExamHtml():laPrelearnHtml());
}
function laPrelearnHtml(){
  var rows=[];
  LA.data.records.forEach(function(r){Object.keys(r.courses||{}).forEach(function(eq){if(LA.eq==='all'||LA.eq===eq)rows.push({r:r,eq:eq,c:r.courses[eq]});});});
  if(!rows.length)return '<div class="m-empty">아직 사전학습을 시작한 교육생이 없습니다.</div>';
  return '<table class="a-table"><thead><tr><th>교육생</th><th>설비</th><th style="width:200px">통과한 섹션</th><th>퀴즈 정답</th><th>시작</th><th>최근 학습</th><th>상태</th><th></th></tr></thead><tbody>'
    +rows.map(function(x){
      var st=laStats(x.c,x.eq),w=st.secs?Math.round(st.passed/st.secs*100):0;
      var badge=!x.c.completedAt?'<span class="e-badge">진행 중</span>':(st.total&&st.pct>=80?'<span class="e-badge ok">기준 충족</span>':'<span class="e-badge bad">L1 재교육</span>');
      return '<tr><td class="who"><b>'+eesc(x.r.name)+'</b><span>'+eesc(x.r.org)+' · '+eesc(x.r.email)+'</span></td>'
        +'<td>'+eesc(laEqName(x.eq))+'</td>'
        +'<td><div class="la-bar"><i style="width:'+w+'%"></i></div><span class="la-num">'+st.passed+'/'+st.secs+'</span></td>'
        +'<td>'+st.correct+'/'+st.total+(st.total?' ('+st.pct+'%)':'')+'</td>'
        +'<td style="font-size:13px">'+eesc((x.c.startedAt||'').slice(0,10))+'</td>'
        +'<td style="font-size:13px">'+eesc(laKst(x.r.lastActivityAt))+'</td>'
        +'<td>'+badge+'</td>'
        +'<td><button class="e-btn sm" onclick="laDetail(\''+eesc(x.r.id)+'\',\''+eesc(x.eq)+'\')">자세히</button></td></tr>';
    }).join('')+'</tbody></table>'
    +'<p class="la-note">상태 기준: 모든 섹션을 마쳤고 퀴즈 전체 정답률이 80% 이상이면 기준 충족, 아니면 방문 때 L1부터 교육합니다.</p>';
}
function laDetail(id,eq){
  var r=LA.data.records.filter(function(x){return x.id===id;})[0];if(!r)return;
  var c=r.courses[eq],st=laStats(c,eq);
  var rows=laSecs(eq).map(function(s){
    var p=c.progress&&c.progress[s.code];
    return '<tr><td>'+eesc(s.code)+'</td><td>'+eesc((s.title&&s.title.ko)||'')+'</td><td>'+(p?p.quizScore+'/'+p.quizTotal:'-')+'</td><td>'+(p?(p.attempts||1):'-')+'</td><td>'+(p?(p.passed?'<span class="e-badge ok">통과</span>':'<span class="e-badge bad">미통과</span>'):'<span style="color:var(--e-tx3)">안 함</span>')+'</td></tr>';
  }).join('');
  eduModal(eduHead()+'<div class="e-modal-bd"><h2>'+eesc(r.name)+' · '+eesc(laEqName(eq))+'</h2><p class="sub">'+eesc(r.org)+' · '+eesc(r.email)+(r.contact?' · '+eesc(r.contact):'')+'</p>'
    +'<p style="font-size:14px;margin:0 0 12px">통과 '+st.passed+'/'+st.secs+'섹션, 퀴즈 정답 '+st.correct+'/'+st.total+(st.total?' ('+st.pct+'%)':'')+', 시작 '+eesc((c.startedAt||'').slice(0,10))+(c.completedAt?', 완료 '+eesc(c.completedAt.slice(0,10)):'')+'</p>'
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
function laQaGuard(){return !LA.qa.dirty||confirm('저장하지 않은 수정 내용이 있습니다. 버리고 이동할까요?');}
function laQaSet(k,v){if(!laQaGuard())return amRender();LA.qa[k]=v;if(k==='equip')LA.qa.code=null;laQaLoadPool();amRender();}
function laQuestionsHtml(){
  if(!LA.data)return laSpin();
  if(LA.data.failed)return '<div class="e-msg err">문제를 불러오지 못했습니다. 새로고침해 주세요.</div>';
  var q=LA.qa;if(q.pool.length===0&&!q.dirty)laQaLoadPool();
  var isExam=q.store==='exam',secs=laSecs(q.equip);
  var hasOv=!isExam&&!!(((LA.data.quizOverrides||{})[q.equip]||{})[q.code]||[]).length;
  var bankN=Object.keys((LA.data.examBank||{})[q.equip]||{}).reduce(function(n,c){return n+(LA.data.examBank[q.equip][c]||[]).length;},0);
  return '<div class="e-seg" style="max-width:360px"><button class="'+(isExam?'':'on')+'" onclick="laQaSet(\'store\',\'quiz\')">사전학습 퀴즈</button><button class="'+(isExam?'on':'')+'" onclick="laQaSet(\'store\',\'exam\')">필기평가 문제은행</button></div>'
    +'<div class="la-qbar"><select class="e-in" onchange="laQaSet(\'equip\',this.value)">'+EQUIPMENT_LIST.map(function(e){return '<option value="'+e.id+'"'+(e.id===q.equip?' selected':'')+'>'+eesc(e.name)+'</option>';}).join('')+'</select>'
      +'<select class="e-in" style="flex:2" onchange="laQaSet(\'code\',this.value)">'+secs.map(function(s){return '<option value="'+eesc(s.code)+'"'+(s.code===q.code?' selected':'')+'>'+eesc(s.code)+' '+eesc((s.title&&s.title.ko)||'')+'</option>';}).join('')+'</select></div>'
    +'<p class="la-note" style="margin:0 0 16px">'+(isExam
      ?'필기평가는 응시할 때마다 이 문제은행에서 섹션별로 고르게 20문항을 뽑고 서버가 채점합니다. 정답은 응시자에게 보내지 않습니다. 이 설비 문제은행 '+bankN+'문항, 이 섹션 '+q.pool.length+'문항.'
      :(hasOv?'이 섹션은 관리자가 고친 문제를 쓰고 있습니다. ':'이 섹션은 기본 문제를 쓰고 있습니다. ')+'사전학습은 섹션마다 이 중 1~2문항을 교육생별로 골라 보여 줍니다.')
      +(hasOv?' <button class="e-btn sm" onclick="laQaReset()">기본 문제로 되돌리기</button>':'')+'</p>'
    +q.pool.map(laQaCard).join('')
    +(q.pool.length?'':'<div class="m-empty">이 섹션에는 문항이 없습니다.</div>')
    +'<div class="la-qfoot"><button class="e-btn" onclick="laQaAdd()">문항 추가</button><span class="la-dirty">'+(q.dirty?'저장하지 않은 수정 있음':'')+'</span><button class="e-btn pri" onclick="laQaSave()">저장</button></div>';
}
function laQaCard(item,qi){
  var langs=function(obj,idp,setter){return LA_LANGS.map(function(l){return '<label class="la-lang"><span>'+l[1]+'</span><input class="e-in" id="'+idp+l[0]+'" value="'+eesc(obj[l[0]]||'')+'" oninput="'+setter+'(\''+l[0]+'\',this.value)"></label>';}).join('');};
  return '<article class="la-q" id="la_q_'+qi+'"><div class="la-q-hd"><b>문항 '+(qi+1)+'</b><button class="e-btn sm danger" onclick="laQaDel('+qi+')">삭제</button></div>'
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
function laQaDel(qi){if(!confirm('문항 '+(qi+1)+'을 지울까요? 저장을 눌러야 반영됩니다.'))return;LA.qa.pool.splice(qi,1);LA.qa.dirty=true;amRender();}
function laQaValid(){
  for(var i=0;i<LA.qa.pool.length;i++){
    var it=LA.qa.pool[i];
    if(!it.q.ko&&!it.q.en){alert('문항 '+(i+1)+': 문제를 한국어나 영어로 적어 주세요.');return false;}
    for(var c=0;c<it.choices.length;c++)if(!it.choices[c].ko&&!it.choices[c].en){alert('문항 '+(i+1)+' 보기 '+(c+1)+': 한국어나 영어로 적어 주세요.');return false;}
  }
  return true;
}
function laQaSave(){
  if(!laQaValid())return;
  var q=LA.qa,isExam=q.store==='exam',key=isExam?'examBank':'quizOverrides';
  var tree=laCopy(LA.data[key]||{});tree[q.equip]=tree[q.equip]||{};
  if(q.pool.length)tree[q.equip][q.code]=q.pool;else delete tree[q.equip][q.code];
  eduApi('/api/admin/learning/'+(isExam?'exam-bank':'quiz-overrides'),{value:tree})
    .then(function(){LA.data[key]=tree;q.dirty=false;amRender();laToast('저장했습니다.');},function(e){alert('저장하지 못했습니다'+(e.code&&e.code.indexOf('invalid')===0?': 문항 형식을 확인해 주세요.':'. 다시 시도해 주세요.'));});
}
function laQaReset(){
  if(!confirm('이 섹션을 기본 문제로 되돌릴까요? 관리자가 고친 내용이 사라집니다.'))return;
  var tree=laCopy(LA.data.quizOverrides||{});if(tree[LA.qa.equip])delete tree[LA.qa.equip][LA.qa.code];
  eduApi('/api/admin/learning/quiz-overrides',{value:tree}).then(function(){LA.data.quizOverrides=tree;laQaLoadPool();amRender();laToast('기본 문제로 되돌렸습니다.');},function(){alert('되돌리지 못했습니다. 다시 시도해 주세요.');});
}
function laToast(msg){var t=document.createElement('div');t.className='la-toast';t.textContent=msg;document.body.appendChild(t);setTimeout(function(){t.remove();},2200);}
window.addEventListener('beforeunload',function(e){if(LA.qa.dirty){e.preventDefault();e.returnValue='';}});
