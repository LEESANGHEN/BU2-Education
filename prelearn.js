/* ═══════════════════════════════════════════
   L1 온라인 사전 선행학습 (다중 설비군 지원)
   화면 패턴 참고: Coursera·Udemy(이어서 학습 카드, 진행 원, 접히는 목차), LinkedIn Learning(키보드 넘기기),
   Khan Academy·Duolingo(문항마다 바로 정답 확인), Coursera·Microsoft Learn(재응시 제한, 다음 단계 안내).
═══════════════════════════════════════════ */
// 진도·퀴즈 결과는 교육센터 서버(/api/prelearn)에 로그인한 계정 기준으로 저장한다(예전 Google Sheet 는 쓰지 않는다).
var PL_ID_KEY='prelearn_id';
var PASS_RATIO=0.8;   // 섹션별 퀴즈 통과 기준 (80% 이상 정답)
var PRE_PASS_PCT=60;  // 모든 섹션을 내고 전체 정답률이 이 이상이면 필기평가가 열린다(서버와 같은 값). 재응시는 횟수 제한 없이, 슬라이드를 끝까지 다시 본 뒤에만

var COURSE_DATA={
  smtv:{chapters:(typeof PRELEARN_CHAPTERS_SMTV!=='undefined')?PRELEARN_CHAPTERS_SMTV:null,quiz:(typeof PRELEARN_QUIZ_SMTV!=='undefined')?PRELEARN_QUIZ_SMTV:null},
  nbga:{chapters:(typeof PRELEARN_CHAPTERS_NBGA!=='undefined')?PRELEARN_CHAPTERS_NBGA:null,quiz:(typeof PRELEARN_QUIZ_NBGA!=='undefined')?PRELEARN_QUIZ_NBGA:null}
};
/* 관리자가 "문제 관리"에서 수정한 문제은행 (설비/섹션별). 있으면 코드 내장 기본 문제 대신 이걸 사용한다. */
var QUIZ_OVERRIDES={};
function quizPoolFor(equip,code){
  var ov=QUIZ_OVERRIDES&&QUIZ_OVERRIDES[equip]&&QUIZ_OVERRIDES[equip][code];
  if(ov&&ov.length)return ov;
  return (COURSE_DATA[equip]&&COURSE_DATA[equip].quiz&&COURSE_DATA[equip].quiz[code])||[];
}

var PL={record:null,equip:null,ci:0,si:0,li:0,mode:'pick',allowedEquip:null,open:{},qz:null};

function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function uid(p){return p+'_'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);}
function tx(obj){ // {ko,en,zhCN,zhTW,ja} 중 현재 언어 텍스트, 없으면 en
  if(!obj)return '';
  var k=langKey();
  return obj[k]||obj.en||'';
}
/* {0},{1}… 자리에 값을 넣는다. replace 에 함수를 넘겨 값에 $& 같은 패턴이 있어도 그대로 들어가게 한다 */
function fmt(tpl){var a=arguments;return String(tpl).replace(/\{(\d)\}/g,function(_,i){var v=a[+i+1];return v==null?'':String(v);});}
/* 저장소가 차단된 환경(사파리 프라이빗 모드, 일부 인앱 브라우저)에서는 localStorage 접근이 예외를 던진다 */
function lsGet(k){try{return localStorage.getItem(k);}catch(e){return null;}}
function lsSet(k,v){try{localStorage.setItem(k,v);}catch(e){}}
function lsDel(k){try{localStorage.removeItem(k);}catch(e){}}

/* 학습자 x 설비 x 섹션 별로 결정론적인(같은 사람은 항상 같은 결과) 시드 기반 난수 */
function seededPRNG(seedStr){
  var h=1779033703^seedStr.length;
  for(var i=0;i<seedStr.length;i++){
    h=Math.imul(h^seedStr.charCodeAt(i),3432918353);
    h=h<<13|h>>>19;
  }
  return function(){
    h=Math.imul(h^h>>>16,2246822507);
    h=Math.imul(h^h>>>13,3266489909);
    h^=h>>>16;
    return (h>>>0)/4294967296;
  };
}
/* 보기 순서를 학습자별로 고정된 방식으로 섞는다(원본은 정답이 1번인 문항이 대부분). shuf 없는 옛 기록은 섞지 않는다. */
function shuffleChoices(q,seedStr){
  var rand=seededPRNG(seedStr);
  var order=q.choices.map(function(_,i){return i;});
  for(var i=order.length-1;i>0;i--){
    var j=Math.floor(rand()*(i+1));
    var tmp=order[i];order[i]=order[j];order[j]=tmp;
  }
  return {q:q.q,choices:order.map(function(i){return q.choices[i];}),answer:order.indexOf(q.answer)};
}
/* 섹션 문제은행에서 학습자별로 고정된 1~2문항을 뽑는다. 재응시(attempt≥2)는 시드를 바꿔 다른 조합·보기 순서를 준다
   (첫 응시는 예전과 같은 시드라 기존 기록의 확인 화면이 그대로 맞는다). */
function pickSectionQuiz(pool,sec,attempt){
  if(!pool||!pool.length)return [];
  var n=Math.min(2,pool.length);
  var learnerId=(PL.record&&PL.record.id)||'anon';
  var tag=(attempt&&attempt>1)?'|a'+attempt:'';
  var idxs=pool.map(function(_,i){return i;});
  if(pool.length>n){
    var rand=seededPRNG(learnerId+'|'+PL.equip+'|'+sec.code+tag);
    for(var i=idxs.length-1;i>0;i--){
      var j=Math.floor(rand()*(i+1));
      var tmp=idxs[i];idxs[i]=idxs[j];idxs[j]=tmp;
    }
    idxs=idxs.slice(0,n).sort(function(a,b){return a-b;});
  }
  var shuf=PL.record&&PL.record.shuf;
  return idxs.map(function(i){
    return shuf?shuffleChoices(pool[i],learnerId+'|'+PL.equip+'|'+sec.code+'|c'+i+tag):pool[i];
  });
}

