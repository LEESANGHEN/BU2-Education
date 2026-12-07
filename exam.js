/* ═══════════════════════════════════════════
   📝 L1 필기평가 (온사이트, 별도 공개 페이지)
   — 사전 선행학습(prelearn.html)과 같은 Google Sheet 백엔드를 쓰지만 문제은행은 별도다.
     문항·정답은 서버가 보관하고(정답은 이 페이지로 내려오지 않는다), 응시할 때마다 서버가 문제은행에서
     무작위로 출제하며, 채점·합격 판정과 제한 시간 확인도 서버가 한다.
═══════════════════════════════════════════ */
var PRELEARN_SHEETS_URL='https://script.google.com/macros/s/AKfycbytVgXC5ZG8NvkYhHYdvPEk4tQKmSCy6pND7l11as057tMIS5LC0WXuNFJNI4o-ij2l/exec';

/* 섹션 코드 → 섹션 제목(결과 화면의 영역별 표시용) */
var EXAM_COURSE_DATA={
  smtv:{chapters:(typeof PRELEARN_CHAPTERS_SMTV!=='undefined')?PRELEARN_CHAPTERS_SMTV:null},
  nbga:{chapters:(typeof PRELEARN_CHAPTERS_NBGA!=='undefined')?PRELEARN_CHAPTERS_NBGA:null}
};

var EX={equip:null,mode:'loading',info:null,session:null,picks:{},timer:null,lastResult:null,submitting:false};

function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function tx(obj){if(!obj)return '';var k=langKey();return obj[k]||obj.en||'';}

function initTheme(){
  var saved='dark';
  try{saved=localStorage.getItem('edu_theme')||'light';}catch(e){}
  document.documentElement.setAttribute('data-theme',saved);
  var btn=document.getElementById('themeToggle');
  if(btn)btn.textContent=saved==='dark'?'🌙':'☀️';
}
function toggleTheme(){
  var cur=document.documentElement.getAttribute('data-theme')||'dark';
  var next=cur==='dark'?'light':'dark';
  document.documentElement.setAttribute('data-theme',next);
  try{localStorage.setItem('edu_theme',next);}catch(e){}
  var btn=document.getElementById('themeToggle');
  if(btn)btn.textContent=next==='dark'?'🌙':'☀️';
}
function renderLangSelect(){
  var sel=document.getElementById('langSelect');
  if(!sel)return;
  sel.innerHTML=LANGS.map(function(l){return '<option value="'+l.id+'"'+(l.id===getLang()?' selected':'')+'>'+l.label+'</option>';}).join('');
}
function changeLang(v){setLang(v);renderCurrentMode();}
function renderCurrentMode(){
  document.getElementById('pageTitle').textContent=pt('examPageTitle');
  var lbl=document.getElementById('langLabelText');
  if(lbl)lbl.textContent=pt('langLabel');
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

function examEquipAvailable(id){return !!(EX.info&&EX.info.equipment&&EX.info.equipment[id]);}
function examSize(id){return (EX.info&&EX.info.equipment&&EX.info.equipment[id])?EX.info.equipment[id].size:0;}
function examLimitMin(){return Math.round(((EX.info&&EX.info.timeLimitSec)||1800)/60);}

/* ── 설비 선택 (링크에 ?eq= 가 없을 때만 표시) ── */
function renderPick(){
  EX.mode='pick';
  var root=document.getElementById('exRoot');
  var list=EQUIPMENT_LIST.filter(function(e){return examEquipAvailable(e.id);});
  if(!list.length){root.innerHTML='<div class="apf-card pl-gate"><div class="apf-warn">'+esc(pt('examNotReady'))+'</div></div>';return;}
  root.innerHTML='<div class="apf-card pl-gate">'
    +'<h1>📝 '+esc(pt('examPickTitle'))+'</h1>'
    +'<div class="pl-equip-grid">'
    +list.map(function(e){
      return '<div class="pl-equip-card" onclick="pickExamEquip(\''+esc(e.id)+'\')"><div class="pl-equip-name">'+esc(e.name)+'</div></div>';
    }).join('')
    +'</div>'
  +'</div>';
}
function pickExamEquip(id){EX.equip=id;EX.mode='gate';renderGate();}

/* ── 응시자 정보 입력 ── */
function renderGate(){
  EX.mode='gate';
  var root=document.getElementById('exRoot');
  if(!examEquipAvailable(EX.equip)){root.innerHTML='<div class="apf-card pl-gate"><div class="apf-warn">'+esc(pt('examNotReady'))+'</div></div>';return;}
  var intro=pt('examGateIntro').split('{n}').join(examSize(EX.equip)).split('{m}').join(examLimitMin());
  root.innerHTML='<div class="apf-card pl-gate">'
    +'<h1>📝 '+esc(equipmentName(EX.equip))+' '+esc(pt('examGateTitle'))+'</h1>'
    +'<p style="font-size:12px;color:var(--tx-second);line-height:1.7;margin:14px 0">'+esc(intro)+'</p>'
    +'<div class="apf-row2">'
      +'<div class="apf-field"><label>'+esc(pt('name'))+'</label><input type="text" id="ex_name" value="'+esc(EX.name||'')+'"></div>'
      +'<div class="apf-field"><label>'+esc(pt('orgType'))+'</label><input type="text" id="ex_orgtype" value="'+esc(EX.orgType||'')+'" list="exOrgTypeDatalist"><datalist id="exOrgTypeDatalist">'+ORG_TYPES.map(function(o){return '<option value="'+esc(tOrgType(o.id))+'">';}).join('')+'</datalist></div>'
    +'</div>'
    +'<div class="apf-row2">'
      +'<div class="apf-field"><label>'+esc(pt('org'))+'</label><input type="text" id="ex_org" value="'+esc(EX.org||'')+'"></div>'
      +'<div class="apf-field"><label>'+esc(pt('contact'))+'</label><input type="text" id="ex_contact" value="'+esc(EX.contact||'')+'"></div>'
    +'</div>'
    +'<button class="apf-submit" id="ex_start_btn" onclick="startExam()">'+esc(pt('examStartBtn'))+'</button>'
  +'</div>';
}

/* 응시 시작 — 서버가 문제를 무작위로 뽑아 보내준다(정답은 포함되지 않음) */
function startExam(){
  var name=document.getElementById('ex_name').value.trim();
  var org=document.getElementById('ex_org').value.trim();
  if(!name||!org){alert(pt('needNameOrg'));return;}
  EX.name=name;EX.org=org;
  EX.orgType=document.getElementById('ex_orgtype').value.trim();
  EX.contact=document.getElementById('ex_contact').value.trim();
  var btn=document.getElementById('ex_start_btn');
  if(btn){btn.disabled=true;btn.textContent=pt('examSubmitting');}
  var params=new URLSearchParams(location.search);
  fetch(PRELEARN_SHEETS_URL,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify({
    action:'startExam',
    examStart:{equipment:EX.equip,traineeName:name,traineeOrg:org,traineeOrgType:EX.orgType,traineeContact:EX.contact,traineeId:params.get('tid')||''}
  })})
    .then(function(r){return r.text();})
    .then(function(text){
      var data;
      try{data=JSON.parse(text);}catch(e){throw new Error('invalid-response');}
      if(data.error){
        if(data.error==='no_questions'){renderMessage('examNotReady');return;}
        throw new Error(data.error);
      }
      if(typeof plViPatch==='function')plViPatch(data.questions);
      EX.session={examId:data.examId,questions:data.questions||[],deadline:Date.now()+(data.timeLimitSec||1800)*1000,startedAtLocal:Date.now()};
      EX.picks={};
      EX.mode='exam';
      renderExam();
      startExamTimer();
      window.onbeforeunload=function(){return '';}; // 응시 중 실수로 페이지를 떠나는 것을 막는다
    })
    .catch(function(){
      if(btn){btn.disabled=false;btn.textContent=pt('examStartBtn');}
      alert(pt('examStartFail'));
    });
}

