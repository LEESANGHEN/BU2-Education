/* ═══════════════════════════════════════════
   상태 / 유틸
═══════════════════════════════════════════ */
var S={trainees:[],visits:[],levels:[],modules:[],checklistItems:[],completions:[],approvals:[],auditLog:[]};

function uid(p){return p+'_'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);}
/* onclick="fn('+jarg(id)+')" 형태로 쓰면 id가 null이어도 문자열 "null"로 뭉개지지 않고 실제 null이 전달된다 */
function jarg(id){return id?("'"+id+"'"):'null';}
function deepCopy(o){return JSON.parse(JSON.stringify(o));}

/* 관리자 작업 감사 로그 — 편집/삭제/승인 등 데이터를 바꾸는 액션이 일어날 때마다 호출한다.
   saveData() 이전에 불러서 S.auditLog도 같은 저장 트랜잭션에 실려 나가게 한다.
   500건을 넘으면 오래된 것부터 잘라내 무한 증식을 막는다(감사 목적상 최근 이력이면 충분). */
function logAudit(action,detail){
  var email='(알 수 없음)';
  try{var u=firebase.auth().currentUser;if(u&&u.email)email=u.email;}catch(e){}
  S.auditLog=S.auditLog||[];
  S.auditLog.unshift({at:new Date().toISOString(),by:email,action:action,detail:detail||''});
  if(S.auditLog.length>500)S.auditLog.length=500;
}

/* ═══════════════════════════════════════════
   관리자 모드 (BU2 Portal과 동일한 방식 — 제목 Ctrl+클릭으로 전환)
   Sheets 설정류 버튼은 관리자 모드일 때만 노출한다.
═══════════════════════════════════════════ */
var ADMIN_MODE_KEY='edu_admin_mode';
function isAdminMode(){try{return localStorage.getItem(ADMIN_MODE_KEY)==='1';}catch(e){return false;}}
function setAdminMode(v){try{localStorage.setItem(ADMIN_MODE_KEY,v?'1':'0');}catch(e){}}
function toggleAdminMode(e){
  if(!e||(!e.ctrlKey&&!e.metaKey))return;
  var next=!isAdminMode();
  setAdminMode(next);
  applyAdminModeUI();
  alert(next?'🔓 관리자 모드로 전환되었습니다.':'🔒 일반 모드로 전환되었습니다.');
}
function applyAdminModeUI(){
  var on=isAdminMode();
  document.querySelectorAll('.admin-only-btn').forEach(function(el){el.style.display=on?'':'none';});
}
/* 이 사이트의 폴더 주소(예: https://…/BU2-Education) — 관리자 화면이 admin.html이든 index.html이든 같은 폴더의 apply.html·prelearn.html·exam.html 링크를 만든다 */
function siteBase(){return location.origin+location.pathname.replace(/[^\/]*$/,'').replace(/\/$/,'');}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function normDate(s){
  if(!s)return '';
  if(/^\d{4}-\d{2}-\d{2}$/.test(String(s).trim()))return String(s).trim();
  var d=new Date(s);
  if(isNaN(d.getTime()))return s;
  return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
}
function todayStr(){return normDate(new Date());}
/* 'YYYY-MM-DD' 문자열은 new Date(s)가 UTC 자정으로 해석해, UTC보다 늦은 시간대 반대편(미국 등)에서는
   하루 전 날짜로 보인다 — 날짜만 있는 문자열은 항상 로컬 날짜로 만든다 */
function pd(s){
  var m=/^(\d{4})-(\d{2})-(\d{2})/.exec(String(s||''));
  var d=m?new Date(Number(m[1]),Number(m[2])-1,Number(m[3])):new Date(s);
  d.setHours(0,0,0,0);return d;
}
/* id('branch' 등 기존 코드값) 또는 자유 입력 텍스트(자사 신입사원 등) 둘 다 지원한다.
   알려진 소속 유형이 아니면 입력한 텍스트를 그대로 라벨로 보여준다(기본값으로 잘못 표시하지 않기 위함) */
function normOrgTypeId(v){
  var o=ORG_TYPES.find(function(x){return x.id===v||x.label===v;});
  return o?o.id:(v||'');
}
function orgType(v){return ORG_TYPES.find(function(o){return o.id===v||o.label===v;})||{id:v||'',label:v||'-',color:'#6b6b8a'};}
function visitStatus(id){return VISIT_STATUS.find(function(v){return v.id===id;})||VISIT_STATUS[0];}
function trainee(id){return S.trainees.find(function(t){return t.id===id;});}
function levelDef(n){return S.levels.find(function(l){return l.level===Number(n);});}

/* 기존에 저장된 데이터(Google Sheet 캐시 등)에는 checklistItems에 moduleId가 없을 수 있으므로,
   불러올 때마다 DEF_CHECKLIST를 기준으로 누락된 moduleId만 채워 넣는다(이미 값이 있으면 건드리지 않음).
   이 연결이 있어야 교육 과정 관리 탭에서 모듈을 편집했을 때 대상자별 이수 현황 모달에도 반영된다.
   반환값 true면 데이터가 실제로 바뀐 것이므로 호출부에서 saveData()로 반영해야 한다. */
function ensureChecklistModuleIds(){
  var defById={};
  DEF_CHECKLIST.forEach(function(d){defById[d.id]=d.moduleId;});
  var changed=false;
  (S.checklistItems||[]).forEach(function(it){
    if(!('moduleId' in it)&&defById.hasOwnProperty(it.id)){it.moduleId=defById[it.id];changed=true;}
  });
  return changed;
}
/* 모듈 하나에 연결된(moduleId 일치) 체크리스트 항목들을 그 모듈의 현재 name/detail/level로 맞춘다.
   교육 과정 관리에서 모듈을 편집·저장할 때(course.js saveModule)와, 데이터를 불러올 때마다(즉시 반영되도록)
   모두 호출한다. 연결된 항목이 정확히 1개인 모듈은 항목명(module)뿐 아니라 세부 문구(item)도 모듈의
   세부 교육내용과 동일하게 맞춘다 — 그 모듈을 그대로 대표하는 항목이라 문구를 그대로 반영해도 안전하다.
   연결된 항목이 여러 개인 모듈(A/B/C/D 등)은 각 항목이 서로 다른 세부 작업을 나타내므로 item 문구는
   건드리지 않고 module 표시명·level만 맞춘다. 반환값 true면 실제로 값이 바뀐 것이다. */