/* ── 사이트 모달(브라우저 기본 alert·confirm 대신) ── */
function plModal(title,msg,buttons){
  var html='<div class="e-modal-bd pl-dlg">'+(title?'<h2>'+esc(title)+'</h2>':'')+'<p>'+esc(msg)+'</p><div class="pl-dlg-ft">'
    +buttons.map(function(b,i){return '<button class="e-btn'+(b.pri?' pri':'')+'" data-i="'+i+'">'+esc(b.label)+'</button>';}).join('')+'</div></div>';
  var bg=eduModal(html);
  bg.querySelectorAll('.pl-dlg-ft .e-btn').forEach(function(el){
    el.addEventListener('click',function(){eduCloseModal();var f=buttons[+el.dataset.i].fn;if(f)f();});
  });
  var p=bg.querySelector('.e-btn.pri')||bg.querySelector('.e-btn');if(p)setTimeout(function(){p.focus();},30);
}
function plAlert(msg,title){plModal(title||'',msg,[{label:pt('okBtn'),pri:true}]);}
function plConfirm(msg,okLabel,fn,title){plModal(title||'',msg,[{label:pt('cancelBtn')},{label:okLabel||pt('okBtn'),pri:true,fn:fn}]);}
function plToast(msg){
  var t=document.getElementById('plToast');
  if(!t){t=document.createElement('div');t.id='plToast';t.className='pl-toast';t.setAttribute('role','status');document.body.appendChild(t);}
  t.textContent=msg;t.classList.add('on');
  clearTimeout(plToast._t);plToast._t=setTimeout(function(){t.classList.remove('on');},3200);
}

/* 언어는 사이트 머리글에서 바꾼다 → 지금 화면을 그 언어로 다시 그린다 */
(function(){var prev=window.onSiteLang;window.onSiteLang=function(l){if(prev)prev(l);if(PL.mode)renderCurrentMode();};})();
function renderCurrentMode(){
  document.title=pt('courseTitle')+' · BU2';
  if(PL.mode==='pick')renderPick();
  else if(PL.mode==='gate')renderGate();
  else if(PL.mode==='load')return;
  else renderViewer();
}

/* ── 설비별 진행 계산(설비 선택 화면용, PL.equip 와 무관) ── */
function secsOf(eq){
  var ch=COURSE_DATA[eq]&&COURSE_DATA[eq].chapters,out=[];
  if(!ch)return out;
  ch.forEach(function(c,ci){c.sections.forEach(function(s,si){out.push({ci:ci,si:si,code:s.code,sec:s});});});
  return out;
}
function equipState(eq){
  var secs=secsOf(eq),c=PL.record&&PL.record.courses&&PL.record.courses[eq];
  var prog=(c&&c.progress)||{},passed=0,sub=0,next=null,cor=0,tot=0;
  secs.forEach(function(s){var p=prog[s.code];if(p){sub++;if(p.passed)passed++;cor+=p.quizScore||0;tot+=p.quizTotal||0;}else if(!next)next=s;});
  var last=c&&c.last&&secs.filter(function(s){return s.code===c.last.code&&!prog[s.code];})[0];
  var all=secs.length>0&&sub===secs.length;
  // done: 퀴즈를 모두 냈음, ok: 정답률까지 넘어 필기평가가 열림, need: 더 맞혀야 할 문항 수
  return {started:!!c,total:secs.length,passed:passed,submitted:sub,done:all,ok:all&&tot>0&&cor*100>=PRE_PASS_PCT*tot,
    correct:cor,quizTotal:tot,qPct:tot?Math.floor(cor*100/tot):0,need:Math.max(0,Math.ceil(PRE_PASS_PCT*tot/100)-cor),
    pct:secs.length?Math.round(passed/secs.length*100):0,next:last||next};
}

/* ── 과정 상태(서버): 필기평가가 열렸는지·남은 응시·이수일·열람 기간 ── */
var CS=null;
function loadCourseStatus(cb){eduApi('/api/course/status').then(function(d){CS=d;},function(){}).then(function(){if(cb)cb();});}
function csOf(eq){return (CS&&CS.courses&&CS.courses[eq])||null;}
/* 이 화면에서 마지막 퀴즈를 내면 서버 상태를 다시 받기 전에도 바로 열린 것으로 보인다(서버도 같은 규칙) */
function examOpen(eq){var c=csOf(eq);return !!(c&&c.examOpen)||equipState(eq).ok;}
function preNeedTx(s){return fmt(pt('preNeed'),s.qPct,s.need);}
function daysLeftHtml(){
  if(!CS||!CS.accessUntil)return '';
  var t=new Date();t.setHours(0,0,0,0);var u=new Date(CS.accessUntil+'T00:00:00');
  var d=Math.round((u-t)/864e5);if(isNaN(d)||d<0)return '';
  return '<p class="pl-days'+(d<=7?' soon':'')+'">'+esc(d===0?pt('lastDay'):fmt(pt('daysLeft'),d))+'</p>';
}
function examHref(eq){return 'exam.html?eq='+encodeURIComponent(eq);}
/* 설비 카드의 세 단계: 사전학습 → 필기평가 → 이수 (Coursera 과정 카드처럼 지금 단계와 다음 할 일 하나) */
function courseSteps(eq){
  var s=equipState(eq),c=csOf(eq),open=examOpen(eq),done=c&&c.completedAt;
  var pre='<li class="'+(s.ok?'ok':s.started?'cur':'')+'"><i></i><b>'+esc(pt('stepPre'))+'</b><span>'+esc(fmt(pt('secOf'),s.submitted,s.total))+'</span></li>';
  var exTx=done?fmt(pt('examBest'),c.best):(open?(c&&c.best!=null?fmt(pt('examBest'),c.best):pt('examReady')):s.done?preNeedTx(s):pt('examLocked'));
  var ex='<li class="'+(done?'ok':open?'cur':'lock')+'"><i></i><b>'+esc(pt('stepExam'))+'</b><span>'+esc(exTx)+'</span></li>';
  var fin='<li class="'+(done?'ok':'')+'"><i></i><b>'+esc(pt('stepDone'))+'</b><span>'+esc(done?fmt(pt('doneOn'),String(c.completedAt).slice(0,10)):pt('notYet'))+'</span></li>';
  return '<ol class="pl-steps">'+pre+ex+fin+'</ol>';
}
function courseCta(eq){
  var s=equipState(eq),c=csOf(eq),open=examOpen(eq),done=c&&c.completedAt;
  if(done)return '<button class="e-btn" onclick="enterEquip(\''+eq+'\')">'+esc(pt(s.done?'reviewResultBtn':s.started?'resumeBtn':'startNewBtn'))+'</button>'; // 사전학습을 건너뛰고 합격했으면 볼 결과가 없다
  if(s.done&&open)return '<a class="e-btn pri" href="'+examHref(eq)+'">'+esc(pt('nextExamBtn'))+' →</a><button class="e-btn" onclick="enterEquip(\''+eq+'\')">'+esc(pt('reviewResultBtn'))+'</button>';
  if(s.done)return '<button class="e-btn pri" onclick="enterEquip(\''+eq+'\')">'+esc(pt('preRetryBtn'))+' →</button>';
  var main=s.started?'<button class="e-btn pri" onclick="enterEquip(\''+eq+'\')">'+esc(pt('resumeBtn'))+' →</button>'
    :'<button class="e-btn pri" onclick="pickEquipment(\''+eq+'\')">'+esc(pt('startNewBtn'))+' →</button>';
  return main+(open?'<a class="e-btn" href="'+examHref(eq)+'">'+esc(pt('nextExamBtn'))+'</a>':'');
}

