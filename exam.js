/* ═══════════════════════════════════════════
   L1 필기평가 (온사이트)
   화면 패턴 참고: Coursera·Microsoft 인증 시험(위에 고정된 남은 시간·답한 문항 수, 안 푼 문항으로 이동, 제출 전 확인 창),
   사전학습 화면과 같은 문항 카드·사이트 모달.
   — 교육센터 서버(/api/exam)를 쓴다. 응시자는 로그인한 계정이고, 문제은행은 사전학습 퀴즈와 별도다.
     문항·정답은 서버가 보관하고(정답은 이 페이지로 내려오지 않는다), 응시할 때마다 서버가 문제은행에서
     무작위로 출제하며, 채점·합격 판정과 제한 시간 확인도 서버가 한다.
═══════════════════════════════════════════ */

/* 섹션 코드 → 섹션 제목(결과 화면의 영역별 표시용) */
var EXAM_COURSE_DATA={
  smtv:{chapters:(typeof PRELEARN_CHAPTERS_SMTV!=='undefined')?PRELEARN_CHAPTERS_SMTV:null},
  nbga:{chapters:(typeof PRELEARN_CHAPTERS_NBGA!=='undefined')?PRELEARN_CHAPTERS_NBGA:null}
};

var EX={equip:null,mode:'loading',info:null,session:null,picks:{},timer:null,lastResult:null,submitting:false};

function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function tx(obj){if(!obj)return '';var k=langKey();return obj[k]||obj.en||'';}

function exModal(title,msg,buttons){
  var html='<div class="e-modal-bd pl-dlg">'+(title?'<h2>'+esc(title)+'</h2>':'')+'<p>'+esc(msg)+'</p><div class="pl-dlg-ft">'
    +buttons.map(function(b,i){return '<button class="e-btn'+(b.pri?' pri':'')+'" data-i="'+i+'">'+esc(b.label)+'</button>';}).join('')+'</div></div>';
  var bg=eduModal(html);
  bg.querySelectorAll('.pl-dlg-ft .e-btn').forEach(function(el){
    el.addEventListener('click',function(){eduCloseModal();var f=buttons[+el.dataset.i].fn;if(f)f();});
  });
  var p=bg.querySelector('.e-btn.pri');if(p)setTimeout(function(){p.focus();},30);
}
function exAlert(msg,fn){exModal('',msg,[{label:pt('okBtn'),pri:true,fn:fn}]);}
function exToast(msg){
  var t=document.getElementById('plToast');
  if(!t){t=document.createElement('div');t.id='plToast';t.className='pl-toast';t.setAttribute('role','status');document.body.appendChild(t);}
  t.textContent=msg;t.classList.add('on');
  clearTimeout(exToast._t);exToast._t=setTimeout(function(){t.classList.remove('on');},4000);
}
(function(){var prev=window.onSiteLang;window.onSiteLang=function(l){if(prev)prev(l);if(EX.mode!=='loading')renderCurrentMode();};})();
function renderCurrentMode(){
  document.title=pt('examTitle')+' · BU2';
  if(EX.mode==='pick')renderPick();
  else if(EX.mode==='gate')renderGate();
  else if(EX.mode==='exam')renderExam();
  else if(EX.mode==='result')renderResult(EX.lastResult);
  else if(EX.mode==='message')renderMessage(EX.messageKey);
}

/* 안내 문구만 보여주는 화면(시험 미준비·세션 만료 등) */
function renderMessage(key,extraBtn){
  EX.mode='message';EX.messageKey=key;
  var root=document.getElementById('exRoot');
  root.innerHTML='<div class="apf-card pl-gate"><div class="apf-warn">'+esc(pt(key))+'</div>'
    +'<button class="apf-submit" style="margin-top:14px" onclick="examBackToStart()">'+esc(pt('examRetake'))+'</button></div>';
}
function examBackToStart(){
  stopExamTimer();
  EX.session=null;EX.picks={};
  if(EX.equip){EX.mode='gate';renderGate();}else{loadExamInfo();}
}