function syncChecklistFromModule(m){
  var linked=S.checklistItems.filter(function(it){return it.moduleId===m.id;});
  var changed=false;
  linked.forEach(function(it){
    if(it.module!==m.name){it.module=m.name;changed=true;}
    if(it.level!==m.level){it.level=m.level;changed=true;}
    if(linked.length===1&&it.item!==m.detail){it.item=m.detail;changed=true;}
  });
  return changed;
}
function syncAllChecklistFromModules(){
  var changed=false;
  (S.modules||[]).forEach(function(m){if(syncChecklistFromModule(m))changed=true;});
  return changed;
}

/* ── 교육 단계 통합 마이그레이션: 예전 Level 0 + Level 1 → L1 ──
   저장된 데이터(서버/캐시)에 Level 0이 남아 있으면 한 번 L1로 합친다. 여러 번 호출해도 안전(멱등)하며,
   실제로 바뀐 게 있으면 true를 돌려주므로 호출부에서 저장해야 한다. */
function migrateLevelsV2(){
  var changed=false;
  // 1) 단계 정의: lv0 제거, lv1은 통합 정의로(관리자가 직접 고치지 않은 기본값일 때만 교체)
  var lvs=S.levels||[];
  if(lvs.some(function(l){return Number(l.level)===0;})){
    var lv1=lvs.find(function(l){return Number(l.level)===1;});
    var def1=DEF_LEVELS.find(function(l){return l.level===1;});
    S.levels=lvs.filter(function(l){return Number(l.level)!==0;});
    if(!lv1)S.levels.unshift(deepCopy(def1));
    else if(lv1.title==='기본 기능 조작 (Basic Operator)')Object.assign(lv1,deepCopy(def1));
    changed=true;
  }
  // 2) 모듈
  (S.modules||[]).forEach(function(m){if(Number(m.level)===0){m.level=1;changed=true;}});
  // 3) 체크리스트: level 0 → 1 (사전/온사이트 각각 기존 순서 유지: 구 Level 0 항목이 앞)
  var items=S.checklistItems||[];
  if(items.some(function(it){return Number(it.level)===0;})){
    ['pre','onsite'].forEach(function(ph){
      var grp=items.filter(function(it){return it.phase===ph&&(Number(it.level)===0||Number(it.level)===1);});
      grp.sort(function(a,b){return (Number(a.level)-Number(b.level))||((a.order||0)-(b.order||0));});
      grp.forEach(function(it,i){it.level=1;it.order=i;});
    });
    items.forEach(function(it){if(Number(it.level)===0)it.level=1;});
    changed=true;
  }
  // 기본 평가 항목 문구의 "Level0/1/2/3" → "L1/L1/L2/L3" (관리자가 문구를 바꾸지 않은 경우에만)
  var NEW_TXT={
    os6:['Level0 필기평가 합격 (80% 이상 정답)','L1 필기평가 합격 (80% 이상 정답)'],
    os12:['Level1 실기평가 합격 (체크리스트 전 항목 Pass)','L1 실기평가 합격 (체크리스트 전 항목 Pass)'],
    os17:['Level2 실기시험(고장 시나리오 2종 이상) 합격','L2 실기시험(고장 시나리오 2종 이상) 합격'],
    os23:['Level3 종합실기 + 승인위원회 심사 합격','L3 종합실기 + 승인위원회 심사 합격']
  };
  items.forEach(function(it){
    var t=NEW_TXT[it.id];
    if(t&&it.item===t[0]){it.item=t[1];changed=true;}
  });
  // 4) 승인 기록: 한 대상자의 Level 0/1 승인을 L1 하나로(승인 완료된 것을 우선, 둘 다면 더 늦은 승인일)
  var aps=S.approvals||[];
  if(aps.some(function(a){return Number(a.level)===0;})){
    var byT={};
    aps.forEach(function(a){
      if(Number(a.level)>1)return;
      (byT[a.traineeId]=byT[a.traineeId]||[]).push(a);
    });
    var drop={};
    Object.keys(byT).forEach(function(tid){
      var g=byT[tid];
      g.sort(function(x,y){
        var ax=x.status==='approved'?1:0,ay=y.status==='approved'?1:0;
        return (ay-ax)||String(y.approvalDate||'').localeCompare(String(x.approvalDate||''))||(Number(y.level)-Number(x.level));
      });
      var keep=g[0];keep.level=1;
      g.slice(1).forEach(function(x){drop[x.id]=true;});
    });
    S.approvals=aps.filter(function(a){return !drop[a.id];});
    changed=true;
  }
  // 5) 방문 일정의 희망/확정 Level
  (S.visits||[]).forEach(function(v){
    if(v.targetLevel!=null&&v.targetLevel!==''&&Number(v.targetLevel)===0){v.targetLevel=1;changed=true;}
    if(v.confirmedLevel!==''&&v.confirmedLevel!=null&&Number(v.confirmedLevel)===0){v.confirmedLevel=1;changed=true;}
  });
  return changed;
}

/* ── 조회 헬퍼 ── */
function checklistFor(level,phase){
  return S.checklistItems.filter(function(c){return c.level===Number(level)&&c.phase===phase;})
    .sort(function(a,b){return a.order-b.order;});
}
/* ── 설비별 이수/승인 ──
   한 대상자가 여러 설비(SMTV·NBGA·QPM·FCB3D)를 교육받을 수 있어, 이수 기록(completions)과 승인(approvals)에
   설비(equipment)를 함께 저장한다. 설비가 없는 예전 기록은 그 대상자의 첫 번째 설비 것으로 본다. */