/* ── 내 과정(설비 선택 + 이어서 학습 카드) ── */
function renderPick(){
  PL.mode='pick';
  var root=document.getElementById('plRoot');
  var list=(PL.allowedEquip&&PL.allowedEquip.length)?EQUIPMENT_LIST.filter(function(e){return PL.allowedEquip.indexOf(e.id)>=0;}):EQUIPMENT_LIST;
  if(!list.length)list=EQUIPMENT_LIST; // 신청서의 설비 id가 현재 목록과 안 맞으면 전체를 보여준다(안전장치)
  var resume=list.filter(function(e){var s=COURSE_DATA[e.id]&&COURSE_DATA[e.id].chapters&&equipState(e.id);return s&&s.started&&!s.done;})
    .map(function(e){return {e:e,s:equipState(e.id)};});
  var hero='';
  if(resume.length){
    var r=resume[0],nx=r.s.next;
    hero='<section class="pl-resume"><div class="pl-resume-l"><span class="pl-eyebrow">'+esc(pt('resumeTitle'))+'</span>'
      +'<h2>'+esc(equipmentName(r.e.id,langKey()))+'</h2>'
      +(nx?'<p>'+esc(fmt(pt('resumeNext'),nx.code+' '+tx(nx.sec.title)))+'</p>':'')
      +'<div class="pl-bar"><i style="width:'+r.s.pct+'%"></i></div>'
      +'<span class="pl-sub">'+esc(fmt(pt('passedOf'),r.s.passed,r.s.total))+' · '+esc(fmt(pt('secLeft'),r.s.total-r.s.submitted))+'</span></div>'
      +'<button class="e-btn pri lg" onclick="enterEquip(\''+r.e.id+'\')">'+esc(pt('resumeBtn'))+'</button></section>';
  }
  root.innerHTML='<div class="pl-home">'
    +'<h1>'+esc(pt('courseTitle'))+'</h1><p class="pl-lead">'+esc(pt('courseSub'))+'</p>'+daysLeftHtml()
    +hero
    +'<div class="pl-eq-grid">'
    +list.map(function(e){
      var has=COURSE_DATA[e.id]&&COURSE_DATA[e.id].chapters;
      if(!has)return '<div class="pl-eq disabled"><b>'+esc(equipmentName(e.id,langKey()))+'</b><span class="pl-sub">Coming soon</span></div>';
      return '<article class="pl-eq pl-course" data-eq="'+e.id+'"><b>'+esc(equipmentName(e.id,langKey()))+'</b>'
        +courseSteps(e.id)+'<div class="pl-course-ft">'+courseCta(e.id)+'</div></article>';
    }).join('')
    +'</div></div>';
  document.title=pt('courseTitle')+' · BU2';
}
function pickEquipment(id){
  if(equipState(id).started){enterEquip(id);return;}
  plConfirm(pt('equipConfirmMsg'),pt('startNewBtn'),function(){enterEquip(id);},equipmentName(id,langKey()));
}
/* 로그인한 계정의 기록이 있으면 바로 이어서(완료했으면 결과 화면), 없으면 시작 화면(Gate)으로 보낸다. */
function enterEquip(id){
  PL.equip=id;
  fetchLearner({},function(found,ok){
    // 서버 오류를 "기록 없음"으로 착각해 Gate로 보내면 완료자가 새 기록을 만들어 처음부터 다시 응시하게 된다
    if(!ok){showLoadError(function(){enterEquip(id);});return;}
    if(found){PL.record=found;lsSet(PL_ID_KEY,found.id);enterCourse();return;}
    PL.mode='gate';renderGate();
  });
}
/* 서버에서 학습 기록을 불러오지 못했을 때 — 새 기록을 만들지 않고 재시도만 안내한다 */
function showLoadError(retryFn){
  var root=document.getElementById('plRoot');
  window._plRetry=retryFn;
  root.innerHTML='<div class="apf-card pl-gate"><div class="apf-warn">'+esc(pt('loadFail'))+'</div>'
    +'<button class="apf-submit" style="margin-top:16px" onclick="window._plRetry&&window._plRetry()">'+esc(pt('retryBtn'))+'</button></div>';
}

