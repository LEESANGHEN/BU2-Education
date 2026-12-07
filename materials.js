/* ═══════════════════════════════════════════
   📚 교육 자료 (학습자용 공개 페이지)
   — 관리자 앱의 "교육 자료 보기"와 같은 슬라이드·음성 자료(course-materials.js)를 로그인 없이 열람한다.
     설비를 고르면 L1·L2·L3 모듈별로 자료가 있는 항목만 열 수 있고, 없는 항목은 "준비중"으로 표시한다.
═══════════════════════════════════════════ */
var MT_I18N={
  ko:{title:'📚 교육 자료',pick:'설비를 선택하세요',empty:'이 설비의 교육 자료가 아직 준비되지 않았습니다.',open:'열기',soon:'준비중',slides:'장',
      intro:'모듈을 선택하면 슬라이드와 음성 설명으로 학습할 수 있습니다. 언어는 오른쪽 위에서 바꿀 수 있습니다.'},
  en:{title:'📚 Training Materials',pick:'Select equipment',empty:'Materials for this equipment are not ready yet.',open:'Open',soon:'Coming soon',slides:' slides',
      intro:'Choose a module to study with slides and audio narration. You can change the language at the top right.'},
  'zh-CN':{title:'📚 培训资料',pick:'请选择设备',empty:'该设备的培训资料尚未准备好。',open:'打开',soon:'准备中',slides:'张',
      intro:'选择模块即可通过幻灯片和语音讲解学习。可在右上角切换语言。'},
  'zh-TW':{title:'📚 教育資料',pick:'請選擇設備',empty:'該設備的教育資料尚未準備好。',open:'開啟',soon:'準備中',slides:'張',
      intro:'選擇模組即可透過投影片和語音說明學習。可在右上角切換語言。'},
  ja:{title:'📚 教育資料',pick:'設備を選択してください',empty:'この設備の教育資料はまだ準備されていません。',open:'開く',soon:'準備中',slides:'枚',
      intro:'モジュールを選ぶと、スライドと音声解説で学習できます。言語は右上で切り替えられます。'},
  vi:{title:'📚 Tài liệu đào tạo',pick:'Chọn thiết bị',empty:'Tài liệu đào tạo cho thiết bị này chưa sẵn sàng.',open:'Mở',soon:'Sắp có',slides:' slide',
      intro:'Chọn một module để học bằng slide và thuyết minh âm thanh. Bạn có thể đổi ngôn ngữ ở góc trên bên phải.'}
};
function mt(key){var l=getLang();return (MT_I18N[l]&&MT_I18N[l][key]!==undefined)?MT_I18N[l][key]:MT_I18N.en[key];}

var MT={equip:null};

/* course-materials.js의 뷰어가 쓰는 모달 헬퍼 — 관리자 앱(app.js)과 같은 방식으로 #mc에 그린다 */
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function mw(inner,wide){document.getElementById('mc').innerHTML='<div class="mover"><div class="modal'+(wide?' wide':'')+'">'+inner+'</div></div>';}
function cm(){document.getElementById('mc').innerHTML='';}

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
function changeLang(v){setLang(v);renderMaterials();}

/* 자료가 하나라도 있는 설비 목록(등록 순서: smtv → nbga → qpm) */
function mtEquipments(){
  var found={};
  Object.keys(COURSE_MATERIALS).forEach(function(code){
    Object.keys(COURSE_MATERIALS[code]).forEach(function(eq){found[eq]=1;});
  });
  return Object.keys(CM_EQUIP_LABEL).filter(function(eq){return found[eq];});
}

function renderMaterials(){
  document.getElementById('pageTitle').textContent=mt('title');
  document.title=mt('title').replace(/^\S+\s/,'');
  var eqs=mtEquipments();
  if(!MT.equip||eqs.indexOf(MT.equip)<0)MT.equip=eqs[0]||null;
  var root=document.getElementById('mtRoot');
  if(!MT.equip){root.innerHTML='<div class="apf-card pl-gate"><div class="apf-warn">'+esc(mt('empty'))+'</div></div>';return;}

  var tabs='<div class="subtabs" style="padding:0 0 12px">'+eqs.map(function(eq){
    return '<button class="subtab'+(eq===MT.equip?' on':'')+'" onclick="mtPick(\''+esc(eq)+'\')">'+esc(CM_EQUIP_LABEL[eq])+'</button>';
  }).join('')+'</div>';

  // 모듈을 L1/L2/L3 그룹으로 나눈다 — 자료는 모듈 id로 연결하고(코드가 바뀌어도 안 틀어지게), 레벨·이름은 data.js 기본 정의를 쓴다.
  // md_h(기초 트러블슈팅)는 현재 커리큘럼에서 빠져 있어 목록에 넣지 않는다.
  var MT_MODULE_IDS=['md_a','md_b','md_c','md_d','md_e','md_f','md_g','md_i','md_j','md_k','md_l','md_m'];
  var groups=[1,2,3].map(function(lv){
    var mods=MT_MODULE_IDS.map(function(id){return DEF_MODULES.find(function(x){return x.id===id;});}).filter(function(m){return m&&lvNorm(m.level)===lv;});
    var cards=mods.map(function(m){
      var key=cmMaterialKey(m);
      var mat=COURSE_MATERIALS[key]&&COURSE_MATERIALS[key][MT.equip];
      var title=mat?(_cmTitle(mat)||m.name):m.name;
      if(!mat){
        return '<div class="apf-card" style="margin:0;opacity:.55"><div style="font-weight:700;font-size:13px">'+esc(title)+'</div>'
          +'<div style="font-size:11.5px;color:var(--tx-second);margin-top:6px">'+esc(mt('soon'))+'</div></div>';
      }
      return '<div class="apf-card" style="margin:0;cursor:pointer" onclick="openMaterialViewer(\''+esc(key)+'\',\''+esc(MT.equip)+'\')">'
        +'<div style="font-weight:700;font-size:13px">'+esc(title)+'</div>'
        +'<div style="font-size:11.5px;color:var(--tx-second);margin-top:6px">'+mat.slides.length+esc(mt('slides'))+'</div>'
        +'<button class="btn sm pri" style="margin-top:8px">'+esc(mt('open'))+'</button></div>';
    }).join('');
    return '<div style="margin-top:16px"><div style="font-size:13px;font-weight:700;margin-bottom:8px">L'+lv+'</div>'
      +'<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px">'+cards+'</div></div>';
  }).join('');

  root.innerHTML='<div class="apf-card" style="max-width:980px;margin:0 auto">'
    +'<div style="font-size:12px;color:var(--tx-second);line-height:1.7;margin-bottom:12px">'+esc(mt('intro'))+'</div>'
    +tabs+groups
  +'</div>';
}
function mtPick(eq){MT.equip=eq;renderMaterials();}

/* 뷰어가 닫힐 때 호출하는 cm()이 #mc를 비우므로 별도 처리는 필요 없다. 설비 지정 링크(?eq=)를 지원한다 */
document.addEventListener('DOMContentLoaded',function(){
  initTheme();
  renderLangSelect();
  var eq=new URLSearchParams(location.search).get('eq');
  if(eq)MT.equip=eq;
  renderMaterials();
});