function trainingEquipment(){return EQUIPMENT_LIST.concat([{id:'qpm',name:'iSIS-QPM'},{id:'fcb3d',name:'iSIS-FCB3D'}]);}
function trainingEquipName(id){var e=trainingEquipment().find(function(x){return x.id===id;});return e?e.name:(id||'-');}
function traineeEquipments(t){
  if(!t)return [];
  if(Array.isArray(t.equipments)&&t.equipments.length)return t.equipments;
  return t.equipment?[t.equipment]:[];
}
function primaryEquip(t){return traineeEquipments(t)[0]||'';}
function _recEq(rec,t){return rec.equipment||primaryEquip(t);}
function completionOf(traineeId,itemId,eq){
  var t=trainee(traineeId);
  var want=(eq===undefined)?primaryEquip(t):eq;
  return S.completions.find(function(c){return c.traineeId===traineeId&&c.itemId===itemId&&_recEq(c,t)===want;});
}
function approvalOf(traineeId,level,eq){
  var t=trainee(traineeId);
  var want=(eq===undefined)?primaryEquip(t):eq;
  return S.approvals.find(function(a){return a.traineeId===traineeId&&a.level===Number(level)&&_recEq(a,t)===want;});
}
function levelProgress(traineeId,level,eq){
  var items=checklistFor(level,'onsite');
  if(!items.length)return {done:0,total:0,pct:0};
  var done=items.filter(function(it){var c=completionOf(traineeId,it.id,eq);return c&&c.done==='Y';}).length;
  return {done:done,total:items.length,pct:Math.round(done/items.length*100)};
}
/* 승인된 가장 높은 단계(0=미승인). 설비를 지정하지 않으면 모든 설비 중 가장 높은 단계 */
function currentApprovedLevel(traineeId,eq){
  var lv=0,t=trainee(traineeId);
  S.approvals.forEach(function(a){
    if(a.traineeId!==traineeId||a.status!=='approved'||a.level<=lv)return;
    if(eq!==undefined&&_recEq(a,t)!==eq)return;
    lv=a.level;
  });
  return lv;
}
function traineeVisits(traineeId){
  return S.visits.filter(function(v){return v.traineeId===traineeId;})
    .sort(function(a,b){return a.startDate<b.startDate?-1:1;});
}

/* ═══════════════════════════════════════════
   데이터 저장/로드 (Google Apps Script + Google Sheets)
═══════════════════════════════════════════ */
var SHEETS_LS_KEY='edu_sheets_url';
var CACHE_KEY='edu_data_cache';
var FIELDS=['trainees','visits','levels','modules','checklistItems','completions','approvals','auditLog'];
// ↓↓↓ Code.gs를 새 Google Sheet에 배포한 뒤 나오는 /exec URL로 교체하세요. (INSTRUCTIONS.md 참고)
var DEFAULT_SHEETS_URL='https://script.google.com/macros/s/AKfycbwl8JLDnO7Q2n249zqhKmS5OLRjSzhcO1Vcl_aTWNRc6d-7TwHz0k-7FmEY4m7GyzYSFw/exec';
(function(){try{if(DEFAULT_SHEETS_URL&&!localStorage.getItem(SHEETS_LS_KEY))localStorage.setItem(SHEETS_LS_KEY,DEFAULT_SHEETS_URL);}catch(e){}})();
function getSheetsUrl(){try{return localStorage.getItem(SHEETS_LS_KEY)||'';}catch(e){return '';}}
function setSheetsUrl(u){try{localStorage.setItem(SHEETS_LS_KEY,u);}catch(e){}}

function loadData(){
  try{
    var cached=localStorage.getItem(CACHE_KEY);
    if(cached){
      var d=JSON.parse(cached);
      if(d){
        FIELDS.forEach(function(f){S[f]=(d[f]!==undefined)?d[f]:deepCopy(DEF[f]);});
        if(!S.levels.length)S.levels=deepCopy(DEF_LEVELS);
        if(!S.modules.length)S.modules=deepCopy(DEF_MODULES);
        if(!S.checklistItems.length)S.checklistItems=deepCopy(DEF_CHECKLIST);
        ensureChecklistModuleIds();
        migrateLevelsV2();
        syncAllChecklistFromModules();
        return;
      }
    }
  }catch(e){}
  FIELDS.forEach(function(f){S[f]=deepCopy(DEF[f]);});
  ensureChecklistModuleIds();
  syncAllChecklistFromModules();
}
function saveCache(){
  try{
    var snap={};FIELDS.forEach(function(f){snap[f]=S[f];});
    localStorage.setItem(CACHE_KEY,JSON.stringify(snap));
  }catch(e){}
}
/* "Sheets 설정" 주소가 메인 데이터용이 아닌 다른 서버(사전학습/신청서)로 잘못 들어간 것이 확인되면
   true — 이 상태에서 저장하면 엉뚱한 서버에 메인 데이터가 전송되고, 사전학습 서버는 저장 요청마다
   학습 기록이 지워질 수 있어 서버 전송을 막는다(로컬 캐시 저장은 계속된다). */
var _mainUrlWrong=false,_fixUrlOffered=false;
/* 서버 데이터를 한 번도 정상적으로 받아오지 못한 상태(_serverLoaded=false)에서 저장하면, 오래된 캐시나
   기본값이 서버의 최신 데이터를 덮어쓸 수 있다 — 그 경우 서버 전송은 막고 이 브라우저에만 저장한다.
   저장 요청은 한 번에 하나씩만 보내고(겹치면 마지막 상태로 한 번 더), 실패하면 알린다. */
