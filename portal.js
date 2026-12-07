/* ═══════════════════════════════════════════
   BU2 교육센터 — 학습자 포털 (index.html)
   누구나(로그인 없이) 볼 수 있는 화면: 교육 소개, 설비별 교육 과정, 교육 신청·사전학습·필기평가·교육 자료 바로가기.
   로그인은 선택이며, 관리자로 지정된 계정으로 로그인하면 "관리자 화면" 버튼이 나타난다.
═══════════════════════════════════════════ */
var PT_I18N={
ko:{
  side_intro:'교육 소개',
  s1a:'BU2 FCBGA Substrate 검사 장비',s1b:'설비 교육, 한 곳에서',s1p:'L1 · L2 · L3 단계별 교육과 방문 전 사전학습, 필기평가, 교육 자료를 한 곳에서 확인하세요.',s1c:'교육 소개 보기',
  s2a:'교육 신청',s2b:'교육 신청서 작성',s2p:'방문 최소 4주 전 제출을 권장합니다. 담당자 검토 후 사전학습 링크가 이메일로 발송됩니다.',s2c:'신청서 작성하기',
  s3a:'온라인 사전학습',s3b:'방문 전에 미리 학습하세요',s3p:'설비 구성, 검사 원리, 프로그램 조작을 슬라이드와 퀴즈로 학습합니다. 6개 언어를 지원합니다.',s3c:'사전학습 시작',
  coursesT:'설비별 교육 과정',coursesP:'교육받으실 설비를 선택해 사전학습, 필기평가, 교육 자료를 이용하세요.',
  tagPre:'사전학습',tagExam:'필기평가',tagMat:'교육 자료',soon:'준비중',btnPre:'사전학습',btnExam:'필기평가',btnMat:'교육 자료',
  levelsT:'교육 단계',levelsP:'교육은 L1 · L2 · L3 세 단계로 진행되며, 단계별 평가를 통과해야 다음 단계로 올라갑니다.',
  l1t:'기본 이해 및 기본 조작 (Operator)',l1d:'설비 구성과 검사 원리를 이해하고, 설비 기동·정지, 프로그램 조작, 기본 알람 확인과 리셋을 수행합니다. 필기평가와 실기평가로 확인합니다.',l1u:'교육 기간 4~7일',
  l2t:'독립 운영 및 기본 유지보수 (Field Engineer)',l2d:'정기 점검과 소모품 교체, 알람 원인 분석과 1차 조치, Recipe Vision Parameter 기본 수정을 독립적으로 수행합니다.',l2u:'교육 기간 2~3주',
  l3t:'전문 엔지니어 / 트레이너 (Technical Advanced Engineer)',l3d:'고급 트러블슈팅, 광학 모듈 튜닝, 신규 Recipe 개발과 근본원인 분석, 다른 엔지니어 교육까지 수행합니다.',l3u:'방문 3주 이상 · 귀임 후 3개월 Follow-Up',
  stepsT:'교육 진행 절차',stepsP:'신청부터 이수증 발급까지 다섯 단계로 진행됩니다.',
  st1:'교육 신청',st1d:'신청서를 작성해 제출합니다.',st2:'검토·등록',st2d:'담당자 검토 후 사전학습 링크가 이메일로 발송됩니다.',st3:'사전학습',st3d:'온라인으로 학습하고 퀴즈를 풉니다.',st4:'방문 교육·평가',st4d:'본사에서 교육을 받고 필기·실기평가를 봅니다.',st5:'이수증',st5d:'단계 승인 후 이수증이 발급됩니다.',
  contactT:'교육 문의',contactP:'신청 일정, 사전학습 링크, 평가 결과 등은 BU2 기술운영1그룹 교육 담당자에게 문의해 주세요.',contactC:'교육 신청하기',
  foot:'BU2 기술운영1그룹 · 교육 담당',
  login:'로그인',logout:'로그아웃',admin:'관리자 화면',roleAdmin:'관리자',roleLearner:'학습자'
},
en:{
  side_intro:'About',
  s1a:'BU2 FCBGA Substrate Inspection Equipment',s1b:'Equipment training, all in one place',s1p:'Check L1 · L2 · L3 training, pre-learning, written exams, and materials in one place.',s1c:'About the training',
  s2a:'Apply',s2b:'Training application form',s2p:'We recommend submitting at least 4 weeks before your visit. After review, a pre-learning link is sent by email.',s2c:'Fill in the form',
  s3a:'Online Pre-Learning',s3b:'Learn before your visit',s3p:'Study equipment layout, inspection principle, and software operation with slides and quizzes. Six languages supported.',s3c:'Start pre-learning',
  coursesT:'Training by equipment',coursesP:'Choose your equipment to use pre-learning, the written exam, and training materials.',
  tagPre:'Pre-Learning',tagExam:'Written Exam',tagMat:'Materials',soon:'Coming soon',btnPre:'Pre-Learning',btnExam:'Exam',btnMat:'Materials',
  levelsT:'Training levels',levelsP:'Training has three levels, L1 · L2 · L3. Pass each level\'s assessment to move up.',
  l1t:'Fundamentals & Basic Operation (Operator)',l1d:'Understand the equipment and inspection principle, start and stop the machine, operate the software, and check and reset basic alarms. Assessed by written and practical tests.',l1u:'Duration: 4–7 days',
  l2t:'Independent Operation & Basic Maintenance (Field Engineer)',l2d:'Independently perform periodic maintenance and consumable replacement, alarm cause analysis with first-line action, and basic Recipe Vision parameter changes.',l2u:'Duration: 2–3 weeks',
  l3t:'Technical Advanced Engineer / Trainer',l3d:'Advanced troubleshooting, optical module tuning, new Recipe development, root cause analysis, and training other engineers.',l3u:'3+ weeks on site · 3-month follow-up after return',
  stepsT:'How it works',stepsP:'Five steps from application to certificate.',
  st1:'Apply',st1d:'Fill in and submit the application form.',st2:'Review',st2d:'After review, a pre-learning link is emailed.',st3:'Pre-Learning',st3d:'Study online and take quizzes.',st4:'On-site training',st4d:'Train at HQ and take written and practical assessments.',st5:'Certificate',st5d:'A certificate is issued after level approval.',
  contactT:'Contact',contactP:'For schedules, pre-learning links, or results, please contact the BU2 Technical Operations Group 1 training coordinator.',contactC:'Apply for training',
  foot:'BU2 Technical Operations Group 1 · Training Coordinator',
  login:'Log in',logout:'Log out',admin:'Admin console',roleAdmin:'Admin',roleLearner:'Learner'
},
'zh-CN':{
  side_intro:'培训介绍',
  s1a:'BU2 FCBGA Substrate检测设备',s1b:'设备培训，一站式查看',s1p:'在一个页面查看L1 · L2 · L3分级培训、到访前预学习、笔试评估和培训资料。',s1c:'查看培训介绍',
  s2a:'培训申请',s2b:'填写培训申请书',s2p:'建议至少在到访前4周提交。负责人审核后，预学习链接将通过邮件发送。',s2c:'填写申请书',
  s3a:'在线预学习',s3b:'到访前先行学习',s3p:'通过幻灯片和测验学习设备构成、检测原理和软件操作。支持6种语言。',s3c:'开始预学习',
  coursesT:'按设备划分的培训课程',coursesP:'选择您要培训的设备，使用预学习、笔试评估和培训资料。',
  tagPre:'预学习',tagExam:'笔试评估',tagMat:'培训资料',soon:'准备中',btnPre:'预学习',btnExam:'笔试评估',btnMat:'培训资料',
  levelsT:'培训阶段',levelsP:'培训分为L1 · L2 · L3三个阶段，通过各阶段评估后方可进入下一阶段。',
  l1t:'基础理解与基本操作 (Operator)',l1d:'理解设备构成与检测原理，完成设备启动/停止、软件操作、基本报警确认与复位。通过笔试和实操评估确认。',l1u:'培训时间 4~7天',
  l2t:'独立运行与基础维护 (Field Engineer)',l2d:'独立完成定期检查与耗材更换、报警原因分析与一次处理、Recipe Vision参数的基本修改。',l2u:'培训时间 2~3周',
  l3t:'专业工程师 / 讲师 (Technical Advanced Engineer)',l3d:'高级故障排除、光学模块调校、新Recipe开发与根本原因分析，并能培训其他工程师。',l3u:'到访3周以上 · 返任后3个月跟踪确认',
  stepsT:'培训流程',stepsP:'从申请到颁发证书共五个步骤。',
  st1:'培训申请',st1d:'填写并提交申请书。',st2:'审核·登记',st2d:'负责人审核后，通过邮件发送预学习链接。',st3:'预学习',st3d:'在线学习并完成测验。',st4:'到访培训·评估',st4d:'在总部接受培训并参加笔试和实操评估。',st5:'结业证书',st5d:'阶段批准后颁发结业证书。',
  contactT:'培训咨询',contactP:'申请日程、预学习链接、评估结果等，请咨询BU2技术运营1组培训负责人。',contactC:'申请培训',
  foot:'BU2 技术运营1组 · 培训负责人',
  login:'登录',logout:'退出登录',admin:'管理员页面',roleAdmin:'管理员',roleLearner:'学员'
},
'zh-TW':{
  side_intro:'培訓介紹',
  s1a:'BU2 FCBGA Substrate檢測設備',s1b:'設備教育，一站式查看',s1p:'在同一處查看L1 · L2 · L3分級教育、到訪前事前學習、筆試評估及教育資料。',s1c:'查看教育介紹',
  s2a:'培訓申請',s2b:'填寫教育申請書',s2p:'建議至少在到訪前4週提交。負責人審核後，事前學習連結將以電子郵件寄出。',s2c:'填寫申請書',
  s3a:'線上事前學習',s3b:'到訪前先行學習',s3p:'透過投影片與測驗學習設備構成、檢測原理與軟體操作。支援6種語言。',s3c:'開始事前學習',
  coursesT:'依設備劃分的教育課程',coursesP:'選擇您要受訓的設備，使用事前學習、筆試評估與教育資料。',
  tagPre:'事前學習',tagExam:'筆試評估',tagMat:'教育資料',soon:'準備中',btnPre:'事前學習',btnExam:'筆試評估',btnMat:'教育資料',
  levelsT:'教育階段',levelsP:'教育分為L1 · L2 · L3三個階段，通過各階段評估後方可進入下一階段。',
  l1t:'基礎理解與基本操作 (Operator)',l1d:'理解設備構成與檢測原理，完成設備啟動/停止、軟體操作、基本警報確認與重設。以筆試與實作評估確認。',l1u:'教育時間 4~7天',
  l2t:'獨立運作與基礎維護 (Field Engineer)',l2d:'獨立完成定期檢查與耗材更換、警報原因分析與初步處置、Recipe Vision參數的基本修改。',l2u:'教育時間 2~3週',
  l3t:'專業工程師 / 講師 (Technical Advanced Engineer)',l3d:'高階故障排除、光學模組調校、新Recipe開發與根本原因分析，並能培訓其他工程師。',l3u:'到訪3週以上 · 返任後3個月追蹤確認',
  stepsT:'教育流程',stepsP:'從申請到核發證書共五個步驟。',
  st1:'教育申請',st1d:'填寫並提交申請書。',st2:'審核·登錄',st2d:'負責人審核後，以電子郵件寄出事前學習連結。',st3:'事前學習',st3d:'線上學習並完成測驗。',st4:'到訪教育·評估',st4d:'在總部接受教育並參加筆試與實作評估。',st5:'結業證書',st5d:'階段核准後核發結業證書。',
  contactT:'教育諮詢',contactP:'申請日程、事前學習連結、評估結果等，請洽BU2技術營運1組教育負責人。',contactC:'申請教育',
  foot:'BU2 技術營運1組 · 教育負責人',
  login:'登入',logout:'登出',admin:'管理員頁面',roleAdmin:'管理員',roleLearner:'學員'
},
ja:{
  side_intro:'教育紹介',
  s1a:'BU2 FCBGA Substrate検査装置',s1b:'設備教育をひとつの場所で',s1p:'L1 · L2 · L3の段階別教育、訪問前の事前学習、筆記試験、教育資料をまとめて確認できます。',s1c:'教育紹介を見る',
  s2a:'教育申込',s2b:'教育申込書の作成',s2p:'訪問の4週間前までの提出を推奨します。担当者の確認後、事前学習リンクがメールで送られます。',s2c:'申込書を作成',
  s3a:'オンライン事前学習',s3b:'訪問前に学習しましょう',s3p:'設備構成、検査原理、プログラム操作をスライドとクイズで学習します。6言語に対応しています。',s3c:'事前学習を始める',
  coursesT:'設備別の教育コース',coursesP:'受講する設備を選び、事前学習、筆記試験、教育資料をご利用ください。',
  tagPre:'事前学習',tagExam:'筆記試験',tagMat:'教育資料',soon:'準備中',btnPre:'事前学習',btnExam:'筆記試験',btnMat:'教育資料',
  levelsT:'教育段階',levelsP:'教育はL1 · L2 · L3の3段階で進み、各段階の評価に合格すると次の段階へ進めます。',
  l1t:'基礎理解と基本操作 (Operator)',l1d:'設備構成と検査原理を理解し、設備の起動・停止、プログラム操作、基本アラームの確認とリセットを行います。筆記評価と実技評価で確認します。',l1u:'教育期間 4~7日',
  l2t:'独立運用と基本保守 (Field Engineer)',l2d:'定期点検と消耗品交換、アラーム原因分析と一次対応、Recipe Visionパラメータの基本修正を独立して行います。',l2u:'教育期間 2~3週間',
  l3t:'専門エンジニア / トレーナー (Technical Advanced Engineer)',l3d:'高度なトラブルシューティング、光学モジュールのチューニング、新規Recipe開発と根本原因分析、他のエンジニアへの教育を行います。',l3u:'訪問3週間以上 · 帰任後3か月のフォローアップ',
  stepsT:'教育の流れ',stepsP:'申込から修了証の発行まで5つのステップで進みます。',
  st1:'教育申込',st1d:'申込書を作成して提出します。',st2:'確認・登録',st2d:'担当者の確認後、事前学習リンクがメールで送られます。',st3:'事前学習',st3d:'オンラインで学習しクイズに回答します。',st4:'訪問教育・評価',st4d:'本社で教育を受け、筆記・実技評価を受けます。',st5:'修了証',st5d:'段階の承認後に修了証が発行されます。',
  contactT:'教育のお問い合わせ',contactP:'申込日程、事前学習リンク、評価結果などは、BU2技術運営1グループの教育担当者までお問い合わせください。',contactC:'教育を申し込む',
  foot:'BU2 技術運営1グループ · 教育担当',
  login:'ログイン',logout:'ログアウト',admin:'管理者画面',roleAdmin:'管理者',roleLearner:'学習者'
},
vi:{
  side_intro:'Giới thiệu',
  s1a:'Thiết bị kiểm tra Substrate FCBGA BU2',s1b:'Đào tạo thiết bị, tất cả trong một',s1p:'Xem đào tạo theo cấp L1 · L2 · L3, học trước khi đến, thi viết và tài liệu ở cùng một nơi.',s1c:'Xem giới thiệu đào tạo',
  s2a:'Đăng ký đào tạo',s2b:'Điền đơn đăng ký đào tạo',s2p:'Nên nộp ít nhất 4 tuần trước chuyến thăm. Sau khi người phụ trách xem xét, liên kết học trước sẽ được gửi qua email.',s2c:'Điền đơn đăng ký',
  s3a:'Học trước trực tuyến',s3b:'Học trước khi đến',s3p:'Học cấu hình thiết bị, nguyên lý kiểm tra và thao tác phần mềm bằng slide và câu hỏi trắc nghiệm. Hỗ trợ 6 ngôn ngữ.',s3c:'Bắt đầu học trước',
  coursesT:'Khóa đào tạo theo thiết bị',coursesP:'Chọn thiết bị cần đào tạo để dùng học trước, thi viết và tài liệu đào tạo.',
  tagPre:'Học trước',tagExam:'Thi viết',tagMat:'Tài liệu',soon:'Sắp có',btnPre:'Học trước',btnExam:'Thi viết',btnMat:'Tài liệu',
  levelsT:'Các cấp đào tạo',levelsP:'Đào tạo gồm ba cấp L1 · L2 · L3; đạt đánh giá của từng cấp mới được lên cấp tiếp theo.',
  l1t:'Hiểu cơ bản và thao tác cơ bản (Operator)',l1d:'Hiểu cấu hình thiết bị và nguyên lý kiểm tra, khởi động/dừng thiết bị, thao tác phần mềm, xác nhận và reset alarm cơ bản. Đánh giá bằng bài thi viết và thực hành.',l1u:'Thời gian: 4~7 ngày',
  l2t:'Vận hành độc lập và bảo trì cơ bản (Field Engineer)',l2d:'Tự thực hiện kiểm tra định kỳ, thay vật tư tiêu hao, phân tích nguyên nhân alarm và xử lý ban đầu, chỉnh sửa cơ bản tham số Recipe Vision.',l2u:'Thời gian: 2~3 tuần',
  l3t:'Kỹ sư chuyên gia / Giảng viên (Technical Advanced Engineer)',l3d:'Xử lý sự cố nâng cao, tinh chỉnh module quang học, phát triển Recipe mới và phân tích nguyên nhân gốc, đào tạo các kỹ sư khác.',l3u:'Từ 3 tuần tại chỗ · theo dõi 3 tháng sau khi về nước',
  stepsT:'Quy trình đào tạo',stepsP:'Năm bước từ đăng ký đến cấp chứng nhận.',
  st1:'Đăng ký',st1d:'Điền và nộp đơn đăng ký.',st2:'Xét duyệt',st2d:'Sau khi xét duyệt, liên kết học trước được gửi qua email.',st3:'Học trước',st3d:'Học trực tuyến và làm bài trắc nghiệm.',st4:'Đào tạo tại chỗ',st4d:'Đào tạo tại trụ sở và làm bài đánh giá viết, thực hành.',st5:'Chứng nhận',st5d:'Cấp chứng nhận sau khi phê duyệt cấp độ.',
  contactT:'Liên hệ',contactP:'Về lịch trình, liên kết học trước hoặc kết quả đánh giá, vui lòng liên hệ người phụ trách đào tạo của BU2 Technical Operations Group 1.',contactC:'Đăng ký đào tạo',
  foot:'BU2 Technical Operations Group 1 · Phụ trách đào tạo',
  login:'Đăng nhập',logout:'Đăng xuất',admin:'Trang quản trị',roleAdmin:'Quản trị viên',roleLearner:'Học viên'
}
};
function ptx(k){var l=getLang();var d=PT_I18N[l]&&PT_I18N[l][k];return d!==undefined?d:PT_I18N.ko[k];}

