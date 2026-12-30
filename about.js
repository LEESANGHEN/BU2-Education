/* ═══════════════════════════════════════════
   교육 소개 화면. 내용은 저장소에 실제로 적힌 것만 쓴다.
   - 단계 이름·핵심 역량: cert-i18n.js(이수증 문서, 6개 언어 원문)
   - 대상·기간·평가 방법·합격 기준·재평가·평가자: data.js DEF_LEVELS(교육 커리큘럼 엑셀 기준)
   - 방문 일정 유형: data.js PLAN_TYPES / 사전학습 L1만: data.js(학습 구분)
   - 필기평가 20문항·30분·80%: Code-Prelearn.gs / 현장 PC 감독 응시: trainee.js
   - 이수증 승인자·적히는 항목: data.js APPROVAL_ROLES, cert-i18n.js
   - 설비별 제공: portal.js PT_EQUIP, 교육 자료 목록(매뉴얼은 SMTV·NBGA 만)
   주소·준비물·승인 소요 기간·답변 시간은 원본이 없어 넣지 않았다.
═══════════════════════════════════════════ */
var AB_I18N={
ko:{
  eyebrow:'교육 소개',title:'단계별로 성장하는 설비 교육',
  lead:'인텍플러스 BU2 FCBGA Substrate 검사 장비를 다루는 해외 지사, Agent(협력사), 고객사 엔지니어를 위한 교육입니다. L1부터 L3까지 단계별로 진행하고, 단계마다 평가를 통과하면 이수증을 받습니다.',
  pathT:'학습 경로',pathP:'단계별 평가를 통과해야 다음 단계로 올라갑니다.',
  target:'대상',can:'핵심 역량',dur:'기간',mode:'교육 방식',method:'평가 방법',pass:'합격 기준',retry:'재평가',evaluator:'평가자',approver:'이수증 승인',
  t1:'전 방문자 공통(필수)',t2:'1개월 이상 상주 신규 엔지니어, 재방문 엔지니어',t3:'지사·Agent 내 기술 리더 육성 대상(선발)',
  d1:'4~7일',d2:'2~3주',d3:'방문 3주 이상, 귀임 후 3개월 Follow-Up',
  m1:'방문 전 온라인 사전학습 + 본사 방문 교육',m2:'본사 방문 교육',m3:'본사 방문 교육 + 귀임 후 현장 Follow-Up',
  e1:'필기평가(객관식 20문항) + 실기평가(체크리스트 기반 시연)',e2:'실기시험(고장 시나리오 2종 이상), 독립 수행 관찰 평가 2회 이상',e3:'종합실기, 타 엔지니어 교육 시연, 승인위원회 심사, 3개월 현장 Follow-Up 확인',
  p1:'필기 80% 이상 정답 + 체크리스트 전 항목 Pass',p2:'고장 시나리오 전부 해결, 관찰 2회 모두 통과',p3:'평가자와 심사위원 과반 이상 승인, Follow-Up 결과 이상 없음',
  r1:'필기는 당일 재교육 후 즉시 재시험(1회 무료), 실기는 미흡 항목만 보충실습 후 다음 날 재평가(1회 허용)',r2:'미흡 영역 추가 OJT(1~2일) 후 재평가, 팀장 확인 필요',r3:'보완 요구사항 이행 후 재심사, 또는 다음 방문 때 재도전',
  v1:'교육 담당자',v2:'교육 담당자, 팀장',v3:'교육 담당자, 파트장, 그룹장, 심사위원',
  planT:'방문 일정 유형',planA:'Plan A',planAd:'2주, 재방문·경력 엔지니어',planB:'Plan B',planBd:'4주 이상, 신규 엔지니어',planNote:'최종 단계와 방문 일정은 교육 담당자가 정해 안내합니다.',
  onlineT:'온라인 학습과 필기평가',
  preT:'사전학습 (L1)',pre1:'본사 방문 전에 온라인으로 합니다.',pre2:'모든 섹션의 퀴즈를 내고 전체 정답률이 60% 이상이면 필기평가를 볼 수 있습니다.',pre3:'60%에 못 미치면 복습이 필요한 섹션의 슬라이드를 다시 보고 횟수 제한 없이 다시 풀 수 있습니다.',
  exT:'필기평가 (L1)',ex1:'방문 당일 현장 PC에서 감독 아래 응시합니다.',ex2:'문제은행에서 20문항이 무작위로 나오고, 제한 시간은 30분입니다.',ex3:'80% 이상 정답이면 합격입니다. 문항별 정답은 공개하지 않습니다.',
  eqT:'설비별 제공 과정',eqP:'로그인한 교육생이 설비마다 이용할 수 있는 학습입니다.',
  colPre:'사전학습',colExam:'필기평가',colSys:'설비 자료',colMan:'L1~L3 매뉴얼',yes:'제공',no:'없음',
  certT:'이수증',cert1:'평가를 통과하고 승인이 끝난 단계만 발급합니다.',cert2:'L1, L2는 교육담당자, 파트장, 그룹장이 승인하고 L3는 심사위원 승인이 더해집니다.',
  certItems:'이수증에 적히는 항목',certList:['발급번호','성명, 소속, 직책, 국가','이수 단계와 핵심 역량','이수 항목과 이수(승인)일자','발급일 (L3는 Follow-Up 확인 포함)'],
  cert3:'인쇄하거나 PDF로 저장할 수 있습니다.',
  ctaT:'교육을 시작하려면',ctaP:'회원가입을 신청하면 교육 담당자가 확인한 뒤 교육 기간을 정해 승인합니다.',ctaSignup:'교육생 회원가입',ctaHelp:'자주 묻는 질문'},
en:{
  eyebrow:'About the training',title:'Equipment training that grows with you',
  lead:'Training for engineers at overseas branches, agents (partners), and customers who work with INTEKPLUS BU2 FCBGA Substrate inspection equipment. It runs in levels from L1 to L3, and you receive a certificate when you pass each level.',
  pathT:'Learning path',pathP:'Pass each level\'s assessment to move up to the next.',
  target:'For',can:'Core competencies',dur:'Duration',mode:'Format',method:'Assessment',pass:'Pass criteria',retry:'Retake',evaluator:'Evaluators',approver:'Certificate approval',
  t1:'All visitors (required)',t2:'New engineers staying 1 month or longer, returning engineers',t3:'Selected candidates for technical leaders at branches and agents',
  d1:'4–7 days',d2:'2–3 weeks',d3:'3+ weeks on site, 3-month follow-up after return',
  m1:'Online pre-learning before the visit + on-site training at headquarters',m2:'On-site training at headquarters',m3:'On-site training at headquarters + field follow-up after return',
  e1:'Written exam (20 multiple-choice questions) + practical test (checklist-based demonstration)',e2:'Practical exam (2+ fault scenarios), 2+ observed independent work assessments',e3:'Comprehensive practical, teaching demonstration to other engineers, approval committee review, 3-month field follow-up',
  p1:'80% or more correct on the written exam + every checklist item passed',p2:'All fault scenarios resolved, both observations passed',p3:'Approval by a majority of evaluators and committee, no issues in follow-up',
  r1:'Written: same-day review and immediate retake (1 free retake). Practical: extra practice on weak items and re-assessment the next day (1 allowed)',r2:'Additional OJT on weak areas (1–2 days), then re-assessment with team leader confirmation',r3:'Re-review after meeting the requirements, or retry on the next visit',
  v1:'Training coordinator',v2:'Training coordinator, team leader',v3:'Training coordinator, part leader, group leader, committee members',
  planT:'Visit plans',planA:'Plan A',planAd:'2 weeks, returning and experienced engineers',planB:'Plan B',planBd:'4+ weeks, new engineers',planNote:'The training coordinator decides and informs you of your final level and visit schedule.',
  onlineT:'Online learning and the written exam',
  preT:'Pre-learning (L1)',pre1:'Done online before visiting headquarters.',pre2:'Submit every section quiz and get at least 60% correct overall to take the written exam.',pre3:'Below 60%, review the slides of the sections you missed and retake those quizzes as many times as you need.',
  exT:'Written exam (L1)',ex1:'Taken on a site PC under supervision on the day of your visit.',ex2:'20 questions drawn at random from the question bank, 30-minute time limit.',ex3:'80% or more correct is a pass. Answers to individual questions are not disclosed.',
  eqT:'Training by equipment',eqP:'What logged-in trainees can use for each equipment.',
  colPre:'Pre-learning',colExam:'Written exam',colSys:'Equipment documents',colMan:'L1–L3 manuals',yes:'Available',no:'None',
  certT:'Certificate',cert1:'Issued only for a level you passed and whose approval is complete.',cert2:'L1 and L2 are approved by the training coordinator, part leader, and group leader; L3 also needs committee approval.',
  certItems:'What the certificate shows',certList:['Certificate number','Name, organization, position, country','Level completed and core competencies','Completed items and completion (approval) date','Issue date (L3 includes follow-up confirmation)'],
  cert3:'You can print it or save it as PDF.',
  ctaT:'Ready to start?',ctaP:'Sign up, and a training coordinator will review your request and approve it with your training period.',ctaSignup:'Sign up as trainee',ctaHelp:'FAQ'},
'zh-CN':{
  eyebrow:'培训介绍',title:'分阶段成长的设备培训',
  lead:'本培训面向使用 INTEKPLUS BU2 FCBGA Substrate 检测设备的海外分公司、Agent（合作方）及客户工程师。培训从 L1 到 L3 分阶段进行，每个阶段通过评估后可获得证书。',
  pathT:'学习路径',pathP:'通过每个阶段的评估后才能进入下一阶段。',
  target:'对象',can:'核心能力',dur:'期间',mode:'培训方式',method:'评估方式',pass:'合格标准',retry:'重新评估',evaluator:'评估人',approver:'证书审批',
  t1:'所有访问者（必修）',t2:'常驻1个月以上的新工程师、再次访问的工程师',t3:'分公司·Agent 内技术骨干培养对象（选拔）',
  d1:'4~7天',d2:'2~3周',d3:'访问3周以上，回国后3个月 Follow-Up',
  m1:'访问前在线预学习 + 总部现场培训',m2:'总部现场培训',m3:'总部现场培训 + 回国后现场 Follow-Up',
  e1:'笔试（单选20题）+ 实操评估（基于检查清单的演示）',e2:'实操考试（2种以上故障场景）、2次以上独立作业观察评估',e3:'综合实操、为其他工程师授课演示、审批委员会评审、3个月现场 Follow-Up 确认',
  p1:'笔试正确率80%以上 + 检查清单全部 Pass',p2:'全部故障场景解决，2次观察全部通过',p3:'评估人和评审委员过半数批准，Follow-Up 结果无异常',
  r1:'笔试：当天再培训后立即重考（1次免费）；实操：仅对不足项目补充练习，次日重新评估（允许1次）',r2:'不足领域追加 OJT（1~2天）后重新评估，需组长确认',r3:'完成补充要求后重新评审，或下次访问时再挑战',
  v1:'培训负责人',v2:'培训负责人、组长',v3:'培训负责人、部长、组长、评审委员',
  planT:'访问日程类型',planA:'Plan A',planAd:'2周，再次访问·有经验的工程师',planB:'Plan B',planBd:'4周以上，新工程师',planNote:'最终阶段和访问日程由培训负责人确定并通知。',
  onlineT:'在线学习与笔试',
  preT:'预学习 (L1)',pre1:'在访问总部前在线进行。',pre2:'提交所有小节的测验，且总正确率达到60%以上，即可参加笔试。',pre3:'未达到60%时，可重新查看需要复习的小节并再次作答，次数不限。',
  exT:'笔试 (L1)',ex1:'访问当天在现场电脑上于监督下参加。',ex2:'从题库随机抽取20题，限时30分钟。',ex3:'正确率80%以上为合格。不公开每题答案。',
  eqT:'各设备提供的课程',eqP:'登录后的学员可按设备使用的学习内容。',
  colPre:'预学习',colExam:'笔试',colSys:'设备资料',colMan:'L1~L3 手册',yes:'提供',no:'无',
  certT:'证书',cert1:'仅对通过评估且审批完成的阶段颁发。',cert2:'L1、L2 由培训负责人、部长、组长审批，L3 还需评审委员审批。',
  certItems:'证书上记载的项目',certList:['证书编号','姓名、所属、职务、国家','完成阶段与核心能力','完成项目与完成（审批）日期','发证日期（L3 含 Follow-Up 确认）'],
  cert3:'可以打印或保存为 PDF。',
  ctaT:'准备开始培训',ctaP:'提交注册申请后，培训负责人确认并设定培训期间后予以批准。',ctaSignup:'学员注册',ctaHelp:'常见问题'},
'zh-TW':{
  eyebrow:'教育介紹',title:'分階段成長的設備教育',
  lead:'本教育以使用 INTEKPLUS BU2 FCBGA Substrate 檢測設備的海外分公司、Agent（合作夥伴）及客戶工程師為對象。教育從 L1 到 L3 分階段進行，每個階段通過評估後可取得證書。',
  pathT:'學習路徑',pathP:'通過每個階段的評估後才能進入下一階段。',
  target:'對象',can:'核心能力',dur:'期間',mode:'教育方式',method:'評估方式',pass:'合格標準',retry:'重新評估',evaluator:'評估人',approver:'證書核准',
  t1:'所有來訪者（必修）',t2:'常駐1個月以上的新工程師、再次來訪的工程師',t3:'分公司·Agent 內技術領導培育對象（選拔）',
  d1:'4~7天',d2:'2~3週',d3:'來訪3週以上，返回後3個月 Follow-Up',
  m1:'來訪前線上事前學習 + 總部現場教育',m2:'總部現場教育',m3:'總部現場教育 + 返回後現場 Follow-Up',
  e1:'筆試（單選20題）+ 實作評估（依檢查清單示範）',e2:'實作考試（2種以上故障情境）、2次以上獨立作業觀察評估',e3:'綜合實作、為其他工程師授課示範、核准委員會審查、3個月現場 Follow-Up 確認',
  p1:'筆試正確率80%以上 + 檢查清單全部 Pass',p2:'所有故障情境解決，2次觀察全部通過',p3:'評估人與審查委員過半數核准，Follow-Up 結果無異常',
  r1:'筆試：當天再教育後立即重考（1次免費）；實作：僅針對不足項目補充練習，隔天重新評估（允許1次）',r2:'不足領域追加 OJT（1~2天）後重新評估，需組長確認',r3:'完成補充要求後重新審查，或下次來訪時再挑戰',
  v1:'教育負責人',v2:'教育負責人、組長',v3:'教育負責人、部長、組長、審查委員',
  planT:'來訪日程類型',planA:'Plan A',planAd:'2週，再次來訪·有經驗的工程師',planB:'Plan B',planBd:'4週以上，新工程師',planNote:'最終階段與來訪日程由教育負責人決定並通知。',
  onlineT:'線上學習與筆試',
  preT:'事前學習 (L1)',pre1:'於拜訪總部前在線上進行。',pre2:'提交所有小節的測驗，且總正確率達60%以上，即可參加筆試。',pre3:'未達60%時，可重新查看需要複習的小節並再次作答，次數不限。',
  exT:'筆試 (L1)',ex1:'拜訪當天在現場電腦上於監督下應試。',ex2:'從題庫隨機抽出20題，限時30分鐘。',ex3:'正確率80%以上為合格。不公開每題答案。',
  eqT:'各設備提供的課程',eqP:'登入後的學員可依設備使用的學習內容。',
  colPre:'事前學習',colExam:'筆試',colSys:'設備資料',colMan:'L1~L3 手冊',yes:'提供',no:'無',
  certT:'證書',cert1:'僅對通過評估且核准完成的階段發證。',cert2:'L1、L2 由教育負責人、部長、組長核准，L3 另需審查委員核准。',
  certItems:'證書上記載的項目',certList:['證書編號','姓名、所屬、職務、國家','完成階段與核心能力','完成項目與完成（核准）日期','發證日期（L3 含 Follow-Up 確認）'],
  cert3:'可以列印或儲存為 PDF。',
  ctaT:'準備開始教育',ctaP:'送出註冊申請後，教育負責人確認並設定教育期間後予以核准。',ctaSignup:'學員註冊',ctaHelp:'常見問題'},
ja:{
  eyebrow:'教育紹介',title:'段階的に成長する設備教育',
  lead:'INTEKPLUS BU2 FCBGA Substrate 検査装置を扱う海外支社、Agent（協力会社）、顧客企業のエンジニア向けの教育です。L1 から L3 まで段階的に進み、各レベルの評価に合格すると修了証を受け取れます。',
  pathT:'学習パス',pathP:'各レベルの評価に合格すると次のレベルに進みます。',
  target:'対象',can:'コア能力',dur:'期間',mode:'教育形式',method:'評価方法',pass:'合格基準',retry:'再評価',evaluator:'評価者',approver:'修了証の承認',
  t1:'全訪問者共通（必須）',t2:'1か月以上常駐する新任エンジニア、再訪問エンジニア',t3:'支社・Agent の技術リーダー育成対象（選抜）',
  d1:'4~7日',d2:'2~3週間',d3:'訪問3週間以上、帰任後3か月の Follow-Up',
  m1:'訪問前のオンライン事前学習 + 本社訪問教育',m2:'本社訪問教育',m3:'本社訪問教育 + 帰任後の現場 Follow-Up',
  e1:'筆記試験（択一式20問）+ 実技評価（チェックリストに基づく実演）',e2:'実技試験（故障シナリオ2種以上）、独立作業の観察評価2回以上',e3:'総合実技、他エンジニアへの教育実演、承認委員会の審査、3か月の現場 Follow-Up 確認',
  p1:'筆記80%以上正解 + チェックリスト全項目 Pass',p2:'故障シナリオをすべて解決、観察2回とも合格',p3:'評価者と審査委員の過半数の承認、Follow-Up 結果に異常なし',
  r1:'筆記：当日再教育後すぐに再試験（1回無料）、実技：不足項目のみ補習後、翌日再評価（1回まで）',r2:'不足分野の追加 OJT（1~2日）後に再評価、チーム長の確認が必要',r3:'補完要件を満たした後に再審査、または次回訪問時に再挑戦',
  v1:'教育担当者',v2:'教育担当者、チーム長',v3:'教育担当者、パート長、グループ長、審査委員',
  planT:'訪問日程の種類',planA:'Plan A',planAd:'2週間、再訪問・経験者エンジニア',planB:'Plan B',planBd:'4週間以上、新任エンジニア',planNote:'最終レベルと訪問日程は教育担当者が決めてご案内します。',
  onlineT:'オンライン学習と筆記試験',
  preT:'事前学習 (L1)',pre1:'本社訪問前にオンラインで行います。',pre2:'すべてのセクションのクイズを提出し、全体の正答率が60%以上になると筆記試験を受けられます。',pre3:'60%に届かない場合は、復習が必要なセクションのスライドを見直し、何度でも受け直せます。',
  exT:'筆記試験 (L1)',ex1:'訪問当日に現場の PC で監督のもと受験します。',ex2:'問題バンクから20問がランダムに出題され、制限時間は30分です。',ex3:'80%以上正解で合格です。各問の正解は公開しません。',
  eqT:'設備別の提供コース',eqP:'ログインした受講者が設備ごとに利用できる学習です。',
  colPre:'事前学習',colExam:'筆記試験',colSys:'設備資料',colMan:'L1~L3 マニュアル',yes:'あり',no:'なし',
  certT:'修了証',cert1:'評価に合格し承認が完了したレベルのみ発行します。',cert2:'L1、L2 は教育担当者、パート長、グループ長が承認し、L3 は審査委員の承認が加わります。',
  certItems:'修了証の記載項目',certList:['発行番号','氏名、所属、役職、国','修了レベルとコア能力','修了項目と修了（承認）日','発行日（L3 は Follow-Up 確認を含む）'],
  cert3:'印刷または PDF 保存ができます。',
  ctaT:'教育を始めるには',ctaP:'会員登録を申請すると、教育担当者が確認し教育期間を決めて承認します。',ctaSignup:'受講者の会員登録',ctaHelp:'よくある質問'},
vi:{
  eyebrow:'Giới thiệu đào tạo',title:'Đào tạo thiết bị theo từng cấp độ',
  lead:'Chương trình dành cho kỹ sư của chi nhánh nước ngoài, Agent (đối tác) và khách hàng làm việc với thiết bị kiểm tra FCBGA Substrate BU2 của INTEKPLUS. Đào tạo theo cấp độ từ L1 đến L3; đạt đánh giá ở mỗi cấp độ bạn sẽ nhận chứng nhận.',
  pathT:'Lộ trình học',pathP:'Phải đạt đánh giá của mỗi cấp độ mới lên cấp tiếp theo.',
  target:'Đối tượng',can:'Năng lực cốt lõi',dur:'Thời gian',mode:'Hình thức',method:'Cách đánh giá',pass:'Tiêu chí đạt',retry:'Đánh giá lại',evaluator:'Người đánh giá',approver:'Phê duyệt chứng nhận',
  t1:'Mọi khách đến (bắt buộc)',t2:'Kỹ sư mới ở lại từ 1 tháng trở lên, kỹ sư quay lại',t3:'Ứng viên được chọn để đào tạo trưởng kỹ thuật tại chi nhánh, Agent',
  d1:'4–7 ngày',d2:'2–3 tuần',d3:'Tại trụ sở từ 3 tuần, Follow-Up 3 tháng sau khi về',
  m1:'Học trước trực tuyến + đào tạo tại trụ sở',m2:'Đào tạo tại trụ sở',m3:'Đào tạo tại trụ sở + Follow-Up tại hiện trường sau khi về',
  e1:'Thi viết (20 câu trắc nghiệm) + đánh giá thực hành (trình diễn theo checklist)',e2:'Thi thực hành (từ 2 tình huống lỗi), từ 2 lần đánh giá quan sát làm việc độc lập',e3:'Thực hành tổng hợp, trình diễn giảng dạy cho kỹ sư khác, hội đồng phê duyệt xét duyệt, xác nhận Follow-Up hiện trường 3 tháng',
  p1:'Thi viết đúng từ 80% + đạt mọi mục checklist',p2:'Giải quyết hết các tình huống lỗi, đạt cả 2 lần quan sát',p3:'Quá nửa người đánh giá và hội đồng phê duyệt, Follow-Up không có vấn đề',
  r1:'Thi viết: học lại trong ngày và thi lại ngay (1 lần miễn phí); thực hành: thực tập bổ sung mục chưa đạt, đánh giá lại ngày hôm sau (1 lần)',r2:'OJT bổ sung phần chưa đạt (1–2 ngày) rồi đánh giá lại, cần trưởng nhóm xác nhận',r3:'Xét duyệt lại sau khi đáp ứng yêu cầu bổ sung, hoặc thử lại ở lần đến sau',
  v1:'Người phụ trách đào tạo',v2:'Người phụ trách đào tạo, trưởng nhóm',v3:'Người phụ trách đào tạo, trưởng bộ phận, trưởng nhóm, hội đồng',
  planT:'Loại lịch đến trụ sở',planA:'Plan A',planAd:'2 tuần, kỹ sư quay lại hoặc có kinh nghiệm',planB:'Plan B',planBd:'Từ 4 tuần, kỹ sư mới',planNote:'Cấp độ cuối cùng và lịch đến trụ sở do người phụ trách đào tạo quyết định và thông báo.',
  onlineT:'Học trực tuyến và thi viết',
  preT:'Học trước (L1)',pre1:'Học trực tuyến trước khi đến trụ sở.',pre2:'Nộp hết bài kiểm tra của các phần và đúng từ 60% tính chung thì được làm bài thi viết.',pre3:'Nếu dưới 60%, bạn xem lại slide của phần cần ôn và làm lại, không giới hạn số lần.',
  exT:'Thi viết (L1)',ex1:'Thi trên máy tính tại chỗ dưới sự giám sát vào ngày đến trụ sở.',ex2:'20 câu chọn ngẫu nhiên từ ngân hàng câu hỏi, thời gian 30 phút.',ex3:'Đúng từ 80% là đạt. Đáp án từng câu không được công bố.',
  eqT:'Khóa học theo thiết bị',eqP:'Nội dung học viên đã đăng nhập có thể dùng cho từng thiết bị.',
  colPre:'Học trước',colExam:'Thi viết',colSys:'Tài liệu thiết bị',colMan:'Sổ tay L1–L3',yes:'Có',no:'Không',
  certT:'Chứng nhận',cert1:'Chỉ cấp cho cấp độ đã đạt đánh giá và hoàn tất phê duyệt.',cert2:'L1, L2 do người phụ trách đào tạo, trưởng bộ phận, trưởng nhóm phê duyệt; L3 cần thêm hội đồng phê duyệt.',
  certItems:'Nội dung trên chứng nhận',certList:['Số chứng nhận','Họ tên, đơn vị, chức vụ, quốc gia','Cấp độ hoàn thành và năng lực cốt lõi','Hạng mục hoàn thành và ngày hoàn thành (phê duyệt)','Ngày cấp (L3 có xác nhận Follow-Up)'],
  cert3:'Có thể in hoặc lưu thành PDF.',
  ctaT:'Bắt đầu đào tạo',ctaP:'Gửi đăng ký, người phụ trách đào tạo sẽ xem xét và phê duyệt kèm thời gian đào tạo.',ctaSignup:'Đăng ký học viên',ctaHelp:'Câu hỏi thường gặp'}
};
function abx(k){var l=(typeof getLang==='function')?getLang():'ko';var d=AB_I18N[l]&&AB_I18N[l][k];return d!==undefined?d:AB_I18N.ko[k];}
function abEsc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
/* 단계 이름·역량은 이수증 원문(6개 언어)을 그대로 쓴다 */
function abLv(n,field){
  var l=(typeof getLang==='function')?getLang():'ko';
  var d=(typeof CERT_I18N!=='undefined')&&((CERT_I18N[l]&&CERT_I18N[l].levels[n])||CERT_I18N.ko.levels[n]);
  return d?d[field]:'';
}
var AB_EQ=[
  {name:'iSIS-SMTV',img:'Images/equip/smtv.webp',pre:1,exam:1,sys:1,man:1},
  {name:'iSIS-NBGA',img:'Images/equip/nbga.webp',pre:1,exam:1,sys:1,man:1},
  {name:'iSIS-QPM',img:'Images/equip/qpm.webp',pre:0,exam:0,sys:1,man:0},
  {name:'iSIS-FCB3D',img:'Images/equip/fcb3d.webp',pre:0,exam:0,sys:1,man:0}
];
var AB_ICON={
  ok:'<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="var(--e-ok-tint)"/><path d="M6 10.5l2.5 2.5L14 7.5" fill="none" stroke="var(--e-ok)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  no:'<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><path d="M6 10h8" stroke="var(--e-line2)" stroke-width="2" stroke-linecap="round"/></svg>'
};