var _serverLoaded=false,_saving=false,_savePending=false,_saveFailAlerted=false,_offlineWarned=false;
function saveData(){
  saveCache();
  var url=getSheetsUrl();
  if(!url||location.protocol==='file:')return;
  if(_mainUrlWrong){updateConnStatus('err');return;}
  if(!_serverLoaded){
    updateConnStatus('err');
    if(!_offlineWarned){
      _offlineWarned=true;
      alert('서버에서 최신 데이터를 아직 불러오지 못해, 지금 입력한 내용은 이 브라우저에만 저장됩니다.\n연결을 확인하고 페이지를 새로고침한 뒤 다시 입력해주세요.');
    }
    return;
  }
  if(_saving){_savePending=true;return;}
  _saving=true;
  var body={action:'save'};FIELDS.forEach(function(f){body[f]=S[f];});
  authedPost(url,body)
    .then(function(r){return r.json();})
    .then(function(data){
      if(data.error)throw new Error(data.error);
      _saveFailAlerted=false;
      updateConnStatus('ok');
    })
    .catch(function(err){
      console.warn('저장 실패:',err.message);updateConnStatus('err');
      if(!_saveFailAlerted){
        _saveFailAlerted=true;
        alert('서버 저장에 실패했습니다. 입력한 내용은 이 브라우저에는 보관되어 있습니다.\n잠시 후 다시 저장되는지 상단 연결 상태를 확인해주세요. ('+err.message+')');
      }
    })
    .then(function(){
      _saving=false;
      if(_savePending){_savePending=false;saveData();}
    });
}
function loadFromSheets(callback){
  var url=getSheetsUrl();
  if(!url||location.protocol==='file:'){if(callback)callback();return;}
  var led=document.getElementById('connLed'),txt=document.getElementById('connTxt');
  if(led){led.className='conn-led chk';txt.textContent='동기화 중...';}
  authedGet(url+'?action=load')
    .then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.json();})
    .then(function(data){
      if(data.error){var e=new Error(data.error);e.reason=data.reason;throw e;}
      if(!FIELDS.some(function(f){return data[f]!==undefined;})){
        _mainUrlWrong=true;offerFixMainUrl();
        var we=new Error('wrong_backend');we.reason='wrong_url';throw we;
      }
      _mainUrlWrong=false;_serverLoaded=true;_offlineWarned=false;
      FIELDS.forEach(function(f){
        if(data[f]!==undefined&&(Array.isArray(data[f])?data[f].length:true))S[f]=data[f];
      });
      if(!S.levels.length)S.levels=deepCopy(DEF_LEVELS);
      if(!S.modules.length)S.modules=deepCopy(DEF_MODULES);
      if(!S.checklistItems.length)S.checklistItems=deepCopy(DEF_CHECKLIST);
      /* moduleId 백필과, 커리큘럼 매트릭스 모듈 내용과의 동기화로 실제 데이터가 바뀐 경우,
         캐시에만 남기지 않고 Sheet에도 즉시 반영해 다음 사용자·기기에서도 같은 값을 보도록 한다
         (loadData의 캐시 전용 경로에서는 저장하지 않음 — 네트워크 데이터보다 먼저 그려지는
         임시 화면이라 여기서만 확정 저장한다) */
      var idsFilled=ensureChecklistModuleIds();
      var migrated=migrateLevelsV2();
      var synced=syncAllChecklistFromModules();
      if(idsFilled||synced||migrated)saveData();
      saveCache();
      if(led){led.className='conn-led ok';txt.textContent='연결 정상';}
      if(callback)callback();
    })
    .catch(function(err){
      console.warn('불러오기 실패:',err.message,err.reason||'');
      if(led){led.className='conn-led err';txt.textContent='연결 실패'+(err.reason?(' ['+err.reason+']'):'');}
      if(callback)callback();
    });
}
function updateConnStatus(state){
  var led=document.getElementById('connLed'),txt=document.getElementById('connTxt');
  if(!led)return;
  if(state==='ok'){
    led.className='conn-led ok';
    var now=new Date();
    txt.textContent='저장됨 '+String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0');
  }else if(state==='err'){led.className='conn-led err';txt.textContent='저장 실패';}
}
function checkConn(){loadFromSheets(function(){renderAll();});}

function openSheetsSettings(){
  var cur=getSheetsUrl();
  mw('<div class="mtit">⚙ Sheets 설정</div>'
    +'<div style="font-size:12px;color:var(--tx-second);margin-bottom:12px">Apps Script 웹앱 URL을 입력하세요. (INSTRUCTIONS.md 참고)</div>'
    +'<div class="fg"><label class="fl">URL</label>'
    +'<input type="text" id="sheets_url" value="'+esc(cur)+'" style="font-size:11px" placeholder="https://script.google.com/macros/s/xxxx/exec"></div>'
    +'<div class="mfoot">'
    +'<button class="btn sm" onclick="cm()">취소</button>'
    +'<button class="btn sm pri" onclick="saveSheetsUrl()">저장</button>'
    +'</div>');
}
function saveSheetsUrl(){
  var u=document.getElementById('sheets_url').value.trim();
  if(!u){alert('URL을 입력해주세요.');return;}
  setSheetsUrl(u);_mainUrlWrong=false;_fixUrlOffered=false;cm();checkConn();
}
/* 메인 데이터 주소가 잘못 설정된 브라우저를 한 번에 바로잡는다. 서버 저장이 성공한 뒤에만 주소를
   바꾸므로, 중간에 실패해도 이 브라우저의 데이터는 그대로 남고(이후 서버 값으로 덮어써지지 않음),
   시작 전에 현재 데이터를 JSON 파일로 먼저 내려받아 둔다. */
