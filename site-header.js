/* ═══════════════════════════════════════════
   공용 상단 헤더 (메인 · 사전학습 · 필기평가 · 교육 자료 · 뷰어 공통)
   — <body> 맨 앞에 헤더를 끼워 넣는다. 언어가 바뀌면 i18n.js의 setLang이 onSiteLang을 불러 다시 그린다.
   오른쪽 영역(#shRight)은 비워 두고, edu-auth.js 가 언어·로그인·관리자 버튼을 채운다.
═══════════════════════════════════════════ */
var SH_I18N={
  ko:{brand:'BU2 교육센터',intro:'교육 소개',apply:'교육 신청',prelearn:'사전학습',exam:'필기평가',materials:'교육 자료',contact:'문의'},
  en:{brand:'BU2 Training Center',intro:'About',apply:'Apply',prelearn:'Pre-Learning',exam:'Written Exam',materials:'Materials',contact:'Contact'},
  'zh-CN':{brand:'BU2 培训中心',intro:'培训介绍',apply:'培训申请',prelearn:'预学习',exam:'笔试评估',materials:'培训资料',contact:'咨询'},
  'zh-TW':{brand:'BU2 培訓中心',intro:'培訓介紹',apply:'培訓申請',prelearn:'事前學習',exam:'筆試評估',materials:'教育資料',contact:'諮詢'},
  ja:{brand:'BU2 教育センター',intro:'教育紹介',apply:'教育申込',prelearn:'事前学習',exam:'筆記試験',materials:'教育資料',contact:'お問い合わせ'},
  vi:{brand:'Trung tâm đào tạo BU2',intro:'Giới thiệu',apply:'Đăng ký',prelearn:'Học trước',exam:'Thi viết',materials:'Tài liệu',contact:'Liên hệ'}
};
function shT(k){var l=(typeof getLang==='function')?getLang():'ko';return ((SH_I18N[l]||SH_I18N.ko)[k])||SH_I18N.ko[k]||k;}
function shFile(){var f=location.pathname.split('/').pop();return f||'index.html';}
function renderSiteHeader(){
  var f=shFile();
  /* 교육 신청은 없앴다(회원가입·승인으로 대체). lock 메뉴는 로그인해야 보인다(body.e-in) */
  var items=[
    {k:'intro',href:'index.html#intro',on:false},
    {k:'prelearn',href:'prelearn.html',on:f==='prelearn.html',lock:true},
    {k:'exam',href:'exam.html',on:f==='exam.html',lock:true},
    {k:'materials',href:'materials.html',on:f==='materials.html'||f==='viewer.html',lock:true},
    {k:'contact',href:'index.html#contact',on:false}
  ];
  var el=document.getElementById('siteHeader');
  if(!el){
    el=document.createElement('header');
    el.id='siteHeader';el.className='sh';
    document.body.insertBefore(el,document.body.firstChild);
  }
  var right=document.getElementById('shRight');
  var keep=right?right.innerHTML:'';
  el.innerHTML='<div class="sh-in">'
    +'<a class="sh-logo" href="index.html"><img src="Images/intekplus-logo.png" alt="INTEK PLUS"><span>'+shT('brand')+'</span></a>'
    +'<nav class="sh-nav">'+items.map(function(it){var c=(it.on?'on ':'')+(it.lock?'e-lock':'');return '<a href="'+it.href+'"'+(c.trim()?' class="'+c.trim()+'"':'')+'>'+shT(it.k)+'</a>';}).join('')+'</nav>'
    +'<div class="sh-right" id="shRight">'+keep+'</div>'
  +'</div>';
  if(typeof window.onSiteHeaderRendered==='function')window.onSiteHeaderRendered();
}
window.onSiteLang=renderSiteHeader;
document.addEventListener('DOMContentLoaded',renderSiteHeader);
