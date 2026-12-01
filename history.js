/* ═══════════════════════════════════════════
   📋 이력 관리
═══════════════════════════════════════════ */
var HIST={from:'',to:'',orgFilter:'all',country:'all',level:'all'};

function historyApprovals(){
  return S.approvals.filter(function(a){return a.status==='approved';}).map(function(a){
    var t=trainee(a.traineeId)||{};
    return {a:a,t:t};
  }).filter(function(r){
    if(HIST.from&&(r.a.approvalDate||'')<HIST.from)return false;
    if(HIST.to&&(r.a.approvalDate||'')>HIST.to)return false;
    if(HIST.orgFilter!=='all'&&normOrgTypeId(r.t.orgType)!==HIST.orgFilter)return false;
    if(HIST.country!=='all'&&r.t.country!==HIST.country)return false;
    if(HIST.level!=='all'&&String(lvNorm(r.a.level))!==HIST.level)return false;
    return true;
  }).sort(function(x,y){return (y.a.approvalDate||'')<(x.a.approvalDate||'')?-1:1;});
}
function historyVisits(){
  return S.visits.filter(function(v){return v.status==='done'||v.status==='cancelled';}).map(function(v){
    var t=trainee(v.traineeId)||{};
    return {v:v,t:t};
  }).filter(function(r){
    if(HIST.from&&r.v.startDate<HIST.from)return false;
    if(HIST.to&&r.v.endDate>HIST.to)return false;
    if(HIST.orgFilter!=='all'&&normOrgTypeId(r.t.orgType)!==HIST.orgFilter)return false;
    if(HIST.country!=='all'&&r.t.country!==HIST.country)return false;
    return true;
  }).sort(function(x,y){return y.v.startDate<x.v.startDate?-1:1;});
}