function offerFixMainUrl(){
  if(_fixUrlOffered)return;
  _fixUrlOffered=true;
  mw('<div class="mtit">⚠ 메인 데이터 주소가 잘못 설정되어 있습니다</div>'
    +'<div style="font-size:12px;color:var(--tx-second);line-height:1.8;margin-bottom:12px">'
    +'이 브라우저의 "Sheets 설정" 주소가 교육 관리 메인 데이터용이 아닌 다른 서버(사전학습/신청서)로 되어 있어, 입력한 데이터가 서버에 저장되지 않고 이 브라우저에만 남아 있습니다. 다른 PC·브라우저에서는 이 데이터가 보이지 않습니다.<br><br>'
    +'아래 버튼을 누르면 ① 현재 데이터를 JSON 파일로 먼저 내려받고 ② 지금 화면의 데이터를 올바른 메인 서버에 저장한 뒤 ③ 주소를 바로잡습니다. <b>서버에 있던 기존 메인 데이터는 지금 화면의 데이터로 덮어써집니다.</b></div>'
    +'<div class="mfoot"><button class="btn sm" onclick="cm()">나중에</button><button class="btn sm pri" onclick="fixMainUrl()">백업 후 서버에 저장하고 주소 바로잡기</button></div>');
}
function fixMainUrl(){
  var snap={};FIELDS.forEach(function(f){snap[f]=S[f];});
  try{
    var d=new Date(),p=function(n){return String(n).padStart(2,'0');};
    var a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([JSON.stringify(snap,null,2)],{type:'application/json'}));
    a.download='edu_backup_'+d.getFullYear()+p(d.getMonth()+1)+p(d.getDate())+'_'+p(d.getHours())+p(d.getMinutes())+'.json';
    document.body.appendChild(a);a.click();document.body.removeChild(a);
  }catch(e){}
  var body={action:'save'};FIELDS.forEach(function(f){body[f]=S[f];});
  authedPost(DEFAULT_SHEETS_URL,body)
    .then(function(r){return r.json();})
    .then(function(data){
      if(data.error)throw new Error(data.error);
      setSheetsUrl(DEFAULT_SHEETS_URL);_mainUrlWrong=false;_fixUrlOffered=false;
      saveCache();cm();
      alert('완료했습니다. 현재 데이터를 메인 서버에 저장하고 주소를 바로잡았습니다.');
      loadFromSheets(function(){renderAll();});
    })
    .catch(function(err){alert('서버 저장에 실패했습니다: '+err.message+'\n주소와 이 브라우저의 데이터는 그대로입니다. 잠시 후 다시 시도해주세요.');});
}

/* ═══════════════════════════════════════════
   모달 헬퍼
═══════════════════════════════════════════ */
/* 모달 바깥(배경) 클릭으로는 닫히지 않는다 — 각 모달 하단의 "닫기" 버튼(cm())으로만 닫을 수 있다 */
function mw(inner,wide){document.getElementById('mc').innerHTML='<div class="mover"><div class="modal'+(wide?' wide':'')+'">'+inner+'</div></div>';}
function cm(){document.getElementById('mc').innerHTML='';}

/* ═══════════════════════════════════════════
   테마
═══════════════════════════════════════════ */
function initTheme(){
  var saved=localStorage.getItem('edu_theme')||'light';
  document.documentElement.setAttribute('data-theme',saved);
  var btn=document.getElementById('themeToggle');
  if(btn)btn.textContent=saved==='dark'?'🌙':'☀️';
}
function toggleTheme(){
  var cur=document.documentElement.getAttribute('data-theme')||'dark';
  var next=cur==='dark'?'light':'dark';
  document.documentElement.setAttribute('data-theme',next);
  localStorage.setItem('edu_theme',next);
  var btn=document.getElementById('themeToggle');
  if(btn)btn.textContent=next==='dark'?'🌙':'☀️';
}

/* ── 바로가기 드롭다운 ── */
function toggleShortcut(e){e.stopPropagation();document.getElementById('shortcutMenu').classList.toggle('open');}
document.addEventListener('click',function(e){
  var wrap=document.getElementById('shortcutWrap');
  if(wrap&&!wrap.contains(e.target))document.getElementById('shortcutMenu').classList.remove('open');
});

/* ═══════════════════════════════════════════
   탭 전환
═══════════════════════════════════════════ */
var _activeTab='home';
/* 사이드바는 업무 흐름별로 묶여 있고, 한 항목 안에 서브탭이 있는 경우가 있다:
   대상자 이수 현황 = 이수 현황(trainee) | 사전학습·시험(prelearn), 이력·통계 = 이력(history) | 통계(stats).
   화면(view_*)과 렌더러는 예전 그대로 쓰고, 사이드바 강조와 서브탭 막대만 이 매핑으로 맞춘다. */
var NAV_OF_TAB={home:'home',apply:'apply',schedule:'schedule',trainee:'trainee',prelearn:'trainee',course:'course',history:'history',stats:'history'};
var SUBTAB_GROUPS={
  trainee:[{tab:'trainee',label:'이수 현황'},{tab:'prelearn',label:'사전학습 · 시험'}],
  records:[{tab:'history',label:'이력'},{tab:'stats',label:'통계 · 리포트'}]
};
function renderSubtabs(active){
  document.querySelectorAll('.subtabs').forEach(function(el){
    var items=SUBTAB_GROUPS[el.getAttribute('data-group')]||[];
    el.innerHTML=items.map(function(it){
      return '<button class="subtab'+(it.tab===active?' on':'')+'" onclick="switchTab(\''+it.tab+'\')">'+esc(it.label)+'</button>';
    }).join('');
  });
}
function switchTab(tab){
  _activeTab=tab;
  ['home','apply','schedule','trainee','course','history','prelearn','stats'].forEach(function(t){
    document.getElementById('view_'+t).style.display=(t===tab)?'flex':'none';
    var tools=document.getElementById('tools_'+t);
    if(tools)tools.style.display=(t===tab)?'flex':'none';
  });
  ['home','apply','schedule','trainee','course','history'].forEach(function(n){
    var el=document.getElementById('nav_'+n);
    if(el)el.className='nav-item'+(n===NAV_OF_TAB[tab]?' on':'');
  });
  renderSubtabs(tab);
  if(tab==='home')renderHomeTab();
  if(tab==='apply')renderApplyTab();
  if(tab==='schedule')renderScheduleTab();
  if(tab==='trainee')renderTraineeTab();
  if(tab==='course')renderCourseTab();
  if(tab==='history')renderHistoryTab();
  if(tab==='prelearn')renderPrelearnTab();
  if(tab==='stats')renderStatsTab();
}
/* 홈 탭 — 로그인 직후 보이는 대시보드. 인사말/오늘 날짜, 신청 현황 요약 카드,
   다가오는 교육 일정, 빠른 작업 바로가기로 구성한다. 데이터는 각 탭이 이미 쓰는
   APPS.list/S.visits/S.trainees를 그대로 재사용하고, 새 데이터를 만들지 않는다. */