/* auth.js가 로그인/가입 화면에서 쓰는 헬퍼 — 관리자 화면(app.js)에 있는 것을 포털용으로 최소한만 둔다 */
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function getApplySheetsUrl(){return SITE_APPLY_API;}

var PT_EQUIP=[
  {id:'smtv',name:'iSIS-SMTV',img:'Images/equip/smtv.webp',pre:true,exam:true,mat:true},
  {id:'nbga',name:'iSIS-NBGA',img:'Images/equip/nbga.webp',pre:true,exam:true,mat:true},
  {id:'qpm',name:'iSIS-QPM',img:'Images/equip/qpm.webp',pre:false,exam:false,mat:true},
  {id:'fcb3d',name:'iSIS-FCB3D',img:'Images/equip/fcb3d.webp',pre:false,exam:false,mat:false}
];
var PT_SLIDES=[
  {k:'s1',img:'Images/equip/smtv.webp',href:'#intro'},
  {k:'s2',img:'Images/equip/nbga.webp',href:'apply.html'},
  {k:'s3',img:'Images/equip/qpm.webp',href:'prelearn.html'}
];
var PT={idx:0,timer:null};

function ptCard(e){
  function tag(on,label){return '<span class="pt-tag'+(on?'':' off')+'">'+esc(label)+'</span>';}
  function btn(on,label,href){return on?'<a href="'+href+'">'+esc(label)+'</a>':'<a class="dis">'+esc(label)+'</a>';}
  var any=e.pre||e.exam||e.mat;
  return '<div class="pt-card">'
    +'<div class="pt-card-img"><img src="'+e.img+'" alt="'+esc(e.name)+'" loading="lazy"></div>'
    +'<div class="pt-card-bd"><h4>'+esc(e.name)+'</h4>'
      +'<div class="pt-tags">'+(any?(tag(e.pre,ptx('tagPre'))+tag(e.exam,ptx('tagExam'))+tag(e.mat,ptx('tagMat'))):tag(false,ptx('soon')))+'</div>'
      +'<div class="pt-card-act">'+btn(e.pre,ptx('btnPre'),'prelearn.html?eq='+e.id)+btn(e.exam,ptx('btnExam'),'exam.html?eq='+e.id)+btn(e.mat,ptx('btnMat'),'materials.html?eq='+e.id)+'</div>'
    +'</div></div>';
}