function renderHistoryTab(){
  var wrap=document.getElementById('hist_wrap');
  if(!wrap)return;
  var apprList=historyApprovals();
  var visitList=historyVisits();

  var apprRows=apprList.map(function(r){
    var ot=orgType(r.t.orgType||'branch');
    return '<tr>'
      +'<td>'+esc(r.a.approvalDate||'')+'</td>'
      +'<td>'+esc(r.t.name||'(삭제된 대상자)')+'</td>'
      +'<td><span class="grpbadge" style="background:'+ot.color+'">'+esc(ot.label)+'</span></td>'
      +'<td>'+esc(r.t.org||'')+'</td>'
      +'<td>'+esc(r.t.country||'')+'</td>'
      +'<td>'+esc(r.a.equipment?trainingEquipName(r.a.equipment):(primaryEquip(r.t)?trainingEquipName(primaryEquip(r.t)):'-'))+'</td>'
      +'<td>'+esc(lvLbl(r.a.level))+'</td>'
      +'<td style="font-size:11px">'+esc(r.a.trainerSign||'')+'</td>'
      +'<td style="font-size:11px">'+esc(r.a.partLeadSign||'')+'</td>'
      +'<td style="font-size:11px">'+(r.a.level===3?(r.a.followUpDone?('완료 · '+esc(r.a.followUpDate||'')):'대기'):'-')+'</td>'
      +'<td>'+(r.t.name?('<button class="btn sm gsh" onclick="openCertificate(\''+esc(r.a.traineeId)+'\','+(Number(r.a.level)||0)+',\''+esc(r.a.equipment||primaryEquip(r.t))+'\')">🎓 이수증</button>'):'-')+'</td>'
    +'</tr>';
  }).join('');

  var visitRows=visitList.map(function(r){
    var st=visitStatus(r.v.status);
    return '<tr>'
      +'<td>'+esc(r.v.startDate)+' ~ '+esc(r.v.endDate)+'</td>'
      +'<td>'+esc(r.t.name||'(삭제된 대상자)')+'</td>'
      +'<td>'+esc(r.t.org||'')+'</td>'
      +'<td>'+esc(lvLbl(r.v.targetLevel))+(r.v.confirmedLevel!==''&&r.v.confirmedLevel!=null?(' → '+esc(lvLbl(r.v.confirmedLevel))+' 확정'):'')+'</td>'
      +'<td><span style="color:'+st.color+'">●</span> '+esc(st.label)+'</td>'
      +'<td style="font-size:11px;color:var(--tx-second)">'+esc(r.v.note||'')+'</td>'
    +'</tr>';
  }).join('');

  var countryOpts='<option value="all">전체 국가</option>'+COUNTRIES.map(function(c){return '<option value="'+c+'"'+(HIST.country===c?' selected':'')+'>'+c+'</option>';}).join('');

  wrap.innerHTML=
    '<div class="hist-filters">'
      +'<input type="date" value="'+HIST.from+'" onchange="histSet(\'from\',this.value)" title="시작일">'
      +'<span style="color:var(--tx-faint)">~</span>'
      +'<input type="date" value="'+HIST.to+'" onchange="histSet(\'to\',this.value)" title="종료일">'
      +'<select onchange="histSet(\'orgFilter\',this.value)"><option value="all">전체 구분</option>'+ORG_TYPES.map(function(o){return '<option value="'+o.id+'"'+(HIST.orgFilter===o.id?' selected':'')+'>'+o.label+'</option>';}).join('')+'</select>'
      +'<select onchange="histSet(\'country\',this.value)">'+countryOpts+'</select>'
      +'<select onchange="histSet(\'level\',this.value)"><option value="all">전체 Level</option>'+[1,2,3].map(function(n){return '<option value="'+n+'"'+(HIST.level===String(n)?' selected':'')+'>L'+n+'</option>';}).join('')+'</select>'
      +'<button class="btn sm" onclick="histReset()">필터 초기화</button>'
    +'</div>'
    +'<div class="td-section"><div class="td-sectitle" style="display:flex;justify-content:space-between">'
      +'<span>Level 승인 이력 ('+apprList.length+'건)</span>'
      +'<button class="btn sm" onclick="exportApprovalsCSV()">⬇ CSV 내보내기</button>'
    +'</div>'
      +'<table class="dtbl sm"><thead><tr><th style="width:100px">승인일자</th><th>이름</th><th>구분</th><th>소속</th><th>국가</th><th>설비</th><th style="width:70px">Level</th><th style="width:100px">교육담당자</th><th style="width:100px">파트장</th><th style="width:120px">Follow-Up(L3)</th><th style="width:90px">이수증</th></tr></thead><tbody>'+(apprRows||'<tr><td colspan="11" class="empty">이력이 없습니다.</td></tr>')+'</tbody></table>'
    +'</div>'
    +'<div class="td-section"><div class="td-sectitle" style="display:flex;justify-content:space-between">'
      +'<span>방문 이력 (완료/취소, '+visitList.length+'건)</span>'
      +'<button class="btn sm" onclick="exportVisitsCSV()">⬇ CSV 내보내기</button>'
    +'</div>'
      +'<table class="dtbl sm"><thead><tr><th style="width:170px">방문 기간</th><th>이름</th><th>소속</th><th style="width:110px">Level</th><th style="width:80px">상태</th><th>비고</th></tr></thead><tbody>'+(visitRows||'<tr><td colspan="6" class="empty">이력이 없습니다.</td></tr>')+'</tbody></table>'
    +'</div>'
    +auditLogSection();
  applyAdminModeUI();
}
/* 관리자 작업 감사 로그 — 편집/삭제/승인 등 데이터 변경 액션을 누가 언제 했는지 보여준다.
   위 필터(HIST)와는 별개로 항상 최근 100건만 표시한다(감사 목적상 최근 이력이면 충분). */