function homeUserLabel(){
  try{
    var u=firebase.auth().currentUser;
    if(u&&u.email)return u.email.split('@')[0];
  }catch(e){}
  return '관리자';
}
/* 두 날짜(YYYY-MM-DD 또는 ISO 문자열) 사이의 경과 일수 — 시간대 영향을 줄이기 위해 정오 기준으로 비교한다 */
function daysBetween(fromStr,toStr){
  var a=new Date(String(fromStr).slice(0,10)+'T12:00:00');
  var b=new Date(String(toStr).slice(0,10)+'T12:00:00');
  return Math.round((b-a)/86400000);
}
/* 홈 화면 리마인더 — ① 3일 넘게 대기중인 신청, ② 7일 이내 방문인데 사전학습(자가학습)을
   완료·인증기준 충족하지 못한 대상자. 둘 다 없으면 빈 배열을 반환해 배너 자체를 숨긴다. */
function homeComputeReminders(){
  var out=[];
  var todayS=todayStr();
  if(typeof APPS!=='undefined'&&APPS.list){
    var stale=APPS.list.filter(function(a){return a.status==='pending'&&daysBetween(a.submittedAt||todayS,todayS)>=3;});
    if(stale.length)out.push({label:'3일 이상 대기중인 신청 '+stale.length+'건',tab:'apply'});
  }
  var soon=(S.visits||[]).filter(function(v){
    return v.status!=='done'&&v.status!=='cancelled'&&v.startDate>=todayS&&daysBetween(todayS,v.startDate)<=7;
  });
  if(soon.length&&typeof findPrelearnRecord==='function'){
    var notReady=soon.filter(function(v){
      var t=trainee(v.traineeId);
      var peq=t?primaryEquip(t):'';
      if(!peq)return false;
      var rec=findPrelearnRecord(t.name,t.org,t.id);
      var course=rec&&rec.courses&&rec.courses[peq];
      return !(course&&course.completedAt&&plCourseAllPassed(course,peq));
    });
    if(notReady.length)out.push({label:'7일 이내 방문 중 사전학습 미완료 '+notReady.length+'명',tab:'trainee'});
  }
  return out;
}
/* 홈 "오늘 처리할 일" — 관리자가 지금 손대야 하는 것만 모은 목록(신청 검토 대기, 승인 대기, 곧 시작하는 방문,
   사전학습 미완료). 항목을 누르면 해당 화면/대상자로 바로 이동한다. 없으면 "없음"을 보여준다. */