function renderPortal(){
  var root=document.getElementById('ptRoot');
  if(!root)return;
  var side=[
    {t:ptx('side_intro'),h:'#intro',first:true},{t:shT('apply'),h:'apply.html'},{t:shT('prelearn'),h:'prelearn.html'},{t:shT('exam'),h:'exam.html'},{t:shT('materials'),h:'materials.html'}
  ];
  var slides=PT_SLIDES.map(function(s,i){
    return '<div class="pt-slide'+(i===PT.idx?' on':'')+'">'
      +'<h2><small>'+esc(ptx(s.k+'a'))+'</small>'+esc(ptx(s.k+'b'))+'</h2>'
      +'<p>'+esc(ptx(s.k+'p'))+'</p>'
      +'<a class="pt-cta" href="'+s.href+'">'+esc(ptx(s.k+'c'))+'</a></div>';
  }).join('');
  var levels=[1,2,3].map(function(n){
    return '<div class="pt-level"><div class="pt-lv-no">L'+n+'</div><h4>'+esc(ptx('l'+n+'t'))+'</h4><p>'+esc(ptx('l'+n+'d'))+'</p><span class="dur">'+esc(ptx('l'+n+'u'))+'</span></div>';
  }).join('');
  var steps=[1,2,3,4,5].map(function(n){
    return '<div class="pt-step"><b>'+n+'</b><h5>'+esc(ptx('st'+n))+'</h5><p>'+esc(ptx('st'+n+'d'))+'</p></div>';
  }).join('');
  root.innerHTML=
    '<section class="pt-hero"><div class="pt-hero-in">'
      +'<div class="pt-side">'+side.map(function(x){return '<a'+(x.first?' class="first"':'')+' href="'+x.h+'">'+esc(x.t)+'</a>';}).join('')+'</div>'
      +'<div class="pt-slides">'+slides+'</div>'
      +'<div class="pt-art"><img id="ptArt" src="'+PT_SLIDES[PT.idx].img+'" alt=""></div>'
      +'<div class="pt-dots">'+PT_SLIDES.map(function(_,i){return '<button class="'+(i===PT.idx?'on':'')+'" onclick="ptGo('+i+')" aria-label="slide '+(i+1)+'"></button>';}).join('')+'</div>'
    +'</div></section>'
    +'<div class="pt-wrap">'
      +'<div class="pt-pills">'
        +'<a href="#intro">'+esc(ptx('side_intro'))+'</a><a href="apply.html">'+esc(shT('apply'))+'</a><a href="prelearn.html">'+esc(shT('prelearn'))+'</a>'
        +'<a href="exam.html">'+esc(shT('exam'))+'</a><a href="materials.html">'+esc(shT('materials'))+'</a><a href="#contact">'+esc(shT('contact'))+'</a>'
      +'</div>'
      +'<section class="pt-sec" id="courses"><div class="pt-sec-hd"><div><h3>'+esc(ptx('coursesT'))+'</h3><p>'+esc(ptx('coursesP'))+'</p></div></div>'
        +'<div class="pt-cards">'+PT_EQUIP.map(ptCard).join('')+'</div></section>'
      +'<section class="pt-sec" id="intro"><div class="pt-sec-hd"><div><h3>'+esc(ptx('levelsT'))+'</h3><p>'+esc(ptx('levelsP'))+'</p></div></div>'
        +'<div class="pt-levels">'+levels+'</div></section>'
      +'<section class="pt-sec"><div class="pt-sec-hd"><div><h3>'+esc(ptx('stepsT'))+'</h3><p>'+esc(ptx('stepsP'))+'</p></div></div>'
        +'<div class="pt-steps">'+steps+'</div></section>'
      +'<section class="pt-contact" id="contact"><div><h3>'+esc(ptx('contactT'))+'</h3><p>'+esc(ptx('contactP'))+'</p></div>'
        +'<a class="sh-btn pri" href="apply.html">'+esc(ptx('contactC'))+'</a></section>'
    +'</div>'
    +'<footer class="pt-foot"><div class="pt-wrap"><b>INTEKPLUS</b> · '+esc(ptx('foot'))+'</div></footer>';
  ptStartTimer();
}