/* ── 시험 화면 ── */
function renderExam(){
  var root=document.getElementById('exRoot');
  var qs=EX.session.questions;
  var rows=qs.map(function(item,qi){
    var secTitle=examSectionTitle(EX.equip,item.sec);
    return '<div class="pl-qrow">'
      +'<div style="font-size:11px;color:var(--tx-second);margin-bottom:2px">'+esc(item.sec)+' '+esc(tx(secTitle))+'</div>'
      +'<div class="pl-qtext">'+(qi+1)+'. '+esc(tx(item.q))+'</div>'
      +item.choices.map(function(c,idx){
        return '<label class="pl-choice"><input type="radio" name="eq'+qi+'" value="'+idx+'" onchange="examPick('+qi+','+idx+')"'+(EX.picks[qi]===idx?' checked':'')+'> '+esc(tx(c))+'</label>';
      }).join('')
    +'</div>';
  }).join('');
  root.innerHTML='<div class="pl-layout">'
    +'<div class="pl-main" style="max-width:820px;margin:0 auto">'
      +'<div class="pl-crumb" style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><span>'+esc(equipmentName(EX.equip))+' — '+esc(pt('examTitle'))+' ('+qs.length+esc(pt('examQuestionsUnit'))+')</span>'
        +'<span style="font-weight:700">⏱ '+esc(pt('examTimeLeft'))+' <span id="ex_timer">--:--</span></span></div>'
      +'<div class="apf-card">'
      +rows
      +'<div class="mfoot"><button class="btn pri" id="ex_submit_btn" onclick="submitExam(false)">'+esc(pt('examSubmitBtn'))+'</button></div>'
      +'</div>'
    +'</div>'
  +'</div>';
  updateExamTimer();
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
function examPick(qi,idx){EX.picks[qi]=idx;}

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
    el.style.color=left<=300?'#e07070':'';
  }
  if(left<=0&&!EX.submitting){
    alert(pt('examTimeUp'));
    submitExam(true);
  }
}