function homeComputeTodos(){
  var out=[];
  var todayS=todayStr();
  var pending=(typeof APPS!=='undefined'&&APPS.list)?APPS.list.filter(function(a){return a.status==='pending';}):[];
  if(pending.length)out.push({n:pending.length,cls:'',label:'검토 대기 중인 교육 신청',go:"switchTab('apply')"});
  // 모든 이수 항목을 채웠는데 아직 승인하지 않은 대상자 — 승인 대기
  var waiting=[];
  (S.trainees||[]).forEach(function(t){
    var eqs=traineeEquipments(t);if(!eqs.length)eqs=[''];
    eqs.forEach(function(eq){
      [1,2,3].forEach(function(lv){
        var pg=levelProgress(t.id,lv,eq);
        var ap=approvalOf(t.id,lv,eq);
        if(pg.total>0&&pg.pct===100&&!(ap&&ap.status==='approved'))waiting.push({t:t,lv:lv,eq:eq});
      });
    });
  });
  if(waiting.length){
    var w=waiting[0];
    out.push({n:waiting.length,cls:'red',label:'승인 대기: '+w.t.name+(w.eq?' ('+trainingEquipName(w.eq)+')':'')+' L'+w.lv+(waiting.length>1?' 외 '+(waiting.length-1)+'건':''),go:"switchTab('trainee');openTraineeDetail('"+esc(w.t.id)+"',"+w.lv+",'"+esc(w.eq)+"')"});
  }
  var soon=(S.visits||[]).filter(function(v){
    return v.status!=='done'&&v.status!=='cancelled'&&v.startDate>=todayS&&daysBetween(todayS,v.startDate)<=7;
  });
  if(soon.length)out.push({n:soon.length,cls:'blue',label:'7일 이내 시작하는 교육 방문',go:"switchTab('schedule')"});
  homeComputeReminders().forEach(function(r){
    if(/사전학습 미완료/.test(r.label)){var m=/(\d+)명/.exec(r.label);out.push({n:m?m[1]:'!',cls:'',label:r.label.replace(/\s*\d+명$/,''),go:"switchTab('"+r.tab+"')"});}
  });
  return out;
}
function renderHomeTab(){
  var wrap=document.getElementById('home_wrap');
  if(!wrap)return;
  var today=new Date();
  var dateLbl=today.getFullYear()+'년 '+(today.getMonth()+1)+'월 '+today.getDate()+'일';
  var todos=homeComputeTodos();
  var reminderBanner='<div class="home-todo"><div class="home-todo-title">📌 오늘 처리할 일</div>'
    +(todos.length
      ?todos.map(function(x){return '<div class="home-todo-item" onclick="'+x.go+'"><span class="pill '+x.cls+'">'+x.n+'</span><span>'+esc(x.label)+'</span></div>';}).join('')
      :'<div class="home-todo-empty">✅ 지금 처리할 일이 없습니다.</div>')
    +'</div>';

  var counts={pending:0,registered:0,rejected:0};
  var appTotal=(typeof APPS!=='undefined'&&APPS.list)?APPS.list.length:0;
  if(typeof APPS!=='undefined'&&APPS.list)APPS.list.forEach(function(a){if(counts[a.status]!==undefined)counts[a.status]++;});

  var cards='<div class="sum-card" style="cursor:pointer" onclick="switchTab(\'apply\')"><div class="sum-n">'+appTotal+'</div><div class="sum-l">전체 신청</div></div>'
    +'<div class="sum-card" style="cursor:pointer" onclick="switchTab(\'apply\')"><div class="sum-n" style="color:#e0a838">'+counts.pending+'</div><div class="sum-l">대기중</div></div>'
    +'<div class="sum-card" style="cursor:pointer" onclick="switchTab(\'apply\')"><div class="sum-n" style="color:#4ade9a">'+counts.registered+'</div><div class="sum-l">등록완료</div></div>'
    +'<div class="sum-card" style="cursor:pointer" onclick="switchTab(\'apply\')"><div class="sum-n" style="color:#e07070">'+counts.rejected+'</div><div class="sum-l">반려</div></div>';

  var todayStr0=todayStr();
  var upcoming=(S.visits||[]).filter(function(v){return (v.endDate||v.startDate)>=todayStr0&&v.status!=='cancelled';})
    .sort(function(a,b){return a.startDate<b.startDate?-1:1;}).slice(0,5);
  var schedRows=upcoming.length?upcoming.map(function(v){
    var t=trainee(v.traineeId)||{};
    var st=visitStatus(v.status);
    var d=pd(v.startDate);
    return '<div class="home-sched-row" style="cursor:pointer" onclick="switchTab(\'schedule\')">'
      +'<div class="home-sched-date"><div class="m">'+(d.getMonth()+1)+'월</div><div class="d">'+d.getDate()+'</div></div>'
      +'<div style="min-width:0;flex:1"><div style="font-size:12px;color:var(--tx-primary)">'+esc(t.name||'-')+' · '+(v.targetLevel===''||v.targetLevel==null?'-':lvLbl(v.targetLevel))+'</div>'
      +'<div style="font-size:11px;color:var(--tx-second)">'+esc(v.startDate)+' ~ '+esc(v.endDate||v.startDate)+'</div></div>'
      +'<span class="grpbadge" style="background:'+st.color+'">'+esc(st.label)+'</span>'
    +'</div>';
  }).join(''):'<div style="font-size:12px;color:var(--tx-dim);padding:8px 0">예정된 교육 일정이 없습니다.</div>';

  var levelDist=[0,0,0,0]; // index 0=미승인, 1~3=L1~L3
  (S.trainees||[]).forEach(function(t){levelDist[currentApprovedLevel(t.id)]++;});
  var traineeCard='<div class="home-card" style="cursor:pointer" onclick="switchTab(\'trainee\')">'
    +'<div class="home-card-title">대상자별 이수 현황</div>'
    +'<div class="home-mini-row"><span>전체 대상자</span><b>'+(S.trainees||[]).length+'명</b></div>'
    +[1,2,3].map(function(lv){return '<div class="home-mini-row"><span>L'+lv+' 승인</span><b>'+levelDist[lv]+'명</b></div>';}).join('')
  +'</div>';

  var recentAppr=(S.approvals||[]).filter(function(a){return a.status==='approved';})
    .sort(function(a,b){return (b.approvalDate||'')<(a.approvalDate||'')?-1:1;}).slice(0,4);
  var histRows=recentAppr.length?recentAppr.map(function(a){
    var t=trainee(a.traineeId)||{};
    return '<div class="home-mini-row"><span>'+esc(t.name||'(삭제된 대상자)')+' · '+lvLbl(a.level)+'</span><span style="color:var(--tx-second)">'+esc(a.approvalDate||'')+'</span></div>';
  }).join(''):'<div style="font-size:12px;color:var(--tx-dim);padding:8px 0">최근 이수 이력이 없습니다.</div>';
  var histCard='<div class="home-card" style="cursor:pointer" onclick="switchTab(\'history\')">'
    +'<div class="home-card-title">최근 이력 (Level 승인)</div>'+histRows+'</div>';

  var plCard;
  if(typeof getPrelearnSheetsUrl==='function'&&getPrelearnSheetsUrl()&&typeof PLA!=='undefined'){
    var allRows=plFlattenRows();
    var plCompleted=allRows.filter(function(x){return x.course.completedAt;}).length;
    var plAvgPct=allRows.length?Math.round(allRows.reduce(function(s,x){var total=plSectionsFor(x.eq).length;return s+(total?plPassedCount(x.course,x.eq)/total:0);},0)/allRows.length*100):0;
    plCard='<div class="home-card" style="cursor:pointer" onclick="switchTab(\'prelearn\')">'
      +'<div class="home-card-title">사전학습 현황</div>'
      +'<div class="home-mini-row"><span>전체 학습자</span><b>'+PLA.list.length+'명</b></div>'
      +'<div class="home-mini-row"><span>과정 완료(설비별)</span><b>'+plCompleted+'건</b></div>'
      +'<div class="home-mini-row"><span>평균 진행률</span><b>'+plAvgPct+'%</b></div>'
    +'</div>';
  }else{
    plCard='<div class="home-card" style="cursor:pointer" onclick="switchTab(\'prelearn\')">'
      +'<div class="home-card-title">사전학습 현황</div>'
      +'<div style="font-size:12px;color:var(--tx-dim);padding:8px 0">사전학습 Sheets가 연결되지 않았습니다.</div></div>';
  }

  var ym=todayStr().slice(0,7);
  var monthApps=(typeof APPS!=='undefined'&&APPS.list)?APPS.list.filter(function(a){return (a.submittedAt||'').slice(0,7)===ym;}).length:0;
  var doneVisits=(S.visits||[]).filter(function(v){return v.status==='done';});
  var monthDoneVisits=doneVisits.filter(function(v){return (v.endDate||'').slice(0,7)===ym;}).length;
  var avgVisitDays=doneVisits.length?Math.round(doneVisits.reduce(function(s,v){return s+(daysBetween(v.startDate,v.endDate)+1);},0)/doneVisits.length*10)/10:0;
  var statsCard='<div class="home-card" style="cursor:pointer" onclick="switchTab(\'stats\')">'
    +'<div class="home-card-title">이번달 하이라이트</div>'
    +'<div class="home-mini-row"><span>이번달 신청</span><b>'+monthApps+'건</b></div>'
    +'<div class="home-mini-row"><span>이번달 완료 방문</span><b>'+monthDoneVisits+'건</b></div>'
    +'<div class="home-mini-row"><span>방문 평균 소요일</span><b>'+avgVisitDays+'일</b></div>'
  +'</div>';

  wrap.innerHTML='<div class="home-greet">안녕하세요, '+esc(homeUserLabel())+'님</div>'
    +'<div class="home-greet-sub">'+dateLbl+' · 대기중인 신청 '+counts.pending+'건이 있습니다</div>'
    +reminderBanner
    +'<div class="sum-row" style="margin-top:16px">'+cards+'</div>'
    +'<div class="home-grid">'
      +'<div class="home-card"><div class="home-card-title">다가오는 교육 일정</div>'+schedRows+'</div>'
      +'<div class="home-card"><div class="home-card-title">빠른 작업</div>'
        +'<div style="display:flex;gap:8px;margin-bottom:6px">'
          +'<div class="home-quick-btn" style="flex:1;margin-bottom:0" onclick="openApplyLinkInfo()">🔗 신청서 링크 복사</div>'
          +'<div class="home-quick-btn" style="flex:1;margin-bottom:0" onclick="previewApplyForm()">👀 신청서 미리보기</div>'
        +'</div>'
        +'<div class="home-quick-btn" onclick="switchTab(\'schedule\');openVisitModal(null)">📅 교육 방문 등록</div>'
        +'<div class="home-quick-btn" onclick="switchTab(\'course\')" style="margin-bottom:0">📚 교육 자료 보기</div>'
      +'</div>'
    +'</div>'
    +'<div class="home-grid-3">'+traineeCard+histCard+plCard+statsCard+'</div>';
  applyAdminModeUI();
}
/* 상단 대상자 검색 — 이름·소속·이메일 일부만 쳐도 바로 그 대상자의 이수 현황으로 이동한다 */
function globalSearchInput(v){
  var box=document.getElementById('gsResults');
  if(!box)return;
  var q=String(v||'').trim().toLowerCase();
  if(!q){box.style.display='none';return;}
  var hits=(S.trainees||[]).filter(function(t){
    return String(t.name||'').toLowerCase().indexOf(q)>=0||String(t.org||'').toLowerCase().indexOf(q)>=0||String(t.email||'').toLowerCase().indexOf(q)>=0;
  }).slice(0,8);
  box.innerHTML=hits.length
    ?hits.map(function(t){
      var cur=currentApprovedLevel(t.id);
      return '<div class="gs-item" onclick="globalSearchGo(\''+esc(t.id)+'\')"><span><b>'+esc(t.name||'')+'</b> <span class="sub">'+esc(t.org||'')+'</span></span><span class="sub">'+(cur>=1?'L'+cur+' 승인':'미승인')+'</span></div>';
    }).join('')
    :'<div class="gs-empty">일치하는 대상자가 없습니다.</div>';
  box.style.display='block';
}
function globalSearchGo(id){
  var box=document.getElementById('gsResults');if(box)box.style.display='none';
  var inp=document.getElementById('globalSearch');if(inp)inp.value='';
  switchTab('trainee');
  openTraineeDetail(id);
}
document.addEventListener('click',function(e){
  var box=document.getElementById('gsResults');
  if(box&&!e.target.closest('.gs-wrap'))box.style.display='none';
});

