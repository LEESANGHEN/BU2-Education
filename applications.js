/* ═══════════════════════════════════════════
   📥 신청 접수함 (관리자 — 외부 신청서 검토 및 대상자 등록)
═══════════════════════════════════════════ */
var APPLY_LS_KEY='edu_apply_sheets_url';
/* 메인 데이터(app.js의 DEFAULT_SHEETS_URL)와 달리 이 기본값이 없으면, 처음 로그인하는
   사람마다 localStorage가 비어있어 "⚙ 신청서 Sheets 설정"을 직접 입력하기 전까지
   신청 관련 통계가 전부 0으로 보인다 — 메인 데이터와 동일하게 최초 접속 시 자동으로
   채워지도록 기본값을 심어둔다. */
var DEFAULT_APPLY_SHEETS_URL='https://script.google.com/macros/s/AKfycbz2IHQCJE1YzGTwtatQtwolUIrZ1FzmykqLCG8bhIFTTkNPlYbMiIkKdvQsegE1VInF/exec';
(function(){try{if(DEFAULT_APPLY_SHEETS_URL&&!localStorage.getItem(APPLY_LS_KEY))localStorage.setItem(APPLY_LS_KEY,DEFAULT_APPLY_SHEETS_URL);}catch(e){}})();
var APPS={list:[],filter:'all',deleted:[],seq:0,chain:Promise.resolve()};

/* a.equipment는 배열(다중 선택)이 정상이나, 이 기능 도입 전 제출된 신청서는 단일 문자열이었다.
   두 형태 모두 지원하기 위해 항상 배열로 정규화해서 사용한다. */
function appEquipList(a){
  if(Array.isArray(a.equipment))return a.equipment.length?a.equipment:['smtv'];
  return a.equipment?[a.equipment]:['smtv'];
}
function appEquipNames(a){return appEquipList(a).map(function(id){return equipmentName(id);}).join(', ');}

function getApplySheetsUrl(){try{return localStorage.getItem(APPLY_LS_KEY)||'';}catch(e){return '';}}
function setApplySheetsUrl(u){try{localStorage.setItem(APPLY_LS_KEY,u);}catch(e){}}

function openApplySheetsSettings(){
  var cur=getApplySheetsUrl();
  mw('<div class="mtit">⚙ 신청서 Sheets 설정</div>'
    +'<div style="font-size:12px;color:var(--tx-second);margin-bottom:12px">교육 신청서(apply.html) 전용 Apps Script 웹앱 URL입니다. 본 데이터 백엔드와는 별도의 Google Sheet여야 합니다. (INSTRUCTIONS.md 참고)</div>'
    +'<div class="fg"><label class="fl">URL</label>'
    +'<input type="text" id="apply_sheets_url" value="'+esc(cur)+'" style="font-size:11px" placeholder="https://script.google.com/macros/s/xxxx/exec"></div>'
    +'<div class="mfoot">'
    +'<button class="btn sm" onclick="cm()">취소</button>'
    +'<button class="btn sm pri" onclick="saveApplySheetsUrl()">저장</button>'
    +'</div>');
}
function saveApplySheetsUrl(){
  var u=document.getElementById('apply_sheets_url').value.trim();
  if(!u){alert('URL을 입력해주세요.');return;}
  setApplySheetsUrl(u);cm();
  loadApplications(function(){renderApplyTab();});
}

function loadApplications(callback){
  var url=getApplySheetsUrl();
  if(!url){if(callback)callback();return;}
  authedGet(url+'?action=load')
    .then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.json();})
    .then(function(data){
      if(data.error)throw new Error(data.error);
      APPS.list=data.applications||[];
      if(callback)callback();
    })
    .catch(function(err){
      console.warn('신청서 불러오기 실패:',err.message);
      if(callback)callback();
    });
}
/* 저장은 한 번에 하나씩 순서대로 보낸다. 서버는 id 기준으로 합쳐 저장하므로(관리자가 화면을 열어둔
   사이 새로 접수된 신청서가 사라지지 않음), 삭제는 deletedIds로 따로 알려주고 응답으로 받은 최신 목록을
   화면에 반영한다. 실패하면 조용히 넘어가지 않고 알린다. */