/* ── 시작 화면(Gate) ── */
function renderGate(){
  var root=document.getElementById('plRoot');
  var me=EDU.user||{};
  var total=totalSections();
  root.innerHTML='<div class="apf-card pl-gate">'
    +'<button class="e-link pl-back" onclick="renderPick()">← '+esc(pt('changeEquip'))+'</button>'
    +'<h1>'+esc(equipmentName(PL.equip,langKey()))+' '+esc(pt('gateTitle'))+'</h1>'
    +'<p class="pl-lead">'+esc(pt('gateIntro1'))+' '+total+' '+esc(pt('gateIntro2'))+' '+esc(pt('gateIntro3'))+'</p>'
    +'<div class="apf-row2">'
      +'<div class="apf-field"><label>'+esc(pt('name'))+'</label><input type="text" id="pl_name" value="'+esc(me.name||'')+'" readonly></div>'
      +'<div class="apf-field"><label>'+esc(pt('orgType'))+'</label><input type="text" id="pl_orgtype" list="plOrgTypeDatalist"><datalist id="plOrgTypeDatalist">'+ORG_TYPES.map(function(o){return '<option value="'+esc(tOrgType(o.id))+'">';}).join('')+'</datalist></div>'
    +'</div>'
    +'<div class="apf-row2">'
      +'<div class="apf-field"><label>'+esc(pt('org'))+'</label><input type="text" id="pl_org" value="'+esc(me.org||'')+'" readonly></div>'
      +'<div class="apf-field"><label>'+esc(pt('contact'))+'</label><input type="text" id="pl_contact"></div>'
    +'</div>'
    +'<button class="apf-submit" onclick="startLearning()">'+esc(pt('startBtn'))+'</button>'
  +'</div>';
}
function startLearning(){
  var name=document.getElementById('pl_name').value.trim();
  var org=document.getElementById('pl_org').value.trim();
  if(!name||!org){plAlert(pt('needNameOrg'));return;}
  var orgType=document.getElementById('pl_orgtype').value;
  var contact=document.getElementById('pl_contact').value.trim();
  var btn=document.querySelector('.pl-gate .apf-submit');
  if(btn)btn.disabled=true;
  // 계정당 기록은 하나다(서버가 로그인 계정으로 찾는다). 이름·소속은 계정 값을 쓴다.
  fetchLearner({},function(found,ok){
    if(btn)btn.disabled=false;
    if(!ok){plAlert(pt('loadFail'));return;} // 서버 오류를 "기록 없음"으로 착각해 새 기록을 만들지 않는다
    if(found){
      PL.record=found;
      PL.record.name=name;PL.record.org=org;
      PL.record.orgType=orgType||PL.record.orgType||'';
      PL.record.contact=contact||PL.record.contact||''; // 비워 둔 연락처가 기존 값을 지우지 않게
      lsSet(PL_ID_KEY,found.id);
      enterCourse();
    }else{
      // 새 기록 — 서버가 발급한 최종 id를 받은 뒤에 학습을 시작한다(문항 선택·보기 섞기의 시드가 id에서 나온다)
      PL.record={id:uid('pl'),name:name,org:org,orgType:orgType,contact:contact,shuf:1,startedAt:new Date().toISOString(),courses:{}};
      saveProgress(function(saved){
        if(!saved){PL.record=null;plAlert(pt('saveFail'));return;}
        enterCourse();
      });
    }
  });
}
/* 기록을 가지고 학습 화면으로 들어간다. 모든 섹션을 제출한 기록이면 결과 화면으로 간다. */
function enterCourse(){
  if(!PL.record.courses)PL.record.courses={};
  var fresh=!PL.record.courses[PL.equip];
  if(fresh)PL.record.courses[PL.equip]={progress:{},startedAt:new Date().toISOString()};
  PL.mode='slide';
  resumePosition();
  if(PL.mode==='done'&&!PL.record.courses[PL.equip].completedAt){
    // 모든 섹션 퀴즈를 제출했는데 마지막 "다음" 버튼을 누르기 전에 창을 닫아 완료 시각이 비어 있던 기록을 메운다
    PL.record.courses[PL.equip].completedAt=new Date().toISOString();
  }
  PL.open={};PL.open[PL.ci]=true;
  renderViewer();
  saveProgress();
  if(!fresh&&PL.mode==='slide'&&(PL.ci||PL.si||PL.li))plToast(fmt(pt('resumedFrom'),curSection().code+' '+tx(curSection().title)));
}

/* ── 진행 상태 저장/불러오기 ── */
function courseProgress(){return PL.record.courses[PL.equip].progress;}

/* 저장은 한 번에 하나씩 순서대로 보내고(연속 호출이 서로 추월해 오래된 상태가 최종본이 되는 것 방지),
   실패하면 자동으로 재시도한 뒤에도 안 되면 사용자에게 알린다. 서버가 보존한 제출 결과를 로컬에 반영한다. */
var _saveBusy=false,_savePending=false,_saveWaiters=[],_saveFailShown=false;
function flushSaveWaiters(ok){
  var w=_saveWaiters;_saveWaiters=[];
  w.forEach(function(f){try{f(ok);}catch(e){}});
}
function saveProgress(cb){
  if(cb)_saveWaiters.push(cb);
  if(!PL.record){flushSaveWaiters(true);return;}
  if(_saveBusy){_savePending=true;return;}
  doSaveProgress(0);
}
function reconcileFromServer(rec){
  if(!rec||!rec.courses)return;
  if(rec.shuf!==undefined)PL.record.shuf=rec.shuf;
  if(rec.traineeId)PL.record.traineeId=rec.traineeId;
  Object.keys(rec.courses).forEach(function(eq){
    var sc=rec.courses[eq];
    if(!PL.record.courses[eq])PL.record.courses[eq]={progress:{},startedAt:sc.startedAt};
    var lc=PL.record.courses[eq];
    if(sc.startedAt)lc.startedAt=sc.startedAt;
    if(sc.completedAt&&!lc.completedAt)lc.completedAt=sc.completedAt;
    // 보내는 사이에 새로 낸 결과가 있으면(_savePending) 덮지 않는다. 곧이어 보내는 저장의 응답으로 맞춘다
    Object.keys(sc.progress||{}).forEach(function(code){if(!_savePending||!lc.progress[code])lc.progress[code]=sc.progress[code];});
  });
}
function doSaveProgress(attempt){
  _saveBusy=true;_savePending=false;
  PL.record.lastActivityAt=new Date().toISOString();
  eduApi('/api/prelearn',{record:PL.record})
    .then(function(data){
      if(data.id){PL.record.id=data.id;lsSet(PL_ID_KEY,data.id);}
      reconcileFromServer(data.record);
      _saveFailShown=false;_saveBusy=false;
      if(_savePending){doSaveProgress(0);return;}
      flushSaveWaiters(true);
    })
    .catch(function(err){
      if(attempt<2&&err.status!==401&&err.status!==403&&err.status!==413){
        setTimeout(function(){doSaveProgress(attempt+1);},1500*(attempt+1));
        return;
      }
      _saveBusy=false;_savePending=false;
      if(!_saveFailShown){_saveFailShown=true;plAlert(pt('saveFail'));}
      flushSaveWaiters(false);
    });
}
/* 마지막으로 본 슬라이드 위치는 넘길 때마다 바로 보내지 않고 잠깐 모아서 저장한다 */
var _lastTimer=null;
function touchLast(){
  var c=PL.record.courses[PL.equip],code=curSection().code;
  if(c.last&&c.last.code===code&&c.last.li===PL.li)return;
  c.last={code:code,li:PL.li};
  clearTimeout(_lastTimer);_lastTimer=setTimeout(function(){saveProgress();},1500);
}
/* 본인 기록 1건 조회 — cb(record|null, ok): ok=false는 네트워크/서버 오류로 "기록 없음"과 구분한다. */
function fetchLearner(q,cb){
  eduApi('/api/prelearn')
    .then(function(data){
      QUIZ_OVERRIDES=data.quizOverrides||{};if(typeof plViPatch==="function")plViPatch(QUIZ_OVERRIDES);
      cb(data.record||null,true);
    })
    .catch(function(){cb(null,false);});
}