function renderAll(){
  if(_activeTab==='home')renderHomeTab();
  if(_activeTab==='apply')renderApplyTab();
  renderScheduleTab();
  if(_activeTab==='trainee')renderTraineeTab();
  if(_activeTab==='course')renderCourseTab();
  if(_activeTab==='history')renderHistoryTab();
  if(_activeTab==='prelearn')renderPrelearnTab();
  if(_activeTab==='stats')renderStatsTab();
}

/* ═══════════════════════════════════════════
   시작
═══════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded',function(){
  initTheme();
  applyAdminModeUI();
});

/* 로그인(auth.js의 onAuthStateChanged)이 @intekplus.com 계정을 확인한 뒤에만 호출된다.
   인증 확인 전에 데이터를 불러오면 아직 게이트되지 않은 화면에 잠깐이라도 데이터가
   그려지거나, 백엔드가 idToken 없는 요청을 거부하는 시점에 빈 화면이 뜰 수 있어서
   기존 DOMContentLoaded 핸들러에서 이 부분만 분리했다. */
function startApp(){
  loadData();
  switchTab('home');
  loadFromSheets(function(){renderAll();});
  loadApplications(function(){renderAll();});
  // 대상자별 이수 현황(사전학습 연동 표시)에서 쓸 수 있도록 활성 탭과 무관하게 미리 불러온다
  if(typeof loadPrelearn==='function')loadPrelearn(function(){renderAll();});
  (function bgRefresh(){
    var url=getSheetsUrl();
    if(!url||location.protocol==='file:')return;
    setInterval(function(){
      var mc=document.getElementById('mc');
      if(mc&&mc.innerHTML&&mc.innerHTML.length>0)return;
      loadFromSheets(function(){renderAll();});
      loadApplications(function(){renderAll();});
    },5*60*1000);
  })();
}