function saveApplications(){
  var url=getApplySheetsUrl();
  if(!url)return;
  var mySeq=++APPS.seq;
  APPS.chain=APPS.chain.then(function(){
    var sentDeleted=APPS.deleted.slice();
    return authedPost(url,{action:'save',applications:APPS.list,deletedIds:sentDeleted})
      .then(function(r){return r.text();})
      .then(function(text){
        var data;try{data=JSON.parse(text);}catch(e){throw new Error('invalid response');}
        if(data.error)throw new Error(data.error);
        APPS.deleted=APPS.deleted.filter(function(id){return sentDeleted.indexOf(id)<0;});
        // 그 사이 또 수정했다면(더 새로운 저장이 대기 중) 화면 목록은 덮지 않는다
        if(mySeq===APPS.seq&&Array.isArray(data.applications)){
          var before=APPS.list.length;
          APPS.list=data.applications;
          if(APPS.list.length!==before&&document.getElementById('apply_wrap'))renderApplyTab();
        }
      })
      .catch(function(err){
        console.warn('신청서 저장 실패:',err.message);
        alert('신청서 저장에 실패했습니다. 잠시 후 다시 시도해주세요. ('+err.message+')');
      });
  });
}

function renderApplyTab(){
  var wrap=document.getElementById('apply_wrap');
  if(!wrap)return;
  if(!getApplySheetsUrl()){
    wrap.innerHTML='<div class="empty">신청서 Sheets가 아직 연결되지 않았습니다.<br><br>상단 "⚙ 신청서 Sheets 설정"에서 Code-Applications.gs 배포 URL을 입력해주세요.</div>';
    return;
  }
  var list=APPS.list.filter(function(a){return APPS.filter==='all'||a.status===APPS.filter;})
    .sort(function(a,b){return (b.submittedAt||'')<(a.submittedAt||'')?-1:1;});

  var counts={pending:0,registered:0,rejected:0};
  APPS.list.forEach(function(a){if(counts[a.status]!==undefined)counts[a.status]++;});
  var cards='<div class="sum-card'+(APPS.filter==='all'?' active':'')+'" onclick="appSetFilter(\'all\')" style="cursor:pointer"><div class="sum-n">'+APPS.list.length+'</div><div class="sum-l">전체 신청</div></div>'
    +'<div class="sum-card'+(APPS.filter==='pending'?' active':'')+'" onclick="appSetFilter(\'pending\')" style="cursor:pointer"><div class="sum-n" style="color:#e0a838">'+counts.pending+'</div><div class="sum-l">대기중</div></div>'
    +'<div class="sum-card'+(APPS.filter==='registered'?' active':'')+'" onclick="appSetFilter(\'registered\')" style="cursor:pointer"><div class="sum-n" style="color:#4ade9a">'+counts.registered+'</div><div class="sum-l">등록완료</div></div>'
    +'<div class="sum-card'+(APPS.filter==='rejected'?' active':'')+'" onclick="appSetFilter(\'rejected\')" style="cursor:pointer"><div class="sum-n" style="color:#e07070">'+counts.rejected+'</div><div class="sum-l">반려</div></div>';

  if(!list.length){
    wrap.innerHTML='<div class="sum-row">'+cards+'</div><div class="empty">해당 조건의 신청서가 없습니다.</div>';
    return;
  }
  var rows=list.map(function(a){
    var ot=orgType(a.orgType||'branch');
    var stLbl=esc({pending:'대기중',registered:'등록완료',rejected:'반려'}[a.status]||a.status);
    return '<tr onclick="openApplicationDetail(\''+esc(a.id)+'\')">'
      +'<td>'+esc((a.submittedAt||'').slice(0,10))+'</td>'
      +'<td><b>'+esc(a.traineeName||'')+'</b></td>'
      +'<td><span class="grpbadge" style="background:'+ot.color+'">'+esc(ot.label)+'</span></td>'
      +'<td>'+esc(a.org||'')+'</td>'
      +'<td>'+esc(appEquipNames(a))+'</td>'
      +'<td>'+esc(lvLbl(a.desiredLevel))+'</td>'
      +'<td>'+esc(a.desiredStart||'')+' ~ '+esc(a.desiredEnd||'')+'</td>'
      +'<td>'+esc(a.applicantName||'')+'</td>'
      +'<td><span class="app-status '+esc(a.status)+'">'+stLbl+'</span></td>'
    +'</tr>';
  }).join('');

  wrap.innerHTML='<div class="sum-row">'+cards+'</div>'
    +'<div class="tbl-wrap"><table class="dtbl"><thead><tr>'
      +'<th>신청일</th><th>대상자</th><th>구분</th><th>소속</th><th>설비</th><th>희망Level</th><th>희망 방문기간</th><th>신청자</th><th>상태</th>'
    +'</tr></thead><tbody>'+rows+'</tbody></table></div>';
}
function appSetFilter(f){APPS.filter=f;renderApplyTab();}
function refreshApplications(){loadApplications(function(){renderApplyTab();});}