/* ── 섹션/챕터 헬퍼 ── */
function chapters(){return COURSE_DATA[PL.equip].chapters;}
function allSections(){return secsOf(PL.equip).map(function(s){return {ci:s.ci,si:s.si,code:s.code};});}
function sectionAt(ci,si){return chapters()[ci].sections[si];}
function totalSections(){return chapters()?allSections().length:0;}
function passedCount(){
  var prog=courseProgress(),n=0;
  allSections().forEach(function(s){if(prog[s.code]&&prog[s.code].passed)n++;});
  return n;
}
/* 이어서 볼 곳: 마지막으로 보던 슬라이드(그 섹션 퀴즈를 아직 안 냈을 때) → 없으면 퀴즈를 안 낸 첫 섹션 → 다 냈으면 결과 화면 */
function resumePosition(){
  var prog=courseProgress(),secs=allSections(),last=PL.record.courses[PL.equip].last;
  if(last&&!prog[last.code]){
    var s=secs.filter(function(x){return x.code===last.code;})[0];
    if(s){PL.ci=s.ci;PL.si=s.si;PL.li=Math.min(last.li||0,sectionAt(s.ci,s.si).slides.length-1);return;}
  }
  for(var i=0;i<secs.length;i++){
    if(!prog[secs[i].code]){PL.ci=secs[i].ci;PL.si=secs[i].si;PL.li=0;return;}
  }
  PL.mode='done';
}
function canRetake(p){return p&&!p.passed;}

/* ── 뷰어 ── */
function curChapter(){return chapters()[PL.ci];}
function curSection(){return curChapter().sections[PL.si];}
function curSlide(){return curSection().slides[PL.li];}

