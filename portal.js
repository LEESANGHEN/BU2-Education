/* ═══════════════════════════════════════════
   BU2 교육센터 — 메인 (index.html)
   누구나 보는 화면: 교육 소개, 설비별 과정, 교육 단계, 진행 절차, 문의.
   사전학습 · 필기평가 · 교육 자료는 로그인한 사람만 들어간다(버튼을 누르면 로그인 창).
   메뉴는 머리글 하나만 둔다(예전 첫 화면 왼쪽 메뉴·알약 버튼 줄은 머리글과 겹쳐 뺐다).
═══════════════════════════════════════════ */
var PT_I18N={
ko:{
  eyebrow:'BU2 FCBGA Substrate 검사 장비',h1:'설비 교육을\n한 곳에서',lead:'L1, L2, L3 단계별 교육, 방문 전 사전학습, 필기평가, 교육 자료를 한 곳에서 이용하세요. 교육 자료는 승인된 교육생만 볼 수 있습니다.',
  ctaSignup:'교육생 회원가입',ctaLogin:'로그인',ctaMat:'교육 자료 보기',ctaPre:'사전학습 시작',
  coursesT:'설비별 교육 과정',coursesP:'교육받을 설비를 골라 사전학습, 필기평가, 교육 자료를 이용하세요.',
  tagPre:'사전학습',tagExam:'필기평가',tagMat:'교육 자료',btnPre:'사전학습',btnExam:'필기평가',btnMat:'교육 자료',
  levelsT:'교육 단계',levelsP:'교육은 L1, L2, L3 세 단계로 진행되며, 단계별 평가를 통과해야 다음 단계로 올라갑니다.',
  l1t:'기본 이해 및 기본 조작 (Operator)',l1d:'설비 구성과 검사 원리를 이해하고, 설비 기동·정지, 프로그램 조작, 기본 알람 확인과 리셋을 수행합니다. 필기평가와 실기평가로 확인합니다.',l1u:'교육 기간 4~7일',
  l2t:'독립 운영 및 기본 유지보수 (Field Engineer)',l2d:'정기 점검과 소모품 교체, 알람 원인 분석과 1차 조치, Recipe Vision Parameter 기본 수정을 독립적으로 수행합니다.',l2u:'교육 기간 2~3주',
  l3t:'전문 엔지니어 / 트레이너 (Technical Advanced Engineer)',l3d:'고급 트러블슈팅, 광학 모듈 튜닝, 신규 Recipe 개발과 근본원인 분석, 다른 엔지니어 교육까지 수행합니다.',l3u:'방문 3주 이상, 귀임 후 3개월 Follow-Up',
  stepsT:'교육 진행 절차',stepsP:'회원가입부터 이수증 발급까지 다섯 단계로 진행됩니다.',
  st1:'회원가입',st1d:'이름, 이메일, 소속을 적어 가입을 신청합니다.',st2:'승인',st2d:'교육 담당자가 확인하고 교육 기간을 정해 승인합니다.',st3:'사전학습',st3d:'로그인해 자료를 보고 퀴즈를 풉니다.',st4:'방문 교육·평가',st4d:'본사에서 교육을 받고 필기·실기평가를 봅니다.',st5:'이수증',st5d:'단계 승인 후 이수증이 발급됩니다.',
  contactT:'교육 문의',contactP:'교육 일정, 가입 승인, 평가 결과 등은 BU2 기술운영1그룹 교육 담당자에게 문의해 주세요.',
  foot:'BU2 기술운영1그룹 교육 담당',
  myT:'사전학습',myAll:'사전학습 전체 보기',btnCourse:'사전학습·필기평가',stepPre:'사전학습',stepExam:'필기평가',stepDone:'이수',secOf:'{0}/{1} 섹션',examLocked:'사전학습을 마치면 열립니다',preNeed:'정답률 {0}%, {1}문항 더 맞히면 필기평가가 열립니다',btnRetry:'다시 풀 섹션 보기',examReady:'응시할 수 있습니다',examBest:'최고 {0}%',doneOn:'{0} 이수',notYet:'아직',btnStart:'사전학습 시작',btnResume:'이어서 학습',btnExamGo:'필기평가 보기',btnResult:'결과 보기',daysLeft:'열람 기간 {0}일 남음',lastDay:'오늘이 열람 마지막 날입니다',
  statEq:'교육 설비',statLv:'단계별 과정',statLang:'화면 언어',more:'자세히 보기',pathMore:'단계별 평가 기준과 이수증 안내 보기'
},
en:{
  eyebrow:'BU2 FCBGA Substrate Inspection Equipment',h1:'Equipment training,\nall in one place',lead:'L1 · L2 · L3 training, pre-learning before your visit, written exams, and materials in one place. Materials are available to approved trainees only.',
  ctaSignup:'Sign up as trainee',ctaLogin:'Log in',ctaMat:'Open materials',ctaPre:'Start pre-learning',
  coursesT:'Training by equipment',coursesP:'Choose your equipment to use pre-learning, the written exam, and materials.',
  tagPre:'Pre-Learning',tagExam:'Written Exam',tagMat:'Materials',btnPre:'Pre-Learning',btnExam:'Exam',btnMat:'Materials',
  levelsT:'Training levels',levelsP:'Training has three levels, L1 · L2 · L3. Pass each level\'s assessment to move up.',
  l1t:'Fundamentals & Basic Operation (Operator)',l1d:'Understand the equipment and inspection principle, start and stop the machine, operate the software, and check and reset basic alarms. Assessed by written and practical tests.',l1u:'Duration: 4–7 days',
  l2t:'Independent Operation & Basic Maintenance (Field Engineer)',l2d:'Independently perform periodic maintenance and consumable replacement, alarm cause analysis with first-line action, and basic Recipe Vision parameter changes.',l2u:'Duration: 2–3 weeks',
  l3t:'Technical Advanced Engineer / Trainer',l3d:'Advanced troubleshooting, optical module tuning, new Recipe development, root cause analysis, and training other engineers.',l3u:'3+ weeks on site · 3-month follow-up after return',
  stepsT:'How it works',stepsP:'Five steps from sign-up to certificate.',
  st1:'Sign up',st1d:'Request access with your name, email, and organization.',st2:'Approval',st2d:'The coordinator reviews and approves your training period.',st3:'Pre-Learning',st3d:'Log in, study the materials, and take quizzes.',st4:'On-site training',st4d:'Train at HQ and take written and practical assessments.',st5:'Certificate',st5d:'A certificate is issued after level approval.',
  contactT:'Contact',contactP:'For schedules, sign-up approval, or results, please contact the BU2 Technical Operations Group 1 training coordinator.',
  foot:'BU2 Technical Operations Group 1 · Training Coordinator',
  myT:'Pre-Learning',myAll:'See all pre-learning',btnCourse:'Pre-learning & exam',stepPre:'Pre-learning',stepExam:'Written exam',stepDone:'Completed',secOf:'{0}/{1} sections',examLocked:'Opens when you finish pre-learning',preNeed:'{0}% correct so far, {1} more to open the written exam',btnRetry:'See sections to retake',examReady:'Ready to take',examBest:'Best {0}%',doneOn:'Completed {0}',notYet:'Not yet',btnStart:'Start pre-learning',btnResume:'Continue',btnExamGo:'Take the written exam',btnResult:'View results',daysLeft:'Days of access left: {0}',lastDay:'Today is the last day of your access',
  statEq:'Equipment',statLv:'Training levels',statLang:'Languages',more:'Learn more',pathMore:'See assessment criteria and certificates'
},
'zh-CN':{
  eyebrow:'BU2 FCBGA Substrate检测设备',h1:'设备培训\n一站式完成',lead:'L1 · L2 · L3分级培训、到访前预学习、笔试评估和培训资料集中在一处。培训资料仅限已获批准的学员查看。',
  ctaSignup:'学员注册',ctaLogin:'登录',ctaMat:'查看培训资料',ctaPre:'开始预学习',
  coursesT:'按设备划分的培训课程',coursesP:'选择您要培训的设备，使用预学习、笔试评估和培训资料。',
  tagPre:'预学习',tagExam:'笔试评估',tagMat:'培训资料',btnPre:'预学习',btnExam:'笔试评估',btnMat:'培训资料',
  levelsT:'培训阶段',levelsP:'培训分为L1 · L2 · L3三个阶段，通过各阶段评估后方可进入下一阶段。',
  l1t:'基础理解与基本操作 (Operator)',l1d:'理解设备构成与检测原理，完成设备启动/停止、软件操作、基本报警确认与复位。通过笔试和实操评估确认。',l1u:'培训时间 4~7天',
  l2t:'独立运行与基础维护 (Field Engineer)',l2d:'独立完成定期检查与耗材更换、报警原因分析与初步处理、Recipe Vision参数的基本修改。',l2u:'培训时间 2~3周',
  l3t:'专业工程师 / 讲师 (Technical Advanced Engineer)',l3d:'高级故障排除、光学模块调校、新Recipe开发与根本原因分析，并能培训其他工程师。',l3u:'到访3周以上 · 返任后3个月跟踪确认',
  stepsT:'培训流程',stepsP:'从注册到颁发证书共五个步骤。',
  st1:'注册',st1d:'填写姓名、邮箱和所属公司申请注册。',st2:'审批',st2d:'培训负责人审核并设定培训期间后批准。',st3:'预学习',st3d:'登录后学习资料并完成测验。',st4:'到访培训·评估',st4d:'在总部接受培训并参加笔试和实操评估。',st5:'结业证书',st5d:'阶段批准后颁发结业证书。',
  contactT:'培训咨询',contactP:'培训日程、注册审批、评估结果等，请咨询BU2技术运营1组培训负责人。',
  foot:'BU2 技术运营1组 · 培训负责人',
  myT:'预学习',myAll:'查看全部预学习',btnCourse:'预学习·笔试',stepPre:'预学习',stepExam:'笔试',stepDone:'结业',secOf:'{0}/{1} 节',examLocked:'完成预学习后开放',preNeed:'正确率 {0}%，再答对 {1} 题即可参加笔试',btnRetry:'查看需重测的小节',examReady:'可以参加',examBest:'最高 {0}%',doneOn:'{0} 结业',notYet:'尚未',btnStart:'开始预学习',btnResume:'继续学习',btnExamGo:'参加笔试',btnResult:'查看结果',daysLeft:'访问期限还剩 {0} 天',lastDay:'今天是访问期限的最后一天',
  statEq:'培训设备',statLv:'分阶段课程',statLang:'界面语言',more:'了解详情',pathMore:'查看各阶段评估标准与证书说明'
},
'zh-TW':{
  eyebrow:'BU2 FCBGA Substrate檢測設備',h1:'設備教育\n一站式完成',lead:'L1 · L2 · L3分級教育、到訪前事前學習、筆試評估與教育資料集中在一處。教育資料僅限已核准的學員查看。',
  ctaSignup:'學員註冊',ctaLogin:'登入',ctaMat:'查看教育資料',ctaPre:'開始事前學習',
  coursesT:'依設備劃分的教育課程',coursesP:'選擇您要受訓的設備，使用事前學習、筆試評估與教育資料。',
  tagPre:'事前學習',tagExam:'筆試評估',tagMat:'教育資料',btnPre:'事前學習',btnExam:'筆試評估',btnMat:'教育資料',
  levelsT:'教育階段',levelsP:'教育分為L1 · L2 · L3三個階段，通過各階段評估後方可進入下一階段。',
  l1t:'基礎理解與基本操作 (Operator)',l1d:'理解設備構成與檢測原理，完成設備啟動/停止、軟體操作、基本警報確認與重設。以筆試與實作評估確認。',l1u:'教育時間 4~7天',
  l2t:'獨立運作與基礎維護 (Field Engineer)',l2d:'獨立完成定期檢查與耗材更換、警報原因分析與初步處置、Recipe Vision參數的基本修改。',l2u:'教育時間 2~3週',
  l3t:'專業工程師 / 講師 (Technical Advanced Engineer)',l3d:'高階故障排除、光學模組調校、新Recipe開發與根本原因分析，並能培訓其他工程師。',l3u:'到訪3週以上 · 返任後3個月追蹤確認',
  stepsT:'教育流程',stepsP:'從註冊到核發證書共五個步驟。',
  st1:'註冊',st1d:'填寫姓名、電子郵件與所屬公司申請註冊。',st2:'核准',st2d:'教育負責人審核並設定教育期間後核准。',st3:'事前學習',st3d:'登入後學習資料並完成測驗。',st4:'到訪教育·評估',st4d:'在總部接受教育並參加筆試與實作評估。',st5:'結業證書',st5d:'階段核准後核發結業證書。',
  contactT:'教育諮詢',contactP:'教育日程、註冊核准、評估結果等，請洽BU2技術營運1組教育負責人。',
  foot:'BU2 技術營運1組 · 教育負責人',
  myT:'事前學習',myAll:'查看全部事前學習',btnCourse:'事前學習·筆試',stepPre:'事前學習',stepExam:'筆試',stepDone:'結業',secOf:'{0}/{1} 節',examLocked:'完成事前學習後開放',preNeed:'正確率 {0}%，再答對 {1} 題即可參加筆試',btnRetry:'查看需重測的小節',examReady:'可以應試',examBest:'最高 {0}%',doneOn:'{0} 結業',notYet:'尚未',btnStart:'開始事前學習',btnResume:'繼續學習',btnExamGo:'參加筆試',btnResult:'查看結果',daysLeft:'閱覽期限還剩 {0} 天',lastDay:'今天是閱覽期限的最後一天',
  statEq:'教育設備',statLv:'分階段課程',statLang:'介面語言',more:'了解詳情',pathMore:'查看各階段評估標準與證書說明'
},
ja:{
  eyebrow:'BU2 FCBGA Substrate検査装置',h1:'設備教育を\nひとつの場所で',lead:'L1 · L2 · L3の段階別教育、訪問前の事前学習、筆記試験、教育資料をまとめて利用できます。教育資料は承認された受講者のみ閲覧できます。',
  ctaSignup:'受講者の会員登録',ctaLogin:'ログイン',ctaMat:'教育資料を見る',ctaPre:'事前学習を始める',
  coursesT:'設備別の教育コース',coursesP:'受講する設備を選び、事前学習、筆記試験、教育資料をご利用ください。',
  tagPre:'事前学習',tagExam:'筆記試験',tagMat:'教育資料',btnPre:'事前学習',btnExam:'筆記試験',btnMat:'教育資料',
  levelsT:'教育段階',levelsP:'教育はL1 · L2 · L3の3段階で進み、各段階の評価に合格すると次の段階へ進めます。',
  l1t:'基礎理解と基本操作 (Operator)',l1d:'設備構成と検査原理を理解し、設備の起動・停止、プログラム操作、基本アラームの確認とリセットを行います。筆記試験と実技評価で確認します。',l1u:'教育期間 4~7日',
  l2t:'独立運用と基本保守 (Field Engineer)',l2d:'定期点検と消耗品交換、アラーム原因分析と一次対応、Recipe Visionパラメータの基本修正を独立して行います。',l2u:'教育期間 2~3週間',
  l3t:'専門エンジニア / トレーナー (Technical Advanced Engineer)',l3d:'高度なトラブルシューティング、光学モジュールのチューニング、新規Recipe開発と根本原因分析、他のエンジニアへの教育を行います。',l3u:'訪問3週間以上 · 帰任後3か月のフォローアップ',
  stepsT:'教育の流れ',stepsP:'会員登録から修了証の発行まで5つのステップで進みます。',
  st1:'会員登録',st1d:'氏名、メールアドレス、所属を入力して登録を申請します。',st2:'承認',st2d:'教育担当者が確認し、教育期間を決めて承認します。',st3:'事前学習',st3d:'ログインして資料を学習し、クイズに回答します。',st4:'訪問教育・評価',st4d:'本社で教育を受け、筆記・実技評価を受けます。',st5:'修了証',st5d:'段階の承認後に修了証が発行されます。',
  contactT:'教育のお問い合わせ',contactP:'教育日程、登録承認、評価結果などは、BU2技術運営1グループの教育担当者までお問い合わせください。',
  foot:'BU2 技術運営1グループ · 教育担当',
  myT:'事前学習',myAll:'事前学習をすべて見る',btnCourse:'事前学習・筆記試験',stepPre:'事前学習',stepExam:'筆記試験',stepDone:'修了',secOf:'{0}/{1} セクション',examLocked:'事前学習を終えると受験できます',preNeed:'正答率 {0}%、あと {1} 問正解すると筆記試験を受けられます',btnRetry:'再受験するセクションを見る',examReady:'受験できます',examBest:'最高 {0}%',doneOn:'{0} 修了',notYet:'まだ',btnStart:'事前学習を始める',btnResume:'続きから学習',btnExamGo:'筆記試験を受ける',btnResult:'結果を見る',daysLeft:'閲覧期間はあと {0} 日',lastDay:'今日が閲覧期間の最終日です',
  statEq:'教育設備',statLv:'レベル別コース',statLang:'表示言語',more:'詳しく見る',pathMore:'レベル別の評価基準と修了証の案内を見る'
},
vi:{
  eyebrow:'Thiết bị kiểm tra Substrate FCBGA BU2',h1:'Đào tạo thiết bị,\ntất cả trong một',lead:'Đào tạo theo cấp L1 · L2 · L3, học trước khi đến, thi viết và tài liệu ở cùng một nơi. Tài liệu chỉ dành cho học viên đã được phê duyệt.',
  ctaSignup:'Đăng ký học viên',ctaLogin:'Đăng nhập',ctaMat:'Xem tài liệu',ctaPre:'Bắt đầu học trước',
  coursesT:'Khóa đào tạo theo thiết bị',coursesP:'Chọn thiết bị cần đào tạo để dùng học trước, thi viết và tài liệu.',
  tagPre:'Học trước',tagExam:'Thi viết',tagMat:'Tài liệu',btnPre:'Học trước',btnExam:'Thi viết',btnMat:'Tài liệu',
  levelsT:'Các cấp đào tạo',levelsP:'Đào tạo gồm ba cấp L1 · L2 · L3; đạt đánh giá của từng cấp mới được lên cấp tiếp theo.',
  l1t:'Hiểu cơ bản và thao tác cơ bản (Operator)',l1d:'Hiểu cấu hình thiết bị và nguyên lý kiểm tra, khởi động/dừng thiết bị, thao tác phần mềm, xác nhận và reset alarm cơ bản. Đánh giá bằng bài thi viết và thực hành.',l1u:'Thời gian: 4~7 ngày',
  l2t:'Vận hành độc lập và bảo trì cơ bản (Field Engineer)',l2d:'Tự thực hiện kiểm tra định kỳ, thay vật tư tiêu hao, phân tích nguyên nhân alarm và xử lý ban đầu, chỉnh sửa cơ bản tham số Recipe Vision.',l2u:'Thời gian: 2~3 tuần',
  l3t:'Kỹ sư chuyên gia / Giảng viên (Technical Advanced Engineer)',l3d:'Xử lý sự cố nâng cao, tinh chỉnh module quang học, phát triển Recipe mới và phân tích nguyên nhân gốc, đào tạo các kỹ sư khác.',l3u:'Từ 3 tuần tại chỗ · theo dõi 3 tháng sau khi về nước',
  stepsT:'Quy trình đào tạo',stepsP:'Năm bước từ đăng ký đến cấp chứng nhận.',
  st1:'Đăng ký',st1d:'Gửi yêu cầu với họ tên, email và đơn vị.',st2:'Phê duyệt',st2d:'Người phụ trách xem xét và phê duyệt thời gian đào tạo.',st3:'Học trước',st3d:'Đăng nhập, học tài liệu và làm bài trắc nghiệm.',st4:'Đào tạo tại chỗ',st4d:'Đào tạo tại trụ sở và làm bài thi viết, đánh giá thực hành.',st5:'Chứng nhận',st5d:'Cấp chứng nhận sau khi phê duyệt cấp độ.',
  contactT:'Liên hệ',contactP:'Về lịch đào tạo, phê duyệt đăng ký hoặc kết quả đánh giá, vui lòng liên hệ người phụ trách đào tạo của BU2 Technical Operations Group 1.',
  foot:'BU2 Technical Operations Group 1 · Phụ trách đào tạo',
  myT:'Học trước',myAll:'Xem tất cả phần học trước',btnCourse:'Học trước & thi viết',stepPre:'Học trước',stepExam:'Thi viết',stepDone:'Hoàn thành',secOf:'{0}/{1} phần',examLocked:'Mở sau khi hoàn thành phần học trước',preNeed:'Đúng {0}%, cần đúng thêm {1} câu để mở bài thi viết',btnRetry:'Xem phần cần làm lại',examReady:'Có thể làm bài',examBest:'Cao nhất {0}%',doneOn:'Hoàn thành {0}',notYet:'Chưa',btnStart:'Bắt đầu học trước',btnResume:'Học tiếp',btnExamGo:'Làm bài thi viết',btnResult:'Xem kết quả',daysLeft:'Còn {0} ngày truy cập',lastDay:'Hôm nay là ngày truy cập cuối cùng',
  statEq:'Thiết bị',statLv:'Cấp độ đào tạo',statLang:'Ngôn ngữ',more:'Xem chi tiết',pathMore:'Xem tiêu chí đánh giá và chứng nhận'
}
};
function ptx(k){var l=getLang();var d=PT_I18N[l]&&PT_I18N[l][k];return d!==undefined?d:PT_I18N.ko[k];}
function esc(s){return eesc(s);}

