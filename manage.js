/* ═══════════════════════════════════════════
   가입 승인 (manage.html) — 관리자 전용(서버가 관리자 목록으로 다시 확인한다)
   외부 교육생 가입을 승인하면서 열람 기간(시작일~종료일)을 정한다. 기간이 끝나면 자동으로 막힌다.
   참고한 패턴: GitHub 조직 초대 승인 목록, Slack 가입 요청 승인(대기 건수 배지 + 한 줄 처리)
═══════════════════════════════════════════ */
var AM={tab:({'#inquiries':'inquiries','#learning':'learning','#questions':'questions'})[location.hash]||'pending',items:[],pending:0,audit:null,inq:null,inqOpen:0};
var AM_CAT={signup:'가입·승인',schedule:'교육 일정',exam:'평가·이수증',material:'자료 오류',etc:'기타'};
var AM_ST={pending:['승인 대기','warn'],approved:['승인됨','ok'],rejected:['거절','bad'],disabled:['사용 중지','']};
function amDate(s){return s?String(s).slice(0,10):'';}
function amToday(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);}
function amPlus(days){var d=new Date();d.setDate(d.getDate()+days);return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);}

function amStateBadge(u){
  var st=AM_ST[u.status]||[u.status,''];
  var extra='';
  if(u.status==='approved'){
    if(u.state==='expired')extra=' <span class="e-badge bad">기간 끝남</span>';
    else if(u.state==='not_started')extra=' <span class="e-badge">시작 전</span>';
  }
  return '<span class="e-badge '+st[1]+'">'+st[0]+'</span>'+extra;
}
function amRow(u){
  var acts='';
  if(u.status==='pending')acts='<button class="e-btn sm pri" onclick="amApprove('+u.id+')">승인</button><button class="e-btn sm danger" onclick="amAct('+u.id+',\'reject\',\'거절\')">거절</button>';
  else if(u.status==='approved')acts='<button class="e-btn sm" onclick="amApprove('+u.id+')">기간 변경</button><button class="e-btn sm" onclick="amReset('+u.id+')">임시 비밀번호</button><button class="e-btn sm danger" onclick="amAct('+u.id+',\'disable\',\'사용 중지\')">사용 중지</button>';
  else acts='<button class="e-btn sm" onclick="amApprove('+u.id+')">다시 승인</button>';
  return '<tr><td class="who"><b>'+eesc(u.name)+'</b><span>'+eesc(u.email)+'</span></td>'
    +'<td>'+eesc(u.org)+'</td>'
    +'<td>'+amStateBadge(u)+'</td>'
    +'<td>'+(u.access_until?eesc(amDate(u.access_from))+' ~ '+eesc(amDate(u.access_until)):'<span style="color:var(--e-tx3)">-</span>')+'</td>'
    +'<td style="color:var(--e-tx3);font-size:13px">'+eesc(amDate(amKst(u.created_at)))+'</td>'
    +'<td style="color:var(--e-tx3);font-size:13px">'+eesc(amDate(amKst(u.last_login_at)))+'</td>'
    +'<td><div class="a-acts">'+acts+'</div></td></tr>';
}
function amRender(){
  var root=document.getElementById('amRoot');
  var ext=AM.items.filter(function(u){return u.kind==='external';});
  var groups={pending:[],approved:[],closed:[],staff:AM.items.filter(function(u){return u.kind==='internal';})};
  ext.forEach(function(u){if(u.status==='pending')groups.pending.push(u);else if(u.status==='approved')groups.approved.push(u);else groups.closed.push(u);});
  var names={pending:'승인 대기',approved:'승인됨',closed:'거절·중지',staff:'직원',inquiries:'문의',learning:'학습 현황',questions:'문제 관리',audit:'처리 기록'};
  var tabs=['pending','approved','closed','staff','inquiries','learning','questions','audit'].map(function(t){
    var c=(t==='audit'||t==='learning'||t==='questions')?'':'<span class="cnt">'+(t==='inquiries'?AM.inqOpen:groups[t].length)+'</span>';
    return '<button class="e-tab'+(AM.tab===t?' on':'')+'" onclick="amTab(\''+t+'\')">'+names[t]+c+'</button>';
  }).join('');
  var body;
  if(AM.tab==='learning'){body=laLearningHtml();}
  else if(AM.tab==='questions'){body=laQuestionsHtml();}
  else if(AM.tab==='inquiries'){
    body=AM.inq?(AM.inq.length?'<div class="a-inq">'+AM.inq.map(amInqRow).join('')+'</div>':'<div class="m-empty">받은 문의가 없습니다.</div>')
      :'<div class="e-spin"><img src="Images/spinner.svg" alt="불러오는 중"></div>';
  }else if(AM.tab==='audit'){
    var rows=(AM.audit||[]).map(function(a){return '<tr><td style="white-space:nowrap;font-size:13px">'+eesc(amKst(a.at))+'</td><td>'+eesc(a.actor)+'</td><td>'+eesc(a.action)+'</td><td>'+eesc(a.target)+'</td><td>'+eesc(a.detail)+'</td><td style="font-size:12px;color:var(--e-tx3)">'+eesc(a.ip||'')+'</td></tr>';}).join('');
    body=AM.audit?'<table class="a-table"><thead><tr><th>시각</th><th>처리자</th><th>작업</th><th>대상</th><th>내용</th><th>IP</th></tr></thead><tbody>'+(rows||'<tr><td colspan="6" class="m-empty">기록이 없습니다.</td></tr>')+'</tbody></table>'
      :'<div class="e-spin"><img src="Images/spinner.svg" alt="불러오는 중"></div>';
  }else if(AM.tab==='staff'){
    var me=((window.EDU&&EDU.user)||{}).email||'';
    body='<div class="a-staff-hd"><p>인텍플러스 직원은 회사 계정으로 로그인하면 자동으로 들어옵니다. 승인할 필요가 없습니다. 관리자는 다른 직원을 관리자로 지정하거나 해제할 수 있습니다.</p>'
      +'<button class="e-btn sm pri" onclick="amAdminAdd()">관리자 지정</button></div>'
      +'<table class="a-table"><thead><tr><th>이름</th><th>이메일</th><th>처음 로그인</th><th>마지막 로그인</th><th></th></tr></thead><tbody>'
      +groups.staff.map(function(u){
        var badge=u.base_admin?' <span class="e-badge pri">고정 관리자</span>':(u.admin?' <span class="e-badge pri">관리자</span>':'');
        var act=u.base_admin?'':(u.admin?(u.email===me?'':'<button class="e-btn sm" onclick="amAdminSet('+u.id+',false)">관리자 해제</button>'):'<button class="e-btn sm" onclick="amAdminSet('+u.id+',true)">관리자로 지정</button>');
        return '<tr><td><b>'+eesc(u.name)+'</b>'+badge+'</td><td>'+eesc(u.email)+'</td>'
          +'<td style="font-size:13px">'+(u.last_login_at?eesc(amDate(amKst(u.created_at))):'<span style="color:var(--e-tx3)">아직 로그인 안 함</span>')+'</td>'
          +'<td style="font-size:13px">'+eesc(amDate(amKst(u.last_login_at)))+'</td><td><div class="a-acts">'+act+'</div></td></tr>';}).join('')
      +'</tbody></table>';
  }else{
    var list=groups[AM.tab];
    body=list.length?'<table class="a-table"><thead><tr><th>교육생</th><th>소속</th><th>상태</th><th>열람 기간</th><th>가입일</th><th>마지막 로그인</th><th></th></tr></thead><tbody>'+list.map(amRow).join('')+'</tbody></table>'
      :'<div class="m-empty">'+(AM.tab==='pending'?'승인을 기다리는 가입 신청이 없습니다.':'해당하는 교육생이 없습니다.')+'</div>';
  }
  root.innerHTML='<div class="e-wrap m-head"><h1>교육 관리</h1><p>외부 교육생 가입 승인과 열람 기간, 문의, 사전학습·필기평가 결과, 퀴즈와 평가 문제를 여기서 관리합니다.</p></div>'
    +'<div class="m-bar"><div class="e-wrap m-bar-in"><div class="e-tabs">'+tabs+'</div><button class="e-btn sm" style="margin-left:auto" onclick="if(laQaGuard())amLoad()">새로고침</button></div></div>'
    +'<div class="e-wrap m-body">'+body+'</div>';
}
/* 문의: 받은편지함처럼 한 건씩 카드. 답장은 담당자 Outlook(메일 앱)으로 연다 */
function amKst(s){if(!s)return '';var d=new Date(String(s).replace(' ','T')+'Z');if(isNaN(d))return s;d=new Date(d.getTime()+9*3600e3);return d.toISOString().slice(0,16).replace('T',' ');}
function amInqRow(q){
  var subj='[BU2 교육센터] 문의 답변: '+(AM_CAT[q.category]||q.category);
  var body='\n\n----- 받은 문의 ('+amKst(q.created_at)+' KST) -----\n'+q.message;
  var mail='mailto:'+encodeURIComponent(q.email)+'?subject='+encodeURIComponent(subj)+'&body='+encodeURIComponent(body);
  var done=q.status==='done';
  return '<article class="a-q'+(done?' done':'')+'"><div class="a-q-hd"><div><span class="e-badge '+(done?'ok':'warn')+'">'+(done?'답변 완료':'답변 대기')+'</span> '
      +'<span class="e-badge">'+eesc(AM_CAT[q.category]||q.category)+'</span>'+(q.equip?' <span class="e-badge">iSIS-'+eesc(q.equip.toUpperCase())+'</span>':'')+'</div>'
      +'<time>'+eesc(amKst(q.created_at))+' KST</time></div>'
    +(q.title&&q.user_id?'<div class="a-q-tt">'+(q.secret?'[비밀글] ':'')+eesc(q.title)+'</div>':'')
    +'<div class="a-q-who"><b>'+eesc(q.name)+'</b> <span>'+eesc(q.email)+(q.org?' · '+eesc(q.org):'')+(q.lang?' · '+eesc(q.lang):'')+'</span></div>'
    +'<p class="a-q-msg">'+eesc(q.message)+'</p>'
    +'<div class="a-acts" style="justify-content:flex-start">'+(q.user_id?'<a class="e-btn sm pri" href="help.html#board/'+q.id+'">게시판에서 '+(q.answer?'답변 보기':'답변하기')+'</a>':'<a class="e-btn sm pri" href="'+mail+'">메일로 답장</a>')
      +(done?'<button class="e-btn sm" onclick="amInqSet('+q.id+',\'open\')">다시 열기</button>':'<button class="e-btn sm" onclick="amInqSet('+q.id+',\'done\')">답변 완료로 표시</button>')
      +(done&&q.done_by?'<span class="a-q-by">'+eesc(q.done_by)+' · '+eesc(amKst(q.done_at))+'</span>':'')+'</div></article>';
}
function amInqLoad(){return eduApi('/api/admin/inquiries').then(function(d){AM.inq=d.items;AM.inqOpen=d.open;amRender();});}
function amInqSet(id,st){eduApi('/api/admin/inquiries/'+id+'/status',{status:st}).then(amInqLoad);}
function amTab(t){if(AM.tab==='questions'&&t!=='questions'&&!laQaGuard())return;AM.tab=t;history.replaceState(null,'',(t==='inquiries'||t==='learning'||t==='questions')?'#'+t:location.pathname);if(t==='audit'&&!AM.audit)eduApi('/api/admin/audit').then(function(d){AM.audit=d.items;amRender();});amRender();}
function amLoad(){
  AM.audit=null;
  amInqLoad().catch(function(){});
  LA.data=null;LA.qa.pool=[];LA.qa.dirty=false;laLoad();
  eduApi('/api/admin/users').then(function(d){AM.items=d.items;AM.pending=d.pending;amRender();if(AM.tab==='audit')amTab('audit');},function(e){
    document.getElementById('amRoot').innerHTML='<div class="e-wrap m-body"><div class="e-msg err">'+(e.code==='admin_only'?'관리자로 지정된 계정만 쓸 수 있는 화면입니다.':'목록을 불러오지 못했습니다. 잠시 뒤 다시 시도해 주세요.')+'</div></div>';
  });
}
/* 관리자 지정·해제: GitHub 조직 「Change role」처럼 확인 창 한 번 거쳐 바로 반영 */
var AM_ADM_ERR={staff_email_only:'인텍플러스 회사 메일(@intekplus.com)만 지정할 수 있습니다.',email_conflict:'같은 메일로 가입한 외부 교육생 계정이 있어 지정할 수 없습니다.',base_admin:'고정 관리자는 해제할 수 없습니다.',self:'자기 자신은 해제할 수 없습니다. 다른 관리자에게 부탁해 주세요.',no_user:'해당 직원을 찾지 못했습니다.'};
function amAdminAdd(){
  eduModal(eduHead()+'<div class="e-modal-bd"><h2>관리자 지정</h2><p class="sub">지정한 직원은 바로 교육 관리 화면을 쓸 수 있습니다. 아직 로그인한 적 없는 직원도 회사 메일로 미리 지정할 수 있습니다.</p>'
    +'<div id="eduMsgBox"></div><div class="e-field"><label for="am_adm">회사 메일</label><input class="e-in" id="am_adm" type="email" maxlength="120" placeholder="예: hong@intekplus.com" autocomplete="off"></div>'
    +'<div style="display:flex;gap:8px;justify-content:flex-end"><button class="e-btn" onclick="eduCloseModal()">취소</button><button class="e-btn pri" id="am_adm_go" onclick="amAdminDo(eduV(\'am_adm\'),true,this)">지정</button></div></div>');
  var i=document.getElementById('am_adm');i.focus();i.addEventListener('keydown',function(e){if(e.key==='Enter')document.getElementById('am_adm_go').click();});
}
function amAdminSet(id,on){
  var u=amFind(id),label=on?'관리자로 지정':'관리자 해제';
  eduModal(eduHead()+'<div class="e-modal-bd"><h2>'+label+'</h2><p class="sub"><b>'+eesc(u.name)+'</b> ('+eesc(u.email)+')'
    +(on?'은(는) 바로 교육 관리 화면을 쓸 수 있게 됩니다.':'은(는) 바로 교육 관리 화면을 쓸 수 없게 됩니다. 학습 화면은 그대로 씁니다.')+'</p>'
    +'<div id="eduMsgBox"></div><div style="display:flex;gap:8px;justify-content:flex-end"><button class="e-btn" onclick="eduCloseModal()">취소</button>'
    +'<button class="e-btn '+(on?'pri':'danger')+'" onclick="amAdminDo(\''+eesc(u.email)+'\','+on+',this)">'+label+'</button></div></div>');
}
function amAdminDo(email,on,btn){
  email=String(email||'').trim();
  if(!email){eduShowMsg('err','회사 메일을 적어 주세요.');return;}
  btn.disabled=true;
  eduApi('/api/admin/staff/admin',{email:email,admin:on}).then(function(){eduCloseModal();amLoad();},
    function(e){btn.disabled=false;eduShowMsg('err',AM_ADM_ERR[e.code]||'처리하지 못했습니다. 잠시 뒤 다시 시도해 주세요.');});
}
function amFind(id){return AM.items.filter(function(u){return u.id===id;})[0];}