function ringSvg(pct,size){
  var r=(size-8)/2,c=2*Math.PI*r,off=c*(1-pct/100);
  return '<svg class="pl-ring" width="'+size+'" height="'+size+'" viewBox="0 0 '+size+' '+size+'" aria-hidden="true">'
    +'<circle cx="'+size/2+'" cy="'+size/2+'" r="'+r+'" fill="none" stroke="var(--e-line)" stroke-width="6"/>'
    +'<circle cx="'+size/2+'" cy="'+size/2+'" r="'+r+'" fill="none" stroke="var(--e-ok)" stroke-width="6" stroke-linecap="round" stroke-dasharray="'+c.toFixed(1)+'" stroke-dashoffset="'+off.toFixed(1)+'" transform="rotate(-90 '+size/2+' '+size/2+')"/>'
    +'<text x="50%" y="50%" dominant-baseline="central" text-anchor="middle">'+pct+'%</text></svg>';
}
function shell(mainHtml){
  var pct=Math.round(passedCount()/totalSections()*100);
  return '<div class="pl-layout">'
    +'<aside class="pl-side" id="plSide" aria-label="'+esc(pt('tocBtn'))+'">'
      +'<div class="pl-side-hd">'+ringSvg(pct,56)+'<div><b>'+esc(equipmentName(PL.equip,langKey()))+'</b><span class="pl-sub">'+esc(fmt(pt('passedOf'),passedCount(),totalSections()))+'</span></div>'
      +'<button class="pl-side-x" onclick="plSheet(false)" aria-label="'+esc(pt('closeBtn'))+'">✕</button></div>'
      +'<div class="pl-toc">'+renderToc()+'</div>'
      +tocExam()
      +'<button class="e-link pl-side-ft" onclick="backToCourses()">← '+esc(pt('goCourseBtn'))+'</button>'
    +'</aside><div class="pl-sheet-bg" onclick="plSheet(false)"></div>'
    +'<main class="pl-main">'+mainHtml+'</main></div>';
}
/* 목차 마지막 단계: 필기평가. 사전학습을 다 내기 전에는 잠겨 있고 남은 섹션 수를 보여 준다 */
function tocExam(){
  var s=equipState(PL.equip),c=csOf(PL.equip),open=examOpen(PL.equip),done=c&&c.completedAt;
  var sub=done?fmt(pt('doneOn'),String(c.completedAt).slice(0,10)):open?pt('examReady'):s.done?preNeedTx(s):fmt(pt('lockedProgress'),s.submitted,s.total);
  var ic=done?'<span class="pl-ic ok">✓</span>':open?'<span class="pl-ic cur"></span>':'<span class="pl-ic lock" aria-hidden="true"><svg width="10" height="10" viewBox="0 0 16 16"><rect x="3.5" y="7" width="9" height="6.5" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M5.5 7V5.5a2.5 2.5 0 015 0V7" fill="none" stroke="currentColor" stroke-width="1.8"/></svg></span>';
  var inner=ic+'<span class="pl-sec-t"><b>'+esc(pt('stepExam'))+'</b><span class="pl-sub">'+esc(sub)+'</span></span>';
  return open?'<a class="pl-toc-exam" href="'+examHref(PL.equip)+'">'+inner+'</a>':'<div class="pl-toc-exam lock" title="'+esc(pt('examLocked'))+'">'+inner+'</div>';
}
function backToCourses(){PL.mode='pick';loadCourseStatus(renderPick);}
function plSheet(on){document.body.classList.toggle('pl-sheet-on',!!on);}
function renderViewer(){
  var root=document.getElementById('plRoot');
  plSheet(false);
  if(PL.mode==='done'){renderDone();return;}
  if(PL.mode==='quiz'){renderQuiz();return;}
  var ch=curChapter(),sec=curSection(),slide=curSlide(),n=sec.slides.length,last=PL.li===n-1;
  var first=PL.ci===0&&PL.si===0&&PL.li===0;
  var p=courseProgress()[sec.code];
  // 미통과 섹션을 끝까지 다시 보면 재응시를 열어 준다(서버도 이 표시가 있어야 재응시 결과를 받는다)
  if(last&&canRetake(p)&&!p.rv){p.rv=true;saveProgress();}
  var nextLbl=last?(p&&!(canRetake(p)&&p.rv)?pt('quizReviewBtn'):pt('quizLbl')):pt('nextLbl');
  root.innerHTML=shell(
    '<div class="pl-top"><button class="e-btn sm pl-toc-btn" onclick="plSheet(true)">☰ '+esc(pt('tocBtn'))+'</button>'
      +'<div class="pl-crumb"><span>'+esc(tx(ch.title))+'</span><b>'+esc(sec.code)+' '+esc(tx(sec.title))+'</b></div></div>'
    +'<div class="pl-stage" id="plStage"><img src="'+slide.img+'" class="pl-slideimg" alt="'+esc(sec.code+' '+(PL.li+1)+'/'+n)+'"></div>'
    +'<div class="pl-nav">'
      +'<button class="e-btn" onclick="plPrev()" '+(first?'disabled':'')+'>← '+esc(pt('prevLbl'))+'</button>'
      +'<div class="pl-dots" aria-label="'+(PL.li+1)+' / '+n+'"><span class="pl-dots-bar"><i style="width:'+Math.round((PL.li+1)/n*100)+'%"></i></span><span class="pl-count">'+(PL.li+1)+' / '+n+'</span></div>'
      +'<button class="e-btn pri" id="plNextBtn" onclick="plNext()">'+esc(nextLbl)+' →</button>'
    +'</div>'
    +(tx(slide.tx)?'<div class="pl-explain">'+esc(tx(slide.tx)).replace(/\n/g,'<br>')+'</div>':'')
    +'<p class="pl-keys">'+esc(pt('keysHint'))+'</p>'
  );
  bindSwipe();
  touchLast();
  var on=document.querySelector('.pl-sec.on');if(on&&on.scrollIntoView)on.scrollIntoView({block:'nearest'});
}
function secIcon(p,cur){
  if(p&&p.passed)return '<span class="pl-ic ok" title="'+esc(pt('stPassed'))+'">✓</span>';
  if(p)return '<span class="pl-ic bad" title="'+esc(pt('stFailed'))+'">✕</span>';
  return '<span class="pl-ic'+(cur?' cur':'')+'"></span>';
}
function renderToc(){
  var prog=courseProgress();
  return chapters().map(function(ch,ci){
    var done=ch.sections.filter(function(s){return prog[s.code]&&prog[s.code].passed;}).length,open=!!PL.open[ci];
    return '<div class="pl-ch'+(open?' open':'')+'"><button class="pl-ch-hd" aria-expanded="'+open+'" onclick="plToggleCh('+ci+')">'
      +'<span class="pl-ch-t">'+esc(tx(ch.title))+'</span><span class="pl-ch-n">'+done+'/'+ch.sections.length+'</span><span class="pl-chev" aria-hidden="true"></span></button>'
      +'<div class="pl-ch-bd">'+ch.sections.map(function(sec,si){
        var cur=ci===PL.ci&&si===PL.si,p=prog[sec.code];
        return '<button class="pl-sec'+(cur?' on':'')+'" onclick="plJump('+ci+','+si+')">'+secIcon(p,cur)
          +'<span class="pl-sec-t"><span class="pl-sec-c">'+esc(sec.code)+'</span> '+esc(tx(sec.title))+'</span>'
          +'<span class="pl-sec-n">'+esc(fmt(pt('slidesUnit'),sec.slides.length))+'</span></button>';
      }).join('')+'</div></div>';
  }).join('');
}
function plToggleCh(ci){PL.open[ci]=!PL.open[ci];var t=document.querySelector('.pl-toc');if(t)t.innerHTML=renderToc();}
function quizBusy(){return PL.mode==='quiz'&&PL.qz&&!PL.qz.final;}
function plJump(ci,si){
  // 퀴즈를 풀고 있는 동안(마지막 문항까지 확인하기 전)에는 다른 섹션으로 건너뛸 수 없다
  if(quizBusy()){plToast(pt('quizLocked'));return;}
  PL.ci=ci;PL.si=si;PL.li=0;PL.mode='slide';PL.open[ci]=true;renderViewer();
  window.scrollTo(0,0);
}
function plPrev(){
  if(PL.li>0){PL.li--;renderViewer();return;}
  if(PL.si>0){PL.si--;PL.li=curChapter().sections[PL.si].slides.length-1;renderViewer();return;}
  if(PL.ci>0){PL.ci--;PL.open[PL.ci]=true;PL.si=curChapter().sections.length-1;PL.li=curChapter().sections[PL.si].slides.length-1;renderViewer();return;}
}
function plNext(){
  var sec=curSection();
  if(PL.li<sec.slides.length-1){PL.li++;renderViewer();return;}
  PL.mode='quiz';PL.qz=null;
  renderViewer();
  window.scrollTo(0,0);
}
function advanceSection(){
  var ch=curChapter();
  if(PL.si<ch.sections.length-1){PL.si++;PL.li=0;PL.mode='slide';renderViewer();return;}
  if(PL.ci<chapters().length-1){PL.ci++;PL.open[PL.ci]=true;PL.si=0;PL.li=0;PL.mode='slide';renderViewer();return;}
  // 마지막 섹션에서 "다음"을 눌렀더라도, 퀴즈를 제출하지 않은 섹션이 남아 있으면 그 섹션으로 보낸다
  var missing=allSections().filter(function(s){return !courseProgress()[s.code];})[0];
  if(missing){
    plToast(pt('sectionsMissing'));
    PL.ci=missing.ci;PL.si=missing.si;PL.li=0;PL.mode='slide';PL.open[PL.ci]=true;renderViewer();return;
  }
  PL.mode='done';
  if(!PL.record.courses[PL.equip].completedAt)PL.record.courses[PL.equip].completedAt=new Date().toISOString();
  saveProgress();
  renderViewer();
}
function plShowDone(){PL.mode='done';renderViewer();window.scrollTo(0,0);}
function plRetake(ci,si){PL.ci=ci;PL.si=si;PL.li=0;PL.mode='slide';PL.open[ci]=true;renderViewer();plToast(pt('retakeHint'));}

/* 키보드 ← → 로 슬라이드 넘기기(입력칸·모달이 열려 있으면 무시) */
document.addEventListener('keydown',function(ev){
  if(PL.mode!=='slide'||document.getElementById('eduModal'))return;
  var t=ev.target&&ev.target.tagName;if(t==='INPUT'||t==='TEXTAREA'||t==='SELECT')return;
  if(ev.key==='ArrowRight'){ev.preventDefault();plNext();}
  else if(ev.key==='ArrowLeft'){ev.preventDefault();plPrev();}
  else if(ev.key==='Escape')plSheet(false);
});
/* 휴대폰: 슬라이드를 좌우로 밀어 넘기기 */
function bindSwipe(){
  var st=document.getElementById('plStage');if(!st)return;
  var x0=null,y0=null;
  st.addEventListener('touchstart',function(e){x0=e.touches[0].clientX;y0=e.touches[0].clientY;},{passive:true});
  st.addEventListener('touchend',function(e){
    if(x0==null)return;var dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;x0=null;
    if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5){if(dx<0)plNext();else plPrev();}
  },{passive:true});
}