function abLevel(n){
  var comp=String(abLv(n,'competency')||'').split(/\s*[·・]\s*/).filter(Boolean);
  function row(k,v){return '<div class="ab-dl"><dt>'+abEsc(abx(k))+'</dt><dd>'+v+'</dd></div>';}
  return '<article class="ab-lv" id="l'+n+'"><div class="ab-lv-hd"><span class="ab-lv-no">L'+n+'</span><div><h3>'+abEsc(abLv(n,'title'))+'</h3>'
      +'<div class="ab-lv-meta"><span>'+abEsc(abx('d'+n))+'</span><span>'+abEsc(abx('t'+n))+'</span></div></div></div>'
    +'<div class="ab-lv-bd"><div><h4>'+abEsc(abx('can'))+'</h4><ul class="ab-ul">'+comp.map(function(c){return '<li>'+abEsc(c)+'</li>';}).join('')+'</ul></div>'
    +'<dl>'+row('mode',abEsc(abx('m'+n)))+row('method',abEsc(abx('e'+n)))+row('pass','<b>'+abEsc(abx('p'+n))+'</b>')+row('retry',abEsc(abx('r'+n)))+row('evaluator',abEsc(abx('v'+n)))+'</dl></div>'
  +'</article>';
}

function renderAbout(){
  var root=document.getElementById('abRoot');if(!root)return;
  var ok=typeof EDU!=='undefined'&&EDU.ok();
  var eqRows=AB_EQ.map(function(e){
    function c(v){return '<td>'+(v?AB_ICON.ok+'<span class="sr">'+abEsc(abx('yes'))+'</span>':AB_ICON.no+'<span class="sr">'+abEsc(abx('no'))+'</span>')+'</td>';}
    return '<tr><th scope="row"><img src="'+e.img+'" alt="">'+e.name+'</th>'+c(e.pre)+c(e.exam)+c(e.sys)+c(e.man)+'</tr>';
  }).join('');
  root.innerHTML=
    '<section class="ab-hero"><div class="e-wrap"><span class="e-eyebrow">'+abEsc(abx('eyebrow'))+'</span><h1>'+abEsc(abx('title'))+'</h1><p>'+abEsc(abx('lead'))+'</p>'
      +'<nav class="ab-jump">'+[1,2,3].map(function(n){return '<a href="#l'+n+'"><b>L'+n+'</b><span>'+abEsc(abLv(n,'title'))+'</span></a>';}).join('')+'</nav></div></section>'
    +'<main class="e-wrap ab-main">'
      +'<section class="ab-sec"><div class="e-sec-hd"><div><h2>'+abEsc(abx('pathT'))+'</h2><p>'+abEsc(abx('pathP'))+'</p></div></div>'
        +'<div class="ab-path">'+[1,2,3].map(abLevel).join('')+'</div></section>'
      +'<section class="ab-sec ab-two">'
        +'<div><h2>'+abEsc(abx('planT'))+'</h2><div class="ab-plans"><div class="ab-plan"><b>'+abEsc(abx('planA'))+'</b><span>'+abEsc(abx('planAd'))+'</span></div><div class="ab-plan"><b>'+abEsc(abx('planB'))+'</b><span>'+abEsc(abx('planBd'))+'</span></div></div><p class="ab-note">'+abEsc(abx('planNote'))+'</p></div>'
        +'<div><h2>'+abEsc(abx('onlineT'))+'</h2><div class="ab-cards">'
          +'<div class="ab-card"><h4>'+abEsc(abx('preT'))+'</h4><ul class="ab-ul">'+['pre1','pre2','pre3'].map(function(k){return '<li>'+abEsc(abx(k))+'</li>';}).join('')+'</ul></div>'
          +'<div class="ab-card"><h4>'+abEsc(abx('exT'))+'</h4><ul class="ab-ul">'+['ex1','ex2','ex3'].map(function(k){return '<li>'+abEsc(abx(k))+'</li>';}).join('')+'</ul></div>'
        +'</div></div></section>'
      +'<section class="ab-sec"><div class="e-sec-hd"><div><h2>'+abEsc(abx('eqT'))+'</h2><p>'+abEsc(abx('eqP'))+'</p></div></div>'
        +'<div class="ab-tw"><table class="ab-table"><thead><tr><th></th><th>'+abEsc(abx('colPre'))+'</th><th>'+abEsc(abx('colExam'))+'</th><th>'+abEsc(abx('colSys'))+'</th><th>'+abEsc(abx('colMan'))+'</th></tr></thead><tbody>'+eqRows+'</tbody></table></div></section>'
      +'<section class="ab-sec ab-cert"><div><h2>'+abEsc(abx('certT'))+'</h2><p>'+abEsc(abx('cert1'))+'</p><p>'+abEsc(abx('cert2'))+'</p><p class="ab-note">'+abEsc(abx('cert3'))+'</p></div>'
        +'<div class="ab-card"><h4>'+abEsc(abx('certItems'))+'</h4><ul class="ab-ul">'+abx('certList').map(function(t){return '<li>'+abEsc(t)+'</li>';}).join('')+'</ul></div></section>'
      +'<section class="ab-cta"><div><h2>'+abEsc(abx('ctaT'))+'</h2><p>'+abEsc(abx('ctaP'))+'</p></div><div class="ab-cta-b">'
        +(ok?'':'<button class="e-btn pri lg" onclick="eduOpenSignup()">'+abEsc(abx('ctaSignup'))+'</button>')
        +'<a class="e-btn lg" href="help.html#faq">'+abEsc(abx('ctaHelp'))+'</a></div></section>'
    +'</main>';
  document.title=shT('intro')+' · '+shT('brand');
  if(/^#l[123]$/.test(location.hash)){var t=document.querySelector(location.hash);if(t)setTimeout(function(){t.scrollIntoView();},30);}
}
window.onEduAuth=function(){renderAbout();};
(function(){var prev=window.onSiteLang;window.onSiteLang=function(l){if(prev)prev(l);renderAbout();};})();
document.addEventListener('DOMContentLoaded',renderAbout);