function _applyFormUrl(){
  return location.origin+location.pathname.replace(/index\.html$/,'').replace(/\/$/,'')+'/apply.html';
}
function openApplyLinkInfo(){
  var url=_applyFormUrl();
  mw('<div class="mtit">🔗 교육 신청서 링크</div>'
    +'<div style="font-size:12px;color:var(--tx-second);margin-bottom:12px">해외지사 · Agent · 고객사 담당자에게 아래 주소를 공유하면 직접 신청서를 작성해 제출할 수 있습니다. (관리자 로그인 불필요, 조회 권한 없음 — 제출만 가능)</div>'
    +'<div class="fg"><input type="text" value="'+esc(url)+'" readonly onclick="this.select()" style="font-size:11px"></div>'
    +'<div class="mfoot"><button class="btn sm" onclick="cm()">닫기</button></div>');
}
function previewApplyForm(){
  window.open(_applyFormUrl(),'_blank','noopener');
}

function openApplicationDetail(id){
  var a=APPS.list.find(function(x){return x.id===id;});
  if(!a)return;
  var ot=orgType(a.orgType||'branch');
  var assessRows=(a.selfAssessment||[]).map(function(s){
    var hasLbl=esc({Y:'Y (보유)',N:'N (없음)',partial:'일부'}[s.has]||s.has);
    return '<tr><td>'+esc(s.code)+'</td><td>'+esc(lvLbl(s.level))+'</td><td>'+esc(s.name)+'</td><td>'+hasLbl+'</td><td style="font-size:11px;color:var(--tx-second)">'+esc(s.note||'')+'</td></tr>';
  }).join('');
  var stLbl=esc({pending:'대기중',registered:'등록완료',rejected:'반려'}[a.status]||a.status);
  id=esc(a.id);

  mw('<div class="mtit">'+esc(a.traineeName||'')+' 교육 신청서 <span class="app-status '+esc(a.status)+'">'+stLbl+'</span></div>'

    +'<div class="td-section"><div class="td-sectitle">1. 신청 정보</div>'
      +'<div class="fr" style="grid-template-columns:repeat(3,1fr)">'
        +infoBox('신청일자',a.applyDate)+infoBox('소속 유형',ot.label)+infoBox('소속',a.org)
        +infoBox('신청자',a.applicantName)+infoBox('직책',a.applicantPosition)+infoBox('연락처',a.applicantContact)+infoBox('신청자 이메일',a.applicantEmail)
      +'</div></div>'

    +'<div class="td-section"><div class="td-sectitle">2. 교육 대상자 정보</div>'
      +'<div class="fr" style="grid-template-columns:repeat(3,1fr)">'
        +infoBox('성명',a.traineeName)+infoBox('직책',a.traineePosition)+infoBox('담당업무',a.traineeTask)
        +infoBox('방문구분',(VISIT_CATS.find(function(v){return v.id===a.visitCategory;})||{}).label)
        +infoBox('이전 이수 Level',a.priorLevel!==''&&a.priorLevel!=null?lvLbl(a.priorLevel):'-')
        +infoBox('경력(년)',a.experienceYears)+infoBox('대상자 연락처',a.traineeContact)
        +'<div class="fg"><label class="fl">대상자 이메일 (사전학습 링크 발송)</label><div class="dbox" style="margin-bottom:0;display:flex;justify-content:space-between;align-items:center;gap:8px"><span>'+(a.traineeEmail?esc(a.traineeEmail):'-')+'</span><button class="btn sm" style="flex-shrink:0" onclick="event.stopPropagation();editApplicationEmail(\''+id+'\')">✏️ 수정</button></div></div>'
      +'</div></div>'

    +'<div class="td-section"><div class="td-sectitle">3. 방문 계획 및 희망 Level</div>'
      +'<div class="fr" style="grid-template-columns:repeat(3,1fr)">'
        +infoBox('교육 희망 설비',appEquipNames(a))+infoBox('희망 Level',lvLbl(a.desiredLevel))+infoBox('방문 희망 시작일',a.desiredStart)
        +infoBox('방문 희망 종료일',a.desiredEnd)+infoBox('총 방문일수',a.totalDays)
        +infoBox('국가',a.country)
      +'</div></div>'

    +'<div class="td-section"><div class="td-sectitle">4. 사전 역량 자가진단</div>'
      +'<table class="dtbl sm"><thead><tr><th>코드</th><th>Level</th><th>모듈</th><th>보유여부</th><th>비고</th></tr></thead><tbody>'+assessRows+'</tbody></table>'
    +'</div>'

    +'<div class="td-section"><div class="td-sectitle">5. 특이사항 및 요청사항</div>'
      +'<div class="dbox">'+esc(a.specialNotes||'(없음)')+'</div></div>'

    +'<div class="td-section"><div class="td-sectitle">6. 신청자 확인</div>'
      +'<div class="fr">'+infoBox('신청자 서명',a.branchApproverName)+infoBox('접수 시각',(a.submittedAt||'').replace('T',' ').slice(0,19))+'</div></div>'

    +(a.status==='registered'&&a.registeredBy?('<div style="font-size:11px;color:var(--tx-second);margin-bottom:4px">✅ 승인 담당자 · '+esc(a.registeredBy.name||'')+(a.registeredBy.org?(' · '+esc(a.registeredBy.org)):'')+(a.registeredBy.position?(' · '+esc(a.registeredBy.position)):'')+' ('+esc((a.registeredBy.at||'').replace('T',' ').slice(0,16))+')</div>'):'')
    +(a.status==='registered'?('<div style="font-size:11px;color:var(--tx-second);margin-bottom:8px">'+(a.prelearnEmailSentAt?('📧 사전학습 링크 발송됨 · '+esc(a.prelearnEmailSentAt.replace('T',' ').slice(0,16))):'⚠ 사전학습 링크 발송 기록 없음')+'</div>'):'')
    +(a.status==='rejected'&&a.rejectedBy?('<div style="font-size:11px;color:var(--tx-second);margin-bottom:4px">🚫 반려 담당자 · '+esc(a.rejectedBy.name||'')+(a.rejectedBy.org?(' · '+esc(a.rejectedBy.org)):'')+' ('+esc((a.rejectedBy.at||'').replace('T',' ').slice(0,16))+')<br>사유: '+esc(a.rejectedBy.reason||'')+'</div>'):'')
    +(a.status==='rejected'?('<div style="font-size:11px;color:var(--tx-second);margin-bottom:8px">'+(a.rejectionEmailSentAt?('📧 반려 안내 메일 발송됨 · '+esc(a.rejectionEmailSentAt.replace('T',' ').slice(0,16))):'⚠ 반려 안내 메일 발송 기록 없음')+'</div>'):'')
    +'<div class="mfoot">'
      +'<button class="btn sm red" onclick="deleteApplication(\''+id+'\')" style="margin-right:auto">삭제</button>'
      +(a.status==='pending'?('<button class="btn sm warn" onclick="openRejectModal(\''+id+'\')">반려</button>'):'')
      +(a.status==='registered'?('<button class="btn sm" onclick="resendPrelearnEmail(\''+id+'\')">📧 링크 재발송</button>'):'')
      +'<button class="btn sm" onclick="cm()">닫기</button>'
      +(a.status==='pending'?('<button class="btn sm pri" onclick="registerFromApplication(\''+id+'\')">대상자로 등록</button>'):'')
    +'</div>',true);
}
/* 신청서 제출 당시 잘못 입력된 대상자 이메일(예: 연락처와 뒤섞임)을 관리자가 직접 고칠 수 있게 한다 */
function editApplicationEmail(id){
  var a=APPS.list.find(function(x){return x.id===id;});
  if(!a)return;
  var v=prompt('교육 대상자 이메일을 입력해주세요.',a.traineeEmail||'');
  if(v==null)return;
  v=v.trim();
  if(!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(v)){alert('올바른 이메일 형식이 아닙니다.');return;}
  a.traineeEmail=v;
  saveApplications();
  openApplicationDetail(id);
}
function infoBox(label,val){
  return '<div class="fg"><label class="fl">'+esc(label)+'</label><div class="dbox" style="margin-bottom:0">'+(val?esc(val):'-')+'</div></div>';
}