/* mat 은 교육 자료(설비자료 탭)에 System Manual 이 있는 설비 */
var PT_EQUIP=[
  {id:'smtv',name:'iSIS-SMTV',img:'Images/equip/smtv.webp',pre:true,exam:true,mat:true},
  {id:'nbga',name:'iSIS-NBGA',img:'Images/equip/nbga.webp',pre:true,exam:true,mat:true},
  {id:'qpm',name:'iSIS-QPM',img:'Images/equip/qpm.webp',pre:false,exam:false,mat:true},
  {id:'fcb3d',name:'iSIS-FCB3D',img:'Images/equip/fcb3d.webp',pre:false,exam:false,mat:true}
];
var PT={idx:0,timer:null};

/* 로그인해야 들어가는 링크: 로그인 안 했으면 로그인 창을 띄우고, 로그인하면 그 화면으로 */
function ptGoLocked(href){
  if(EDU.ok()){location.href=href;return;}
  EDU_NEXT=href;
  eduOpenLogin('ext',et('needLogin'),'info');
}

var PT_ICON={
  pre:'<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 4.5h5a2 2 0 012 2V16a1.6 1.6 0 00-1.6-1.6H3zM17 4.5h-5a2 2 0 00-2 2V16a1.6 1.6 0 011.6-1.6H17z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
  exam:'<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><rect x="4" y="3" width="12" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M7 8l1.5 1.5L11 7M7 13h6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  mat:'<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 3h7l3 3v11H5z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 3v3h3M8 10h4M8 13h4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
  arrow:'<svg class="pt-arr" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3.5L10.5 8 6 12.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
};
/* 설비 카드: 배지와 단추가 같은 말을 두 번 하던 것을 없애고, 열 수 있는 학습만 한 줄씩(Vercel·Linear 의 목록형 링크) */
function ptCard(e){
  function row(on,icon,label,href){return on?'<button class="pt-row" onclick="ptGoLocked(\''+href+'\')">'+PT_ICON[icon]+'<span>'+esc(label)+'</span>'+(EDU.ok()?'':'<svg class="pt-lock" width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><rect x="3.5" y="7" width="9" height="6.5" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M5.5 7V5.5a2.5 2.5 0 015 0V7" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>')+PT_ICON.arrow+'</button>':'';}
  return '<article class="pt-card">'
    +'<div class="pt-card-img"><img src="'+e.img+'" alt="'+esc(e.name)+'" loading="lazy"></div>'
    +'<div class="pt-card-bd"><h3>'+esc(e.name)+'</h3>'
      +'<div class="pt-rows">'+row(e.pre,'pre',ptx('btnCourse'),'prelearn.html?eq='+e.id)+row(e.mat,'mat',ptx('btnMat'),'materials.html#equip')+'</div>'
    +'</div></article>';
}