function ptGo(i){
  PT.idx=i;
  var slides=document.querySelectorAll('.pt-slide'),dots=document.querySelectorAll('.pt-dots button');
  slides.forEach(function(s,k){s.classList.toggle('on',k===i);});
  dots.forEach(function(d,k){d.classList.toggle('on',k===i);});
  var art=document.getElementById('ptArt');
  if(art){art.style.opacity=0;setTimeout(function(){art.src=PT_SLIDES[i].img;art.style.opacity=1;},180);}
  ptStartTimer();
}
function ptStartTimer(){
  if(PT.timer)clearInterval(PT.timer);
  PT.timer=setInterval(function(){if(!document.hidden)ptGo((PT.idx+1)%PT_SLIDES.length);},6000);
}

/* ── 헤더 오른쪽: 언어 · 로그인/관리자 버튼 ── */
function ptRenderAuthArea(){
  var el=document.getElementById('shRight');
  if(!el)return;
  var langOpts=LANGS.map(function(l){return '<option value="'+l.id+'"'+(l.id===getLang()?' selected':'')+'>'+esc(l.label)+'</option>';}).join('');
  var u=(typeof AUTH_ROLE!=='undefined')?AUTH_ROLE:{user:null,admin:false};
  var showAdmin=(typeof REQUIRE_LOGIN!=='undefined'&&!REQUIRE_LOGIN)||u.admin; // 시연 모드에서는 누구나, 정식 운영에서는 관리자만
  var html='<select class="sh-lang" onchange="setLang(this.value)" aria-label="language">'+langOpts+'</select>';
  if(u.user){
    html+='<span class="sh-who" title="'+esc(u.email)+'">'+esc(u.email.split('@')[0])+'</span><span class="sh-role">'+esc(u.admin?ptx('roleAdmin'):ptx('roleLearner'))+'</span>';
  }
  if(showAdmin)html+='<a class="sh-btn pri" href="admin.html">'+esc(ptx('admin'))+'</a>';
  html+=u.user?'<button class="sh-btn" onclick="doLogout()">'+esc(ptx('logout'))+'</button>':'<button class="sh-btn'+(showAdmin?'':' pri')+'" onclick="openLogin()">'+esc(ptx('login'))+'</button>';
  el.innerHTML=html;
}
window.onAuthRole=function(){ptRenderAuthArea();};
window.onSiteHeaderRendered=ptRenderAuthArea;
(function(){
  var prev=window.onSiteLang;
  window.onSiteLang=function(l){if(prev)prev(l);renderPortal();ptRenderAuthArea();};
})();

document.addEventListener('DOMContentLoaded',function(){
  document.title=shT('brand');
  renderPortal();
  ptRenderAuthArea();
  var h=location.hash;if(h==='#login')openLogin();
});