function exCourse(id){return (EX.info&&EX.info.courses&&EX.info.courses[id])||null;}
function examBackToCourse(){location.href='prelearn.html';}
function examEquipAvailable(id){return !!(EX.info&&EX.info.equipment&&EX.info.equipment[id]);}
function examSize(id){return (EX.info&&EX.info.equipment&&EX.info.equipment[id])?EX.info.equipment[id].size:0;}
function examLimitMin(){return Math.round(((EX.info&&EX.info.timeLimitSec)||1800)/60);}

/* ── 설비 선택 (링크에 ?eq= 가 없을 때만 표시) ── */
function renderPick(){
  EX.mode='pick';
  var root=document.getElementById('exRoot');
  var list=EQUIPMENT_LIST.filter(function(e){return examEquipAvailable(e.id);});
  if(!list.length){root.innerHTML='<div class="apf-card pl-gate"><div class="apf-warn">'+esc(pt('examNotReady'))+'</div></div>';return;}
  root.innerHTML='<div class="pl-home"><h1>'+esc(pt('examTitle'))+'</h1><p class="pl-lead">'+esc(pt('examPickTitle'))+'</p><div class="pl-eq-grid">'
    +list.map(function(e){
      return '<button class="pl-eq" onclick="pickExamEquip(\''+esc(e.id)+'\')"><b>'+esc(equipmentName(e.id,langKey()))+'</b>'
        +'<span class="pl-sub">'+esc(fmtEx(pt('exMeta'),examSize(e.id),examLimitMin()))+'</span><span class="pl-eq-go">'+esc(pt('examStartBtn'))+' →</span></button>';
    }).join('')
    +'</div></div>';
}
function pickExamEquip(id){EX.equip=id;EX.mode='gate';renderGate();}