/* 담당자 정보(이름/소속/직책)를 입력받은 뒤 등록을 확정한다 — 교육 일정에 대상자와 함께 표시된다 */
function registerFromApplication(id){
  var a=APPS.list.find(function(x){return x.id===id;});
  if(!a)return;
  mw('<div class="mtit">'+esc(a.traineeName)+' 님 대상자로 등록</div>'
    +'<div style="font-size:12px;color:var(--tx-second);margin-bottom:12px">승인 처리하는 교육 담당자 정보를 입력해주세요. 등록되는 교육 일정에 대상자와 함께 표시됩니다.</div>'
    +'<div class="fg"><label class="fl">담당자 이름*</label><input type="text" id="reg_coord_name"></div>'
    +'<div class="fr" style="grid-template-columns:1fr 1fr">'
      +'<div class="fg"><label class="fl">소속</label><input type="text" id="reg_coord_org"></div>'
      +'<div class="fg"><label class="fl">직책</label><input type="text" id="reg_coord_position"></div>'
    +'</div>'
    +'<div class="mfoot"><button class="btn sm" onclick="cm()">취소</button><button class="btn sm pri" onclick="confirmRegisterFromApplication(\''+id+'\')">등록</button></div>');
}
function confirmRegisterFromApplication(id){
  var a=APPS.list.find(function(x){return x.id===id;});
  if(!a)return;
  var coordName=document.getElementById('reg_coord_name').value.trim();
  if(!coordName){alert('담당자 이름을 입력해주세요.');return;}
  var coordOrg=document.getElementById('reg_coord_org').value.trim();
  var coordPosition=document.getElementById('reg_coord_position').value.trim();
  if(!/^\d{4}-\d{2}-\d{2}$/.test(a.desiredStart||'')||!/^\d{4}-\d{2}-\d{2}$/.test(a.desiredEnd||'')||a.desiredEnd<a.desiredStart){
    alert('신청서의 방문 희망 시작일/종료일이 올바르지 않아 등록할 수 없습니다. 신청자에게 확인해주세요.');return;
  }
  if(a.status!=='pending'){alert('이미 처리된 신청서입니다.');cm();renderApplyTab();return;}

  var t={
    id:uid('tr'),name:a.traineeName,orgType:normOrgTypeId(a.orgType||'branch'),org:a.org||'',
    country:a.country||'한국',region:'',position:a.traineePosition||'',task:a.traineeTask||'',
    contact:a.traineeContact||a.applicantContact||'',email:a.traineeEmail||'',visitCategory:a.visitCategory||'new',
    experienceYears:a.experienceYears||'',equipment:appEquipList(a)[0]||'',equipments:appEquipList(a).slice(),note:'교육 신청서 기반 자동 등록 ('+(a.applyDate||'')+')'
  };
  S.trainees.push(t);

  var v={
    id:uid('vis'),traineeId:t.id,planType:'custom',
    startDate:a.desiredStart,endDate:a.desiredEnd,
    targetLevel:lvNorm(a.desiredLevel),confirmedLevel:'',status:'planned',
    coordinatorName:coordName,coordinatorOrg:coordOrg,coordinatorPosition:coordPosition,
    note:'신청서 기반 자동 등록'
  };
  S.visits.push(v);
  saveData();

  // 사전학습 링크에 이 ID를 실어보내면(tid) 대상자가 이름/소속을 다시 입력하지 않아도, 기기를
  // 바꿔 재접속해도 항상 같은 사전학습 기록으로 연결된다 — 이름/소속 오타로 별개의 빈 기록이
  // 새로 만들어지던 문제를 근본적으로 막는다.
  a.registeredTraineeId=t.id;
  a.status='registered';
  a.registeredBy={name:coordName,org:coordOrg,position:coordPosition,at:new Date().toISOString()};
  logAudit('신청서 승인(대상자 등록)',a.traineeName+' ('+(a.org||'-')+')');
  saveApplications();

  cm();
  renderApplyTab();
  sendPrelearnEmailFor(a,function(ok,msg){
    if(ok)alert('등록되었습니다. 대상자 이메일로 사전 선행학습 링크를 발송했습니다.');
    else alert('등록되었습니다. (사전학습 링크 이메일 발송 실패: '+msg+' — "이메일 재발송" 버튼으로 다시 시도할 수 있습니다.)');
  });
}