function auditLogSection(){
  var log=(S.auditLog||[]).slice(0,100);
  var rows=log.map(function(e,i){
    return '<tr>'
      +'<td style="font-size:11px;white-space:nowrap">'+esc((e.at||'').replace('T',' ').slice(0,16))+'</td>'
      +'<td style="font-size:11px">'+esc(e.by||'')+'</td>'
      +'<td style="font-size:11px">'+esc(e.action||'')+'</td>'
      +'<td style="font-size:11px;color:var(--tx-second)">'+esc(e.detail||'')+'</td>'
      +'<td class="admin-only-btn" style="display:none;width:60px"><button class="btn sm red" onclick="deleteAuditEntry('+i+',\''+esc(e.at||'')+'\')">삭제</button></td>'
    +'</tr>';
  }).join('');
  return '<div class="td-section"><div class="td-sectitle">관리자 작업 이력 (최근 '+log.length+'건)</div>'
    +'<table class="dtbl sm"><thead><tr><th style="width:130px">시각</th><th style="width:180px">관리자</th><th style="width:160px">작업</th><th>상세</th><th class="admin-only-btn" style="display:none;width:60px"></th></tr></thead><tbody>'+(rows||'<tr><td colspan="5" class="empty">작업 이력이 없습니다.</td></tr>')+'</tbody></table>'
  +'</div>';
}
/* 감사 로그 항목 삭제 — 삭제 자체를 다시 로그에 남기면 지운 만큼 새 항목이 생겨 의미가 없어지므로 기록하지 않는다 */
function deleteAuditEntry(idx,at){
  var log=S.auditLog||[];
  var e=log[idx];
  // 다른 곳에서 동기화로 목록이 바뀌어 위치가 어긋났다면 시각으로 다시 찾는다(엉뚱한 항목 삭제 방지)
  if(!e||(at!=null&&(e.at||'')!==at)){
    idx=-1;
    for(var k=0;k<log.length;k++){if((log[k].at||'')===at){idx=k;break;}}
    e=idx>=0?log[idx]:null;
  }
  if(!e){alert('이미 변경된 이력입니다. 목록을 새로고침합니다.');renderHistoryTab();return;}
  if(!confirm('이 작업 이력을 삭제할까요?\n\n'+(e.at||'').replace('T',' ').slice(0,16)+' · '+(e.action||'')+' · '+(e.detail||'')))return;
  S.auditLog.splice(idx,1);
  saveData();
  renderHistoryTab();
}
function histSet(k,v){HIST[k]=v;renderHistoryTab();}
function histReset(){HIST={from:'',to:'',orgFilter:'all',country:'all',level:'all'};renderHistoryTab();}

function toCSV(rows){
  return rows.map(function(r){
    return r.map(function(c){
      var s=String(c==null?'':c);
      /* 엑셀이 수식으로 실행하지 않도록, 신청서·외부 입력에서 온 값이 = + - @ 로 시작하면 앞에 ' 를 붙인다
         (숫자·날짜처럼 정상적으로 -가 앞에 오는 값은 영향이 없도록 음수 숫자는 제외) */
      if(/^[=+\-@\t\r]/.test(s)&&!/^-?\d+(\.\d+)?$/.test(s))s="'"+s;
      s=s.replace(/"/g,'""');
      return /[",\n]/.test(s)?('"'+s+'"'):s;
    }).join(',');
  }).join('\r\n');
}
function downloadCSV(filename,csv){
  var blob=new Blob(['﻿'+csv],{type:'text/csv;charset=utf-8'});
  var url=URL.createObjectURL(blob);
  var a=document.createElement('a');
  a.href=url;a.download=filename;document.body.appendChild(a);a.click();
  document.body.removeChild(a);URL.revokeObjectURL(url);
}
function exportApprovalsCSV(){
  var head=['승인일자','이름','구분','소속','국가','설비','Level','교육담당자','파트장','그룹장','심사위원','Follow-Up완료','Follow-Up일자'];
  var rows=[head].concat(historyApprovals().map(function(r){
    return [r.a.approvalDate,r.t.name,orgType(r.t.orgType||'branch').label,r.t.org,r.t.country,(r.a.equipment?trainingEquipName(r.a.equipment):(primaryEquip(r.t)?trainingEquipName(primaryEquip(r.t)):'')),lvLbl(r.a.level),r.a.trainerSign,r.a.partLeadSign,r.a.groupLeadSign||'',r.a.committeeSign||'',r.a.level===3?(r.a.followUpDone?'Y':'N'):'',r.a.level===3?(r.a.followUpDate||''):''];
  }));
  downloadCSV('교육이력_Level승인_'+todayStr()+'.csv',toCSV(rows));
}
function exportVisitsCSV(){
  var head=['시작일','종료일','이름','소속','국가','희망Level','확정Level','상태','비고'];
  var rows=[head].concat(historyVisits().map(function(r){
    return [r.v.startDate,r.v.endDate,r.t.name,r.t.org,r.t.country,lvLbl(r.v.targetLevel),(r.v.confirmedLevel===''||r.v.confirmedLevel==null?'':lvLbl(r.v.confirmedLevel)),visitStatus(r.v.status).label,r.v.note];
  }));
  downloadCSV('교육이력_방문_'+todayStr()+'.csv',toCSV(rows));
}
