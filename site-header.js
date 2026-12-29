/* ═══════════════════════════════════════════
   공용 상단 헤더 (메인 · 사전학습 · 필기평가 · 교육 자료 · 뷰어 공통)
   — <body> 맨 앞에 헤더를 끼워 넣는다. 언어가 바뀌면 i18n.js의 setLang이 onSiteLang을 불러 다시 그린다.
   오른쪽 영역(#shRight)은 비워 두고, edu-auth.js 가 언어·로그인·관리자 버튼을 채운다.
═══════════════════════════════════════════ */
var SH_I18N={
  ko:{course:'내 과정',brand:'BU2 교육센터',intro:'교육 소개',apply:'교육 신청',prelearn:'사전학습',exam:'필기평가',materials:'교육 자료',contact:'문의',help:'도움이 필요하세요?',helpP:'자주 묻는 질문을 보거나 교육 담당자에게 문의하세요.',helpBtn:'문의하기',dept:'BU2 기술운영1그룹 교육 담당',faq:'자주 묻는 질문'},
  en:{course:'My Courses',brand:'BU2 Training Center',intro:'About',apply:'Apply',prelearn:'Pre-Learning',exam:'Written Exam',materials:'Materials',contact:'Contact',help:'Need help?',helpP:'Check the FAQ or send a question to the training coordinator.',helpBtn:'Contact us',dept:'BU2 Technical Operations Group 1, Training',faq:'FAQ'},
  'zh-CN':{course:'我的课程',brand:'BU2 培训中心',intro:'培训介绍',apply:'培训申请',prelearn:'预学习',exam:'笔试评估',materials:'培训资料',contact:'咨询',help:'需要帮助吗？',helpP:'查看常见问题，或向培训负责人咨询。',helpBtn:'咨询',dept:'BU2 技术运营1组 培训负责',faq:'常见问题'},
  'zh-TW':{course:'我的課程',brand:'BU2 培訓中心',intro:'培訓介紹',apply:'培訓申請',prelearn:'事前學習',exam:'筆試評估',materials:'教育資料',contact:'諮詢',help:'需要協助嗎？',helpP:'查看常見問題，或向教育負責人諮詢。',helpBtn:'諮詢',dept:'BU2 技術營運1組 教育負責',faq:'常見問題'},
  ja:{course:'マイコース',brand:'BU2 教育センター',intro:'教育紹介',apply:'教育申込',prelearn:'事前学習',exam:'筆記試験',materials:'教育資料',contact:'お問い合わせ',help:'お困りですか？',helpP:'よくある質問を見るか、教育担当者にお問い合わせください。',helpBtn:'お問い合わせ',dept:'BU2 技術運営1グループ 教育担当',faq:'よくある質問'},
  vi:{course:'Khóa học của tôi',brand:'Trung tâm đào tạo BU2',intro:'Giới thiệu',apply:'Đăng ký',prelearn:'Học trước',exam:'Thi viết',materials:'Tài liệu',contact:'Liên hệ',help:'Cần hỗ trợ?',helpP:'Xem câu hỏi thường gặp hoặc gửi câu hỏi cho người phụ trách đào tạo.',helpBtn:'Liên hệ',dept:'BU2 Technical Operations Group 1, Đào tạo',faq:'Câu hỏi thường gặp'}
};
function shT(k){var l=(typeof getLang==='function')?getLang():'ko';return ((SH_I18N[l]||SH_I18N.ko)[k])||SH_I18N.ko[k]||k;}
function shFile(){var f=location.pathname.split('/').pop();return f||'index.html';}
function renderSiteHeader(){
  var f=shFile();
  /* 교육 신청은 없앴다(회원가입·승인으로 대체). lock 메뉴는 로그인해야 보인다(body.e-in) */
  var items=[
    {k:'intro',href:'about.html',on:f==='about.html'},
    /* 사전학습과 필기평가는 한 과정의 단계라 「내 과정」 하나로 묶었다(Coursera·사내 LMS 의 과정 = 단원 + 마지막 시험) */
    {k:'course',href:'prelearn.html',on:f==='prelearn.html'||f==='exam.html',lock:true},
    {k:'materials',href:'materials.html',on:f==='materials.html'||f==='viewer.html',lock:true},
    {k:'contact',href:'help.html',on:f==='help.html'}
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
  renderSiteFooter();
}
/* 공용 바닥글: 「도움이 필요하세요?」 띠 + 회사·부서 줄. 뷰어처럼 꽉 찬 화면은 body.no-foot 로 뺀다 */
function renderSiteFooter(){
  if(document.body.classList.contains('no-foot'))return;
  var f=shFile(),el=document.getElementById('siteFooter');
  if(!el){el=document.createElement('footer');el.id='siteFooter';el.className='sf';document.body.appendChild(el);}
  var help=f==='help.html'?'':'<div class="sf-help"><div><b>'+shT('help')+'</b><span>'+shT('helpP')+'</span></div>'
    +'<a class="e-btn" href="help.html">'+shT('helpBtn')+'</a></div>';
  el.innerHTML='<div class="e-wrap">'+help
    +'<div class="sf-row"><div class="sf-brand"><img src="Images/intekplus-logo.png" alt="INTEK PLUS"><span>'+shT('dept')+'</span></div>'
    +'<nav class="sf-links"><a href="about.html">'+shT('intro')+'</a><a href="help.html#faq">'+shT('faq')+'</a><a href="help.html#ask">'+shT('contact')+'</a></nav>'
    +'<div class="sf-copy">&copy; '+new Date().getFullYear()+' INTEKPLUS</div></div></div>';
}
window.onSiteLang=renderSiteHeader;
document.addEventListener('DOMContentLoaded',renderSiteHeader);