function sendPrelearnEmailFor(a,cb){
  var url=getApplySheetsUrl();
  if(!url||!a.traineeEmail){if(cb)cb(false,'이메일 주소 없음');return;}
  if(!a.registeredTraineeId){
    // registeredTraineeId 도입 이전에 등록된 신청서는 이름+소속으로 대상자 레코드를 찾아
    // 보정한다 — "링크 재발송"을 한 번만 눌러도 이후부터는 안정적인 tid 매칭을 쓰게 된다.
    var match=(S.trainees||[]).find(function(t){return t.name===a.traineeName&&t.org===(a.org||'');});
    if(match)a.registeredTraineeId=match.id;
  }
  var eqIds=appEquipList(a);
  var link=location.origin+location.pathname.replace(/index\.html$/,'').replace(/\/$/,'')+'/prelearn.html?eq='+encodeURIComponent(eqIds.join(','))
    +(a.registeredTraineeId?('&tid='+encodeURIComponent(a.registeredTraineeId)):'');
  authedPost(url,{
    action:'sendPrelearnEmail',to:a.traineeEmail,traineeName:a.traineeName,
    equipment:eqIds.join(','),equipmentName:appEquipNames(a),link:link
  })
    .then(function(r){return r.text();})
    .then(function(text){
      var data;try{data=JSON.parse(text);}catch(e){data={error:'invalid response'};}
      if(data.error){if(cb)cb(false,data.error);return;}
      a.prelearnEmailSentAt=new Date().toISOString();
      saveApplications();
      if(cb)cb(true);
    })
    .catch(function(err){if(cb)cb(false,err.message);});
}
function resendPrelearnEmail(id){
  var a=APPS.list.find(function(x){return x.id===id;});
  if(!a)return;
  if(!a.traineeEmail){alert('대상자 이메일이 없습니다.');return;}
  if(!confirm(esc(a.traineeEmail)+'(으)로 사전학습 링크를 재발송할까요?'))return;
  sendPrelearnEmailFor(a,function(ok,msg){
    alert(ok?'발송했습니다.':('발송 실패: '+msg));
    if(ok){cm();openApplicationDetail(id);}
  });
}
/* 반려 담당자 정보(이름/소속/이메일)와 반려 사유를 입력받은 뒤, 신청자 이메일로 반려 안내 메일을 발송한다 */
function openRejectModal(id){
  var a=APPS.list.find(function(x){return x.id===id;});
  if(!a)return;
  mw('<div class="mtit">'+esc(a.traineeName||'')+' 신청서 반려</div>'
    +'<div style="font-size:12px;color:var(--tx-second);margin-bottom:12px">아래 내용을 입력하고 제출하면 신청자 이메일로 반려 안내 메일이 발송됩니다.</div>'
    +'<div class="fg"><label class="fl">담당자 이름*</label><input type="text" id="rej_name"></div>'
    +'<div class="fr" style="grid-template-columns:1fr 1fr">'
      +'<div class="fg"><label class="fl">소속</label><input type="text" id="rej_org"></div>'
      +'<div class="fg"><label class="fl">담당자 이메일*</label><input type="text" id="rej_email" placeholder="name@example.com"></div>'
    +'</div>'
    +'<div class="fg"><label class="fl">반려 사유*</label><textarea id="rej_reason" rows="4" placeholder="반려 사유를 구체적으로 입력해주세요."></textarea></div>'
    +'<div class="mfoot"><button class="btn sm" onclick="cm()">취소</button><button class="btn sm warn" onclick="confirmRejectApplication(\''+id+'\')">반려 제출</button></div>');
}
function confirmRejectApplication(id){
  var a=APPS.list.find(function(x){return x.id===id;});
  if(!a)return;
  var name=document.getElementById('rej_name').value.trim();
  var org=document.getElementById('rej_org').value.trim();
  var email=document.getElementById('rej_email').value.trim();
  var reason=document.getElementById('rej_reason').value.trim();
  if(!name){alert('담당자 이름을 입력해주세요.');return;}
  if(!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(email)){alert('담당자 이메일을 올바르게 입력해주세요.');return;}
  if(!reason){alert('반려 사유를 입력해주세요.');return;}

  a.status='rejected';
  a.rejectedBy={name:name,org:org,email:email,reason:reason,at:new Date().toISOString()};
  logAudit('신청서 반려',a.traineeName+' ('+(a.org||'-')+') — '+reason);
  saveApplications();
  cm();renderApplyTab();

  var to=a.applicantEmail||a.traineeEmail;
  if(!to){alert('반려 처리되었습니다. (신청자 이메일이 없어 안내 메일은 발송하지 못했습니다.)');return;}
  var url=getApplySheetsUrl();
  authedPost(url,{
    action:'sendRejectionEmail',to:to,traineeName:a.traineeName,applicantName:a.applicantName,
    reviewerName:name,reviewerOrg:org,reviewerEmail:email,reason:reason
  })
    .then(function(r){return r.text();})
    .then(function(text){
      var data;try{data=JSON.parse(text);}catch(e){data={error:'invalid response'};}
      if(data.error){alert('반려 처리되었습니다. (안내 메일 발송 실패: '+data.error+')');return;}
      a.rejectionEmailSentAt=new Date().toISOString();
      saveApplications();
      alert('반려 처리되었고, 신청자 이메일로 안내 메일을 발송했습니다.');
    })
    .catch(function(err){alert('반려 처리되었습니다. (안내 메일 발송 실패: '+err.message+')');});
}
function deleteApplication(id){
  if(!confirm('이 신청서를 완전히 삭제할까요?'))return;
  var a=APPS.list.find(function(x){return x.id===id;});
  logAudit('신청서 삭제',a?(a.traineeName+' ('+(a.org||'-')+')'):id);
  APPS.list=APPS.list.filter(function(a){return a.id!==id;});
  APPS.deleted.push(id);
  saveApplications();
  cm();renderApplyTab();
}