function amApprove(id){
  var u=amFind(id);
  var from=u.access_from||amToday(),until=u.access_until||amPlus(90);
  eduModal(eduHead()+'<div class="e-modal-bd"><h2>열람 기간 정하기</h2><p class="sub"><b>'+eesc(u.name)+'</b> ('+eesc(u.org)+', '+eesc(u.email)+')</p>'
    +'<div id="eduMsgBox"></div>'
    +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px"><div class="e-field"><label for="am_from">시작일</label><input class="e-in" type="date" id="am_from" value="'+from+'"></div>'
    +'<div class="e-field"><label for="am_until">종료일 (이날까지 열람)</label><input class="e-in" type="date" id="am_until" value="'+until+'"></div></div>'
    +'<div style="display:flex;gap:6px;flex-wrap:wrap;margin:-4px 0 16px">'
      +[14,30,60,90].map(function(d){return '<button class="e-btn sm" onclick="document.getElementById(\'am_from\').value=\''+amToday()+'\';document.getElementById(\'am_until\').value=\''+amPlus(d)+'\'">오늘부터 '+d+'일</button>';}).join('')+'</div>'
    +'<div class="e-field"><label for="am_note">메모 (선택)</label><input class="e-in" id="am_note" maxlength="200" placeholder="예: 1월 NBGA L1 방문 교육" value="'+eesc(u.note||'')+'"></div>'
    +'<button class="e-btn pri lg block" onclick="amDoApprove('+id+',this)">승인</button></div>');
}
function amDoApprove(id,btn){
  var f=eduV('am_from'),t=eduV('am_until');
  if(!f||!t||t<f){eduShowMsg('err','종료일이 시작일보다 앞설 수 없습니다.');return;}
  btn.disabled=true;
  eduApi('/api/admin/users/'+id+'/approve',{access_from:f,access_until:t,note:eduV('am_note')}).then(function(){eduCloseModal();amLoad();},
    function(){btn.disabled=false;eduShowMsg('err','처리하지 못했습니다. 잠시 뒤 다시 시도해 주세요.');});
}
function amAct(id,act,label){
  var u=amFind(id);
  eduModal(eduHead()+'<div class="e-modal-bd"><h2>'+eesc(label)+'</h2><p class="sub"><b>'+eesc(u.name)+'</b> ('+eesc(u.email)+') 을(를) '+eesc(label)+' 처리합니다. 로그인해 있으면 바로 로그아웃됩니다.</p>'
    +'<div id="eduMsgBox"></div><div style="display:flex;gap:8px;justify-content:flex-end"><button class="e-btn" onclick="eduCloseModal()">취소</button>'
    +'<button class="e-btn pri" onclick="amDoAct('+id+',\''+act+'\',this)">'+eesc(label)+'</button></div></div>');
}
function amDoAct(id,act,btn){
  btn.disabled=true;
  eduApi('/api/admin/users/'+id+'/'+act,{}).then(function(){eduCloseModal();amLoad();},function(){btn.disabled=false;eduShowMsg('err','처리하지 못했습니다.');});
}
function amReset(id){
  var u=amFind(id);
  eduModal(eduHead()+'<div class="e-modal-bd"><h2>임시 비밀번호 발급</h2><p class="sub"><b>'+eesc(u.name)+'</b> ('+eesc(u.email)+')의 비밀번호를 임시 비밀번호로 바꿉니다. 교육생은 다음 로그인 때 새 비밀번호를 정해야 합니다.</p>'
    +'<div id="eduMsgBox"></div><div style="display:flex;gap:8px;justify-content:flex-end"><button class="e-btn" onclick="eduCloseModal()">취소</button>'
    +'<button class="e-btn pri" onclick="amDoReset('+id+',this)">발급</button></div></div>');
}
function amDoReset(id,btn){
  btn.disabled=true;
  eduApi('/api/admin/users/'+id+'/reset-password',{}).then(function(d){
    var m=document.querySelector('#eduModal .e-modal-bd');
    m.innerHTML='<h2>임시 비밀번호</h2><p class="sub">이 창을 닫으면 다시 볼 수 없습니다. 교육생에게 메일이나 메신저가 아닌 방법(전화·대면)으로 전해 주세요.</p>'
      +'<div class="a-temp" id="amTemp">'+eesc(d.temp_password)+'</div>'
      +'<div style="display:flex;gap:8px;justify-content:flex-end"><button class="e-btn" onclick="navigator.clipboard&&navigator.clipboard.writeText(document.getElementById(\'amTemp\').textContent);this.textContent=\'복사됨\'">복사</button><button class="e-btn pri" onclick="eduCloseModal()">닫기</button></div>';
  },function(){btn.disabled=false;eduShowMsg('err','발급하지 못했습니다.');});
}

window.EDU_LANG_IN_HEADER=false;
document.addEventListener('DOMContentLoaded',function(){
  document.getElementById('amRoot').innerHTML='<div class="e-spin"><img src="Images/spinner.svg" alt="불러오는 중"></div>';
  EDU.require(function(u){
    if(!u.admin){document.getElementById('amRoot').innerHTML='<div class="e-wrap m-body"><div class="e-msg err">관리자로 지정된 계정만 쓸 수 있는 화면입니다.</div></div>';return;}
    amLoad();
  });
});