function ptCta(){
  if(EDU.ok())return '<button class="e-btn pri lg" onclick="location.href=\'materials.html\'">'+esc(ptx('ctaMat'))+'</button>'
    +'<button class="e-btn lg" onclick="location.href=\'prelearn.html\'">'+esc(ptx('myT'))+'</button>';
  return '<button class="e-btn pri lg" onclick="eduOpenSignup()">'+esc(ptx('ctaSignup'))+'</button>'
    +'<button class="e-btn lg" onclick="eduOpenLogin()">'+esc(ptx('ctaLogin'))+'</button>';
}

/* 로그인한 교육생의 「내 과정」: 설비마다 지금 단계와 다음 할 일 단추 하나(Coursera 홈의 「이어서 학습」 카드) */
var PT_CS=null;
function ptFmt(t){var a=arguments;return String(t).replace(/\{(\d)\}/g,function(_,i){return a[+i+1];});}
function ptLoadCourses(){
  if(!EDU.ok()){PT_CS=null;return;}
  eduApi('/api/course/status').then(function(d){PT_CS=d;var el=document.getElementById('ptMy');if(el)el.outerHTML=ptMyHtml();},function(){});
}
function ptMyHtml(){
  if(!PT_CS||!EDU.ok())return '<div id="ptMy"></div>';
  var days='';
  if(PT_CS.accessUntil){var t=new Date();t.setHours(0,0,0,0);var d=Math.round((new Date(PT_CS.accessUntil+'T00:00:00')-t)/864e5);
    if(d>=0)days='<span class="pt-my-days'+(d<=7?' soon':'')+'">'+esc(d===0?ptx('lastDay'):ptFmt(ptx('daysLeft'),d))+'</span>';}
  var cards=PT_EQUIP.filter(function(e){return e.pre&&PT_CS.courses[e.id];}).map(function(e){
    var c=PT_CS.courses[e.id],done=!!c.completedAt;
    var exTx=done?ptFmt(ptx('examBest'),c.best):(c.examOpen?(c.best!=null?ptFmt(ptx('examBest'),c.best):ptx('examReady')):c.need?ptFmt(ptx('preNeed'),c.prePct,c.need):ptx('examLocked'));
    var steps='<ol class="pl-steps">'
      +'<li class="'+(c.prelearnDone?'ok':c.started?'cur':'')+'"><i></i><b>'+esc(ptx('stepPre'))+'</b><span>'+esc(ptFmt(ptx('secOf'),c.submitted,c.sections))+'</span></li>'
      +'<li class="'+(done?'ok':c.examOpen?'cur':'lock')+'"><i></i><b>'+esc(ptx('stepExam'))+'</b><span>'+esc(exTx)+'</span></li>'
      +'<li class="'+(done?'ok':'')+'"><i></i><b>'+esc(ptx('stepDone'))+'</b><span>'+esc(done?ptFmt(ptx('doneOn'),String(c.completedAt).slice(0,10)):ptx('notYet'))+'</span></li></ol>';
    var href,lbl;
    if(done){href='prelearn.html?eq='+e.id;lbl=ptx(c.prelearnDone?'btnResult':c.started?'btnResume':'btnStart');}
    else if(c.prelearnDone&&c.examOpen){href='exam.html?eq='+e.id;lbl=ptx('btnExamGo');}
    else if(c.started){href='prelearn.html?eq='+e.id;lbl=ptx(c.need?'btnRetry':'btnResume');}
    else{href='prelearn.html?eq='+e.id;lbl=ptx('btnStart');}
    return '<article class="pt-my-card"><h3>'+esc(e.name)+'</h3>'+steps+'<a class="e-btn '+(done?'':'pri')+'" href="'+href+'">'+esc(lbl)+(done?'':' →')+'</a></article>';
  }).join('');
  return '<section class="pt-sec pt-my" id="ptMy"><div class="pt-sec-hd pt-my-hd"><h2>'+esc(ptx('myT'))+'</h2>'+days+'<a class="pt-more" href="prelearn.html">'+esc(ptx('myAll'))+PT_ICON.arrow+'</a></div>'
    +'<div class="pt-my-grid">'+cards+'</div></section>';
}