/* ── 섹션 퀴즈 ──
   문항마다 「정답 확인」을 누르면 바로 맞았는지와 정답을 보여 주고 그 답은 잠긴다. 마지막 문항까지 확인하면 결과가 저장된다.
   푼 답은 이 기기에 임시로 남겨 새로고침해도 이어진다(확인한 답을 바꿔 다시 고르지 못하게). */
function qzKey(code,att){return 'pl_qz|'+(PL.record&&PL.record.id)+'|'+PL.equip+'|'+code+'|'+att;}
function renderQuiz(){
  var sec=curSection(),p=courseProgress()[sec.code];
  var fresh=!p||(canRetake(p)&&p.rv);
  if(!fresh&&PL.qz&&PL.qz.code===sec.code&&PL.qz.just){} // 방금 낸 응시는 그 답 그대로 보여 준다(기록은 더 높은 점수일 수 있다)
  else if(!fresh){var at=p.at||p.attempts||1;PL.qz={code:sec.code,attempt:at,qs:pickSectionQuiz(quizPoolFor(PL.equip,sec.code),sec,at),picks:p.picks||{},checked:{},final:true};}
  else if(!PL.qz||PL.qz.code!==sec.code||PL.qz.final){
    var att=p?(p.attempts||1)+1:1,saved=null;
    try{saved=JSON.parse(lsGet(qzKey(sec.code,att))||'null');}catch(e){}
    PL.qz={code:sec.code,attempt:att,qs:pickSectionQuiz(quizPoolFor(PL.equip,sec.code),sec,att),
      picks:(saved&&saved.picks)||{},checked:(saved&&saved.checked)||{},final:false};
  }
  var qz=PL.qz,n=qz.qs.length;
  var cards=qz.qs.map(function(q,qi){
    var pick=qz.picks[qi],chk=qz.final||qz.checked[qi],ok=pick===q.answer;
    var ch=q.choices.map(function(c,idx){
      var cls='pl-opt'+(chk&&idx===q.answer?' right':'')+(chk&&idx===pick&&!ok?' wrong':'')+(pick===idx?' sel':'');
      return '<label class="'+cls+'"><input type="radio" name="q'+qi+'" value="'+idx+'"'+(pick===idx?' checked':'')+(chk?' disabled':'')+' onchange="plPick('+qi+','+idx+')"><span>'+esc(tx(c))+'</span></label>';
    }).join('');
    var foot=chk?'<div class="pl-fb '+(ok?'ok':'bad')+'">'+esc(ok?pt('fbRight'):fmt(pt('fbWrong'),tx(q.choices[q.answer])))+'</div>'
      :'<button class="e-btn pri" id="pl_chk_'+qi+'" onclick="plCheck('+qi+')"'+(pick===undefined?' disabled':'')+'>'+esc(pt('checkBtn'))+'</button>';
    return '<section class="pl-qcard'+(chk?(ok?' ok':' bad'):'')+'" id="pl_q_'+qi+'"><div class="pl-qn">'+esc(fmt(pt('qOf'),qi+1,n))+'</div>'
      +'<h3 class="pl-qtext">'+esc(tx(q.q))+'</h3><div class="pl-opts">'+ch+'</div>'+foot+'</section>';
  }).join('');
  var head='<div class="pl-top"><button class="e-btn sm pl-toc-btn" onclick="plSheet(true)">☰ '+esc(pt('tocBtn'))+'</button>'
    +'<div class="pl-crumb"><span>'+esc(pt('quizTitle'))+(qz.attempt>1?' · '+esc(fmt(pt('attemptLbl'),qz.attempt)):'')+'</span><b>'+esc(sec.code)+' '+esc(tx(sec.title))+'</b></div></div>';
  var body=n?cards:'<div class="pl-qcard">'+esc(pt('noQuiz'))+'<div class="pl-result-ft"><button class="e-btn pri" onclick="advanceSection()">'+esc(pt('nextSecLbl'))+' →</button></div></div>';
  document.getElementById('plRoot').innerHTML=shell(head+'<div class="pl-quiz">'+body+(qz.final?resultPanel(sec,courseProgress()[sec.code]):'')+'</div>');
}
function plPick(qi,idx){
  if(PL.qz.final||PL.qz.checked[qi])return;
  PL.qz.picks[qi]=idx;
  var b=document.getElementById('pl_chk_'+qi);if(b)b.disabled=false;
  document.querySelectorAll('#pl_q_'+qi+' .pl-opt').forEach(function(l,i){l.classList.toggle('sel',i===idx);});
}
function plCheck(qi){
  var qz=PL.qz;if(qz.picks[qi]===undefined)return;
  qz.checked[qi]=true;
  lsSet(qzKey(qz.code,qz.attempt),JSON.stringify({picks:qz.picks,checked:qz.checked}));
  if(qz.qs.every(function(_,i){return qz.checked[i];}))return finishQuiz();
  renderQuiz();
  var nx=document.getElementById('pl_q_'+(qi+1));if(nx&&nx.scrollIntoView)nx.scrollIntoView({behavior:'smooth',block:'center'});
}
function finishQuiz(){
  var qz=PL.qz,sec=curSection(),correct=0,picks={};
  qz.qs.forEach(function(q,qi){picks[qi]=qz.picks[qi];if(qz.picks[qi]===q.answer)correct++;});
  var passed=qz.qs.length>0&&(correct/qz.qs.length)>=PASS_RATIO;
  var old=courseProgress()[sec.code],now={viewed:true,quizScore:correct,quizTotal:qz.qs.length,passed:passed,attempts:qz.attempt,at:qz.attempt,picks:picks,rv:false};
  if(old&&correct*old.quizTotal<old.quizScore*qz.qs.length){ // 가장 높은 점수를 남긴다(서버도 같은 규칙)
    now.quizScore=old.quizScore;now.quizTotal=old.quizTotal;now.picks=old.picks;now.at=old.at||old.attempts||1;
  }
  courseProgress()[sec.code]=now;
  // 이 제출로 모든 섹션 퀴즈가 끝났다면 완료 시각을 바로 기록한다(마지막 "다음"을 누르기 전에 창을 닫아도 완료로 남게)
  if(allSections().every(function(s){return courseProgress()[s.code];})&&!PL.record.courses[PL.equip].completedAt){
    PL.record.courses[PL.equip].completedAt=new Date().toISOString();
  }
  lsDel(qzKey(qz.code,qz.attempt));
  qz.final=true;qz.just={score:correct,total:qz.qs.length};
  saveProgress();
  renderQuiz();
  var r=document.querySelector('.pl-result');if(r&&r.scrollIntoView)r.scrollIntoView({behavior:'smooth',block:'center'});
}
function resultPanel(sec,p){
  if(!p)return '';
  var s=equipState(PL.equip),j=PL.qz.just||{score:p.quizScore,total:p.quizTotal},msg;
  var btn=function(pri,fn,k){return '<button class="e-btn'+(pri?' pri':'')+'" onclick="'+fn+'">'+esc(pt(k))+'</button>';};
  var here=PL.ci+','+PL.si;
  // 섹션을 모두 낸 뒤의 재응시면 다음 섹션이 아니라 전체 결과로 보낸다
  var next=s.done?btn(p.passed||s.ok,'plShowDone()','goResultBtn'):btn(p.passed,'advanceSection()','nextSecLbl');
  var btns;
  if(p.passed){msg=fmt(pt('resPass'),p.quizScore,p.quizTotal);btns=btn(false,'plRetake('+here+')','reviewSlidesBtn')+next;}
  else{
    msg=fmt(pt('resFail'),j.score,j.total)+' '+(j.score<p.quizScore?fmt(pt('bestKept'),p.quizScore,p.quizTotal)+' ':'')+pt('retryAny');
    btns=btn(!(s.done&&s.ok),'plRetake('+here+')','retakeBtn')+next;
  }
  if(s.done)msg+=' '+(s.ok?pt('allPassedMsg'):preNeedTx(s)+(/[。]$/.test(pt('retryAny'))?'。':'.'));
  return '<div class="pl-result '+(p.passed?'ok':'bad')+'"><b>'+esc(pt(p.passed?'stPassed':'stFailed'))+'</b><p>'+esc(msg)+'</p><div class="pl-result-ft">'+btns+'</div></div>';
}