/* ── 보던 시험 이어 보기(Coursera·Google Forms 처럼 답은 서버에 저장, 시간은 계속 흐른다) ── */
function exActive(eq){
  var a=EX.info&&EX.info.active&&EX.info.active[eq];if(!a)return null;
  if(!a.deadline)a.deadline=Date.now()+a.timeLeftSec*1000;
  return a.deadline>Date.now()?a:null;
}
function exClearActive(){if(EX.info&&EX.info.active)delete EX.info.active[EX.equip];}
function renderResumeGate(root){
  var a=exActive(EX.equip),m=function(){var s=Math.max(0,Math.round((a.deadline-Date.now())/1000));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');};
  var st=function(){return fmtEx(pt('examResumeSt'),m(),a.answered,a.total);};
  root.innerHTML='<div class="apf-card pl-gate"><button class="e-link pl-back" onclick="examBackToCourse()">← '+esc(pt('goCourseBtn'))+'</button>'
    +'<h1>'+esc(equipmentName(EX.equip,langKey()))+' '+esc(pt('examGateTitle'))+'</h1>'
    +'<div class="ex-resume" id="ex_resume"><b>'+esc(pt('examResumeT'))+'</b><p>'+esc(pt('examResumeP'))+'</p><span id="ex_resume_st">'+esc(st())+'</span></div>'
    +'<button class="apf-submit" id="ex_start_btn" onclick="startExam()">'+esc(pt('examResumeBtn'))+'</button></div>';
  clearInterval(EX.resumeTimer);
  EX.resumeTimer=setInterval(function(){
    var el=document.getElementById('ex_resume_st');if(!el){clearInterval(EX.resumeTimer);return;}
    if(a.deadline<=Date.now()){clearInterval(EX.resumeTimer);loadExamInfo();return;}
    el.textContent=st();
  },1000);
}

/* ── 응시자 정보 입력 ── */
function renderGate(){
  EX.mode='gate';
  var root=document.getElementById('exRoot');
  if(exActive(EX.equip)){renderResumeGate(root);return;}
  if(!examEquipAvailable(EX.equip)){root.innerHTML='<div class="apf-card pl-gate"><div class="apf-warn">'+esc(pt('examNotReady'))+'</div></div>';return;}
  var me=EDU.user||{};EX.name=me.name||'';EX.org=me.org||'';
  var cs=exCourse(EX.equip);
  if(cs&&!cs.examOpen){
    root.innerHTML='<div class="apf-card pl-gate"><button class="e-link pl-back" onclick="examBackToCourse()">← '+esc(pt('goCourseBtn'))+'</button>'
      +'<h1>'+esc(equipmentName(EX.equip,langKey()))+' '+esc(pt('examGateTitle'))+'</h1>'
      +'<div class="ex-lock" id="ex_lock"><b>'+esc(pt('examLocked'))+'</b><span>'+esc(pt('lockedMsg'))+'</span><span>'+esc(cs.submitted<cs.sections?fmtEx(pt('lockedProgress'),cs.submitted,cs.sections):fmtEx(pt('preNeed'),cs.prePct,cs.need))+'</span></div>'
      +'<a class="apf-submit" style="display:block;text-align:center;text-decoration:none" href="prelearn.html?eq='+encodeURIComponent(EX.equip)+'">'+esc(pt(cs.submitted<cs.sections?'goPrelearnBtn':'preRetryBtn'))+'</a></div>';
    return;
  }
  if(cs&&cs.todayLeft===0){
    root.innerHTML='<div class="apf-card pl-gate"><button class="e-link pl-back" onclick="examBackToCourse()">← '+esc(pt('goCourseBtn'))+'</button>'
      +'<h1>'+esc(equipmentName(EX.equip,langKey()))+' '+esc(pt('examGateTitle'))+'</h1>'
      +'<div class="ex-lock" id="ex_limit"><b>'+esc(fmtEx(pt('dailyLimitMsg'),EX.info.dailyLimit))+'</b></div>'
      +'<button class="apf-submit" onclick="examBackToCourse()">'+esc(pt('goCourseBtn'))+'</button></div>';
    return;
  }
  var intro=pt('examGateIntro').split('{n}').join(examSize(EX.equip)).split('{m}').join(examLimitMin());
  root.innerHTML='<div class="apf-card pl-gate">'
    +'<button class="e-link pl-back" onclick="examBackToCourse()">← '+esc(pt('goCourseBtn'))+'</button>'
    +'<h1>'+esc(equipmentName(EX.equip,langKey()))+' '+esc(pt('examGateTitle'))+'</h1>'
    +'<p class="pl-lead">'+esc(intro)+'</p>'
    +'<ul class="ex-rules"><li>'+esc(fmtEx(pt('exRuleN'),examSize(EX.equip)))+'</li><li>'+esc(fmtEx(pt('exRuleT'),examLimitMin()))+'</li><li>'+esc(pt('exRuleS'))+'</li><li>'+esc(pt('exRulePass'))+'</li></ul>'
    +(cs&&cs.todayLeft!=null?'<p class="ex-left" id="ex_left">'+esc(fmtEx(pt('todayLeft'),cs.todayLeft))+'</p>':'')
    +(cs&&cs.openedByAdmin&&!cs.prelearnDone?'<p class="ex-left">'+esc(pt('openedByAdmin'))+'</p>':'')
    +'<div class="apf-row2">'
      +'<div class="apf-field"><label>'+esc(pt('name'))+'</label><input type="text" id="ex_name" value="'+esc(EX.name||'')+'" readonly></div>'
      +'<div class="apf-field"><label>'+esc(pt('orgType'))+'</label><input type="text" id="ex_orgtype" value="'+esc(EX.orgType||'')+'" list="exOrgTypeDatalist"><datalist id="exOrgTypeDatalist">'+ORG_TYPES.map(function(o){return '<option value="'+esc(tOrgType(o.id))+'">';}).join('')+'</datalist></div>'
    +'</div>'
    +'<div class="apf-row2">'
      +'<div class="apf-field"><label>'+esc(pt('org'))+'</label><input type="text" id="ex_org" value="'+esc(EX.org||'')+'" readonly></div>'
      +'<div class="apf-field"><label>'+esc(pt('contact'))+'</label><input type="text" id="ex_contact" value="'+esc(EX.contact||'')+'"></div>'
    +'</div>'
    +'<button class="apf-submit" id="ex_start_btn" onclick="startExam()">'+esc(pt('examStartBtn'))+'</button>'
  +'</div>';
}

/* 응시 시작 — 서버가 문제를 무작위로 뽑아 보내준다(정답은 포함되지 않음) */
function startExam(){
  if(document.getElementById('ex_name')){ // 이어 보기 화면에는 입력칸이 없다
    var name=document.getElementById('ex_name').value.trim();
    var org=document.getElementById('ex_org').value.trim();
    if(!name||!org){exAlert(pt('needNameOrg'));return;}
    EX.name=name;EX.org=org;
    EX.orgType=document.getElementById('ex_orgtype').value.trim();
    EX.contact=document.getElementById('ex_contact').value.trim();
  }
  var btn=document.getElementById('ex_start_btn'),btnTx=btn?btn.textContent:'';
  if(btn){btn.disabled=true;btn.textContent=pt('examSubmitting');}
  eduApi('/api/exam/start',{equipment:EX.equip,orgType:EX.orgType||'',contact:EX.contact||''})
    .catch(function(e){
      if(e.code==='no_questions'){renderMessage('examNotReady');return null;}
      if(e.code==='prelearn_required'||e.code==='daily_limit'){loadExamInfo();return null;}
      throw e;})
    .then(function(data){
      if(!data)return;
      if(typeof plViPatch==='function')plViPatch(data.questions);
      var cs=exCourse(EX.equip);if(!data.resumed&&cs&&cs.todayLeft!=null)cs.todayLeft=Math.max(0,cs.todayLeft-1);
      EX.session={examId:data.examId,questions:data.questions||[],deadline:Date.now()+(data.timeLeftSec!=null?data.timeLeftSec:(data.timeLimitSec||1800))*1000,startedAtLocal:Date.now()};
      EX.picks={};EX.unsaved={};exClearActive();
      Object.keys(data.picks||{}).forEach(function(k){EX.picks[+k]=data.picks[k];});
      EX.mode='exam';
      renderExam();
      startExamTimer();
      window.onbeforeunload=function(){return '';}; // 응시 중 실수로 페이지를 떠나는 것을 막는다
    })
    .catch(function(){
      if(btn){btn.disabled=false;btn.textContent=btnTx;}
      exAlert(pt('examStartFail'));
    });
}

/* ── 시험 화면 ── */
function renderExam(){
  var root=document.getElementById('exRoot');
  var qs=EX.session.questions;
  var cards=qs.map(function(item,qi){
    var secTitle=examSectionTitle(EX.equip,item.sec);
    return '<section class="pl-qcard pl-qrow" id="ex_q_'+qi+'"><div class="pl-qn">'+esc(fmtEx(pt('qOf'),qi+1,qs.length))+' · '+esc(item.sec)+' '+esc(tx(secTitle))+'</div>'
      +'<h3 class="pl-qtext">'+esc(tx(item.q))+'</h3><div class="pl-opts">'
      +item.choices.map(function(c,idx){
        return '<label class="pl-opt'+(EX.picks[qi]===idx?' sel':'')+'"><input type="radio" name="eq'+qi+'" value="'+idx+'" onchange="examPick('+qi+','+idx+')"'+(EX.picks[qi]===idx?' checked':'')+'><span>'+esc(tx(c))+'</span></label>';
      }).join('')
    +'</div></section>';
  }).join('');
  root.innerHTML='<div class="ex-wrap">'
    +'<div class="ex-bar"><div class="ex-bar-l"><b>'+esc(equipmentName(EX.equip,langKey()))+' '+esc(pt('examTitle'))+'</b>'
      +'<span class="pl-sub" id="ex_answered"></span><span class="pl-dots-bar"><i id="ex_prog"></i></span><span class="ex-save" id="ex_save" role="status"></span></div>'
      +'<div class="ex-timer" id="ex_timer_box"><span>'+esc(pt('examTimeLeft'))+'</span><b id="ex_timer">--:--</b></div></div>'
    +'<div class="pl-quiz ex-quiz">'+cards
    +'<div class="ex-foot"><button class="e-btn" id="ex_goun" onclick="examGoUnanswered()">'+esc(pt('goUnanswered'))+'</button>'
      +'<button class="e-btn pri lg" id="ex_submit_btn" onclick="submitExam(false)">'+esc(pt('examSubmitBtn'))+'</button></div></div>'
  +'</div>';
  updateAnswered();
  updateExamTimer();
}
function updateAnswered(){
  var n=EX.session.questions.length,a=Object.keys(EX.picks).length;
  var el=document.getElementById('ex_answered');if(el)el.textContent=fmtEx(pt('answeredOf'),a,n);
  var p=document.getElementById('ex_prog');if(p)p.style.width=Math.round(a/n*100)+'%';
  var g=document.getElementById('ex_goun');if(g)g.style.display=a>=n?'none':'';
}
function firstUnanswered(){var qs=EX.session.questions;for(var i=0;i<qs.length;i++)if(typeof EX.picks[i]!=='number')return i;return -1;}
function examGoUnanswered(){
  var i=firstUnanswered();if(i<0)return;
  var el=document.getElementById('ex_q_'+i);if(!el)return;
  el.scrollIntoView({behavior:'smooth',block:'center'});
  el.classList.add('ex-flash');setTimeout(function(){el.classList.remove('ex-flash');},1400);
}
function examSectionTitle(equip,code){
  var chapters=EXAM_COURSE_DATA[equip]&&EXAM_COURSE_DATA[equip].chapters;
  if(!chapters)return null;
  for(var i=0;i<chapters.length;i++){
    var secs=chapters[i].sections||[];
    for(var j=0;j<secs.length;j++)if(secs[j].code===code)return secs[j].title;
  }
  return null;
}
function examPick(qi,idx){
  EX.picks[qi]=idx;
  document.querySelectorAll('#ex_q_'+qi+' .pl-opt').forEach(function(l,i){l.classList.toggle('sel',i===idx);});
  updateAnswered();
  EX.unsaved=EX.unsaved||{};EX.unsaved[qi]=idx;savePicks();
}
/* 고른 답을 바로 저장한다. 한 번에 하나씩 보내고, 실패하면 3초 뒤 남은 답을 모아 다시 보낸다 */
function savePicks(){
  if(EX.saving||!EX.session||EX.mode!=='exam')return;
  var send=EX.unsaved||{},id=EX.session.examId;if(!Object.keys(send).length)return;
  EX.saving=true;EX.unsaved={};
  eduApi('/api/exam/picks',{examId:id,picks:send}).then(function(){
    EX.saving=false;exSaveMsg('exSaved');savePicks();
  },function(e){
    EX.saving=false;
    if(!EX.session||EX.session.examId!==id)return;
    Object.keys(send).forEach(function(k){if(EX.unsaved[k]===undefined)EX.unsaved[k]=send[k];});
    if(e.status===404||e.status===410||e.status===400)return; // 다시 보내도 받지 않는다. 제출 때 안내한다
    exSaveMsg('exSaveRetry',true);setTimeout(savePicks,3000);
  });
}
function exSaveMsg(k,bad){var el=document.getElementById('ex_save');if(el){el.textContent=pt(k);el.classList.toggle('bad',!!bad);}}
function fmtEx(tpl){var a=arguments;return String(tpl).replace(/\{(\d)\}/g,function(_,i){var v=a[+i+1];return v==null?'':String(v);});}

/* 남은 시간 표시 — 0이 되면 지금까지 고른 답으로 자동 제출한다(최종 판정은 서버 시계 기준) */
function startExamTimer(){
  stopExamTimer();
  EX.timer=setInterval(updateExamTimer,1000);
}
function stopExamTimer(){if(EX.timer){clearInterval(EX.timer);EX.timer=null;}window.onbeforeunload=null;}
function updateExamTimer(){
  if(EX.mode!=='exam'||!EX.session)return;
  var left=Math.max(0,Math.round((EX.session.deadline-Date.now())/1000));
  var el=document.getElementById('ex_timer');
  if(el){
    var m=Math.floor(left/60),s=left%60;
    el.textContent=String(m).padStart(2,'0')+':'+String(s).padStart(2,'0');
    var box=document.getElementById('ex_timer_box');if(box)box.classList.toggle('low',left<=300);
  }
  if(left<=0&&!EX.submitting){
    exToast(pt('examTimeUp'));
    submitExam(true);
  }
}

function submitExam(auto){
  if(EX.submitting)return;
  if(!auto){
    if(firstUnanswered()>=0){exAlert(pt('quizAnswerAll'),examGoUnanswered);return;}
    exModal(pt('submitTitle'),pt('examSubmitConfirm'),[{label:pt('cancelBtn')},{label:pt('examSubmitBtn'),pri:true,fn:doSubmitExam}]);
    return;
  }
  doSubmitExam();
}
function doSubmitExam(){
  if(EX.submitting||!EX.session)return;
  EX.submitting=true;
  stopExamTimer();
  var btn=document.getElementById('ex_submit_btn');
  if(btn){btn.disabled=true;btn.textContent=pt('examSubmitting');}
  sendExam();
}
/* 답안을 서버에 보내 채점받는다 — 네트워크 오류면 같은 응시로 다시 보낼 수 있다(서버가 같은 결과를 돌려준다) */
function sendExam(){
  var qs=EX.session.questions;
  var answers=qs.map(function(_,qi){return (typeof EX.picks[qi]==='number')?EX.picks[qi]:-1;});
  eduApi('/api/exam/submit',{examId:EX.session.examId,answers:answers})
    .catch(function(e){if(e.code!=='net'&&e.status<500)e.fatal=true;throw e;})
    .then(function(data){
      EX.submitting=false;
      EX.saveFailed=false;
      EX.lastResult={equip:EX.equip,name:EX.name,org:EX.org,correct:data.score,total:data.total,pct:data.pct,passed:data.passed,durationSec:data.durationSec,sections:data.sections||[]};
      EX.mode='result';
      renderResult(EX.lastResult);
    })
    .catch(function(err){
      EX.submitting=false;
      if(err&&err.fatal){
        EX.session=null;
        renderMessage(err.code==='expired'?'examExpired':'examSessionLost');
        return;
      }
      // 네트워크 오류 — 응시 화면에서 다시 제출할 수 있게 둔다(타이머는 멈춘 상태)
      EX.mode='result';EX.saveFailed=true;EX.lastResult=null;
      renderSendFailed();
    });
}
function renderSendFailed(){
  var root=document.getElementById('exRoot');
  root.innerHTML='<div class="apf-card apf-done pl-gate"><div class="apf-warn">'+esc(pt('examSaveFail'))+'</div>'
    +'<button class="apf-submit" style="margin-top:12px" onclick="EX.submitting=true;sendExam()">'+esc(pt('examRetryBtn'))+'</button></div>';
}

/* ── 결과 화면 — 점수·합격 여부·영역별 결과만 보여주고 정답은 공개하지 않는다 ── */
function renderResult(res){
  var root=document.getElementById('exRoot');
  if(!res){if(EX.saveFailed){renderSendFailed();return;}examBackToStart();return;}
  window.scrollTo(0,0);
  var secRows=(res.sections||[]).map(function(s){
    var t=examSectionTitle(res.equip,s.code),w=s.total?Math.round(s.correct/s.total*100):0;
    return '<tr><td>'+esc(s.code)+' '+esc(tx(t))+'</td><td class="ex-secbar"><span class="pl-bar sm"><i style="width:'+w+'%"></i></span></td><td class="c">'+s.correct+'/'+s.total+'</td></tr>';
  }).join('');
  var mins=Math.floor((res.durationSec||0)/60),secs=(res.durationSec||0)%60;
  var ring=(function(pct,size){var r=(size-8)/2,c=2*Math.PI*r;return '<svg class="pl-ring" width="'+size+'" height="'+size+'" viewBox="0 0 '+size+' '+size+'" aria-hidden="true"><circle cx="'+size/2+'" cy="'+size/2+'" r="'+r+'" fill="none" stroke="var(--e-line)" stroke-width="6"/><circle cx="'+size/2+'" cy="'+size/2+'" r="'+r+'" fill="none" stroke="'+(res.passed?'var(--e-ok)':'var(--e-warn)')+'" stroke-width="6" stroke-linecap="round" stroke-dasharray="'+c.toFixed(1)+'" stroke-dashoffset="'+(c*(1-pct/100)).toFixed(1)+'" transform="rotate(-90 '+size/2+' '+size/2+')"/><text x="50%" y="50%" dominant-baseline="central" text-anchor="middle">'+pct+'%</text></svg>';})(res.pct,96);
  root.innerHTML='<div class="pl-done apf-done ex-result">'
    +'<div class="pl-done-hd">'+ring+'<div><h1>'+esc(pt('examResultTitle'))+'</h1>'
      +'<p>'+esc(res.name)+' ('+esc(res.org)+'), '+esc(equipmentName(res.equip,langKey()))+'</p>'
      +'<p class="ex-score">'+res.correct+'/'+res.total+' ('+res.pct+'%)</p>'
      +'<p class="pl-done-st '+(res.passed?'ok':'bad')+'">'+esc(res.passed?pt('examPassMsg')+' '+pt('coursePassed'):pt('examFailMsg'))+'</p>'
      +'<p class="pl-sub">'+esc(pt('examDuration'))+': '+mins+esc(pt('examMinUnit'))+' '+secs+'s</p></div></div>'
    +(secRows?'<div class="pl-tbl-wrap" style="margin-top:16px"><table class="pl-tbl"><thead><tr><th>'+esc(pt('examSectionResult'))+'</th><th></th><th class="c">'+esc(pt('colScore'))+'</th></tr></thead><tbody>'+secRows+'</tbody></table></div>':'')
    +'<p class="pl-sub ex-note">'+esc(pt('examAnswersHidden'))+' '+esc(pt('examThanks'))+'</p>'
    +'<div class="pl-done-ft">'+(res.passed?'<a class="e-btn pri" href="prelearn.html">'+esc(pt('goCourseBtn'))+'</a>'
      :(function(){var cs=exCourse(res.equip),left=cs?cs.todayLeft:null;
        return (left===0?'<p class="ex-left" style="flex-basis:100%">'+esc(fmtEx(pt('dailyLimitMsg'),EX.info.dailyLimit))+'</p>':'')
          +'<a class="e-btn" href="prelearn.html?eq='+encodeURIComponent(res.equip)+'">'+esc(pt('backPrelearn'))+'</a>'
          +(left===0?'':'<button class="e-btn pri" onclick="examBackToStart()">'+esc(pt('examRetake'))+(left!=null?' ('+esc(fmtEx(pt('todayLeft'),left))+')':'')+'</button>');})())+'</div>'
  +'</div>';
}

/* 설비별 응시 가능 여부·출제 문항 수·제한 시간을 서버에서 받아 시작 화면을 연다 */
function loadExamInfo(){
  var params=new URLSearchParams(location.search);
  var eq=params.get('eq');
  eduApi('/api/exam/info')
    .then(function(data){
      EX.info=data;
      if(eq&&equipmentById(eq))EX.equip=eq;
      if(EX.equip)renderGate();
      else location.replace('prelearn.html'); // 필기평가는 과정 안의 단계라 설비 없이 오면 내 과정에서 고른다
    })
    .catch(function(){
      document.getElementById('exRoot').innerHTML='<div class="apf-warn">'+esc(pt('loadFail'))+'</div>';
    });
}

document.addEventListener('DOMContentLoaded',function(){
  document.documentElement.setAttribute('data-theme','light');
  document.title=pt('examTitle')+' · BU2';
  document.getElementById('exRoot').innerHTML='<div class="pl-loading"><img src="Images/spinner.svg" width="40" height="40" alt=""></div>';
  EDU.onReady(loadExamInfo); // 응시자 이름·소속은 로그인한 계정 값
});