function renderPortal(){
  var root=document.getElementById('ptRoot');
  if(!root)return;
  var levels=[1,2,3].map(function(n){
    return '<a class="pt-lv" href="about.html#l'+n+'"><div class="pt-lv-top"><span class="pt-lv-no">L'+n+'</span><span class="pt-lv-dur">'+esc(ptx('l'+n+'u'))+'</span></div>'
      +'<h3>'+esc(ptx('l'+n+'t'))+'</h3><p>'+esc(ptx('l'+n+'d'))+'</p><span class="pt-lv-more">'+esc(ptx('more'))+PT_ICON.arrow+'</span></a>';
  }).join('');
  var steps=[1,2,3,4,5].map(function(n){
    return '<li class="pt-step"><span class="pt-step-no">'+n+'</span><h4>'+esc(ptx('st'+n))+'</h4><p>'+esc(ptx('st'+n+'d'))+'</p></li>';
  }).join('');
  var stats=[[PT_EQUIP.length,ptx('statEq')],['L1~L3',ptx('statLv')],['6',ptx('statLang')]].map(function(x){return '<div><b>'+esc(String(x[0]))+'</b><span>'+esc(x[1])+'</span></div>';}).join('');
  root.innerHTML=
    '<section class="pt-hero"><div class="e-wrap pt-hero-in">'
      +'<div class="pt-hero-tx"><span class="e-eyebrow">'+esc(ptx('eyebrow'))+'</span>'
        +'<h1>'+esc(ptx('h1')).replace('\n','<br>')+'</h1>'
        +'<p class="lead">'+esc(ptx('lead'))+'</p>'
        +'<div class="e-hero-cta" id="ptCta">'+ptCta()+'</div>'
        +'<div class="pt-stats">'+stats+'</div></div>'
      +'<div class="pt-show"><div class="pt-show-img"><img id="ptArt" src="'+PT_EQUIP[PT.idx].img+'" alt="'+esc(PT_EQUIP[PT.idx].name)+'"></div>'
        +'<div class="pt-show-tabs" role="tablist">'+PT_EQUIP.map(function(e,i){return '<button role="tab" aria-selected="'+(i===PT.idx)+'" class="'+(i===PT.idx?'on':'')+'" onclick="ptGo('+i+')">'+esc(e.name.replace('iSIS-',''))+'</button>';}).join('')+'</div></div>'
    +'</div></section>'
    +'<main class="e-wrap">'
      +ptMyHtml()
      +'<section class="pt-sec" id="courses"><div class="pt-sec-hd"><h2>'+esc(ptx('coursesT'))+'</h2><p>'+esc(ptx('coursesP'))+'</p></div>'
        +'<div class="pt-grid">'+PT_EQUIP.map(ptCard).join('')+'</div></section>'
      +'<section class="pt-sec" id="intro"><div class="pt-sec-hd"><h2>'+esc(ptx('levelsT'))+'</h2><p>'+esc(ptx('levelsP'))+'</p></div>'
        +'<div class="pt-path">'+levels+'</div>'
        +'<a class="pt-more" href="about.html">'+esc(ptx('pathMore'))+PT_ICON.arrow+'</a></section>'
      +'<section class="pt-sec"><div class="pt-sec-hd"><h2>'+esc(ptx('stepsT'))+'</h2><p>'+esc(ptx('stepsP'))+'</p></div>'
        +'<ol class="pt-steps">'+steps+'</ol></section>'
    +'</main>';
  ptStartTimer();
}

function ptGo(i){
  PT.idx=i;
  document.querySelectorAll('.pt-show-tabs button').forEach(function(d,k){d.classList.toggle('on',k===i);d.setAttribute('aria-selected',k===i);});
  var art=document.getElementById('ptArt');
  if(art){art.style.opacity=0;setTimeout(function(){art.src=PT_EQUIP[i].img;art.alt=PT_EQUIP[i].name;art.style.opacity=1;},180);}
  ptStartTimer();
}
function ptStartTimer(){
  if(PT.timer)clearInterval(PT.timer);
  PT.timer=setInterval(function(){if(!document.hidden)ptGo((PT.idx+1)%PT_EQUIP.length);},5000);
}

window.onEduAuth=function(){renderPortal();ptLoadCourses();};
(function(){
  var prev=window.onSiteLang;
  window.onSiteLang=function(l){if(prev)prev(l);document.title=shT('brand');if(EDU.ready)renderPortal();};
})();
document.addEventListener('DOMContentLoaded',function(){
  document.title=shT('brand');
  renderPortal();
  if(location.hash==='#login')eduOpenLogin();if(location.hash==='#contact')location.replace('help.html#ask');
});