/* ── 완료 화면 + 다음 단계 ── */
function renderDone(){
  var root=document.getElementById('plRoot');
  var secs=allSections(),st=equipState(PL.equip),open=examOpen(PL.equip);
  var rows=secs.map(function(s){
    var sec=sectionAt(s.ci,s.si),p=courseProgress()[sec.code];
    var act=canRetake(p)?'<button class="e-btn sm'+(st.ok?'':' pri')+'" onclick="plRetake('+s.ci+','+s.si+')">'+esc(pt('retakeBtn'))+'</button>':'';
    return '<tr><td class="c">'+esc(sec.code)+'</td><td>'+esc(tx(sec.title))+'</td><td class="c">'+(p?(Number(p.quizScore)+'/'+Number(p.quizTotal)):'-')+'</td>'
      +'<td class="c">'+(p?Number(p.attempts||1):'-')+'</td><td class="c">'+(p&&p.passed?'<span class="pl-tag ok">'+esc(pt('passLbl'))+'</span>':'<span class="pl-tag bad">'+esc(pt('failLbl'))+'</span>')+'</td><td class="c">'+act+'</td></tr>';
  }).join('');
  var next=st.ok
    ?'<div class="pl-next ok"><div><b>'+esc(pt('nextStepTitle'))+'</b><p>'+esc(pt('nextStepPass'))+'</p></div><a class="e-btn pri lg" href="exam.html?eq='+encodeURIComponent(PL.equip)+'">'+esc(pt('goExamBtn'))+' →</a></div>'
    :'<div class="pl-next"><div><b>'+esc(pt('nextStepTitle'))+'</b><p>'+esc(pt('nextStepFail'))+'</p></div>'+(open?'<a class="e-btn" href="'+examHref(PL.equip)+'">'+esc(pt('goExamBtn'))+'</a>':'')+'</div>';
  root.innerHTML='<div class="pl-done">'
    +'<div class="pl-done-hd">'+ringSvg(st.qPct,96)+'<div><h1>'+esc(pt(st.ok?'doneTitle':'doneTitleRetry'))+'</h1>'
    +'<p>'+esc(PL.record.name)+' ('+esc(PL.record.org)+'), '+esc(equipmentName(PL.equip,langKey()))+'</p>'
    +'<p class="pl-done-st '+(st.ok?'ok':'bad')+'">'+esc(st.ok?pt('allPassedMsg'):preNeedTx(st))+' ('+st.correct+'/'+st.quizTotal+')</p></div></div>'
    +next
    +'<div class="pl-tbl-wrap"><table class="pl-tbl"><thead><tr><th>'+esc(pt('colSection'))+'</th><th>'+esc(pt('colTitle'))+'</th><th>'+esc(pt('colScore'))+'</th><th>'+esc(pt('colAttempts'))+'</th><th>'+esc(pt('colResult'))+'</th><th></th></tr></thead><tbody>'+rows+'</tbody></table></div>'
    +'<div class="pl-done-ft"><button class="e-btn" onclick="backToCourses()">'+esc(pt('goCourseBtn'))+'</button></div>'
  +'</div>';
}

document.addEventListener('DOMContentLoaded',function(){
  document.documentElement.setAttribute('data-theme','light');
  var params=new URLSearchParams(location.search);
  var eqParam=params.get('eq');
  var allowed=eqParam?eqParam.split(',').map(function(s){return s.trim();}).filter(function(id){return equipmentById(id)&&COURSE_DATA[id]&&COURSE_DATA[id].chapters;}):[];
  PL.allowedEquip=allowed.length?allowed:null;
  PL.mode='load';
  document.getElementById('plRoot').innerHTML='<div class="pl-loading"><img src="Images/spinner.svg" width="40" height="40" alt=""></div>';
  // 로그인 상태(이름·소속)를 받은 뒤에 시작한다. 로그인 안 했으면 nginx 가 이 화면 전에 로그인으로 보낸다.
  EDU.onReady(function(){
    loadCourseStatus(function(){
      if(allowed.length===1){enterEquip(allowed[0]);return;}
      fetchLearner({},function(found){PL.record=found;renderPick();});
    });
  });
});