function submitExam(auto){
  if(EX.submitting)return;
  var qs=EX.session.questions;
  if(!auto){
    if(Object.keys(EX.picks).length<qs.length){alert(pt('quizAnswerAll'));return;}
    if(!confirm(pt('examSubmitConfirm')))return;
  }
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
  fetch(PRELEARN_SHEETS_URL,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify({
    action:'submitExam',examId:EX.session.examId,answers:answers
  })})
    .then(function(r){return r.text();})
    .then(function(text){
      var data;
      try{data=JSON.parse(text);}catch(e){throw new Error('invalid-response');}
      if(data.error){
        var err=new Error(data.error);err.fatal=true;throw err;
      }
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
        renderMessage(err.message==='expired'?'examExpired':'examSessionLost');
        return;
      }
      // 네트워크 오류 — 응시 화면에서 다시 제출할 수 있게 둔다(타이머는 멈춘 상태)
      EX.mode='result';EX.saveFailed=true;EX.lastResult=null;
      renderSendFailed();
    });
}
function renderSendFailed(){
  var root=document.getElementById('exRoot');
  root.innerHTML='<div class="apf-card apf-done"><div class="apf-warn">'+esc(pt('examSaveFail'))+'</div>'
    +'<button class="apf-submit" style="margin-top:12px" onclick="EX.submitting=true;sendExam()">'+esc(pt('examRetryBtn'))+'</button></div>';
}

/* ── 결과 화면 — 점수·합격 여부·영역별 결과만 보여주고 정답은 공개하지 않는다 ── */
function renderResult(res){
  var root=document.getElementById('exRoot');
  if(!res){if(EX.saveFailed){renderSendFailed();return;}examBackToStart();return;}
  var secRows=(res.sections||[]).map(function(s){
    var t=examSectionTitle(res.equip,s.code);
    return '<tr><td>'+esc(s.code)+' '+esc(tx(t))+'</td><td style="text-align:right">'+s.correct+'/'+s.total+'</td></tr>';
  }).join('');
  var mins=Math.floor((res.durationSec||0)/60),secs=(res.durationSec||0)%60;
  root.innerHTML='<div class="apf-card apf-done">'
    +'<h1>'+(res.passed?'🎉 ':'')+esc(pt('examResultTitle'))+'</h1>'
    +'<p>'+esc(res.name)+' ('+esc(res.org)+') — '+esc(equipmentName(res.equip))+'</p>'
    +'<div style="margin-top:14px;font-weight:700;font-size:20px;color:'+(res.passed?'#4ade9a':'#e07070')+'">'+res.correct+'/'+res.total+' ('+res.pct+'%)</div>'
    +'<div style="margin-top:8px;color:'+(res.passed?'#4ade9a':'#e07070')+'">'+esc(res.passed?pt('examPassMsg'):pt('examFailMsg'))+'</div>'
    +'<div style="margin-top:6px;font-size:12px;color:var(--tx-second)">'+esc(pt('examDuration'))+': '+mins+esc(pt('examMinUnit'))+' '+secs+'s</div>'
    +(secRows?('<div style="margin-top:16px;text-align:left;max-width:420px;margin-left:auto;margin-right:auto"><div style="font-size:12px;font-weight:700;margin-bottom:4px">'+esc(pt('examSectionResult'))+'</div><table class="dtbl sm" style="width:100%"><tbody>'+secRows+'</tbody></table></div>'):'')
    +'<p style="margin-top:14px;font-size:11.5px;color:var(--tx-second)">'+esc(pt('examAnswersHidden'))+'</p>'
    +(res.passed?'':'<button class="apf-submit" style="margin-top:12px" onclick="examBackToStart()">'+esc(pt('examRetake'))+'</button>')
    +'<p style="margin-top:20px;font-size:12px;color:var(--tx-second)">'+esc(pt('examThanks'))+'</p>'
  +'</div>';
}

/* 설비별 응시 가능 여부·출제 문항 수·제한 시간을 서버에서 받아 시작 화면을 연다 */
function loadExamInfo(){
  var params=new URLSearchParams(location.search);
  var eq=params.get('eq');
  fetch(PRELEARN_SHEETS_URL+'?action=examInfo')
    .then(function(r){return r.json();})
    .then(function(data){
      if(data.error)throw new Error(data.error);
      EX.info=data;
      if(eq&&equipmentById(eq)){EX.equip=eq;renderGate();}
      else renderPick();
    })
    .catch(function(){
      document.getElementById('exRoot').innerHTML='<div class="apf-warn">'+esc(pt('loadFail'))+'</div>';
    });
}

document.addEventListener('DOMContentLoaded',function(){
  initTheme();
  renderLangSelect();
  document.getElementById('pageTitle').textContent=pt('examPageTitle');
  document.getElementById('langLabelText').textContent=pt('langLabel');
  if(!PRELEARN_SHEETS_URL){
    document.getElementById('exRoot').innerHTML='<div class="apf-warn">'+esc(pt('warnMsg'))+'</div>';
    return;
  }
  loadExamInfo();
});
