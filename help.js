/* ═══════════════════════════════════════════
   문의(지원) 화면: 질문 검색 + 자주 묻는 질문 + 문의 양식.
   답은 저장소에 실제로 적힌 규칙만 옮겼다(data.js 평가 기준, Code-Prelearn.gs 필기평가 설정,
   materials.js 열람 전용 안내, cert-i18n.js 이수증, edu-auth.js 로그인 안내). 없는 사실은 넣지 않는다.
   문의는 /api/inquiry 로 접수 → Teams 알림 → 가입 승인 화면 「문의」 탭에서 처리.
═══════════════════════════════════════════ */
var HP_I18N={
ko:{
  title:'무엇을 도와드릴까요?',lead:'자주 묻는 질문에서 답을 찾아보고, 해결되지 않으면 교육 담당자에게 문의하세요.',
  search:'질문 검색 (예: 비밀번호, 이수증, 언어)',noHit:'맞는 질문이 없습니다. 아래 양식으로 문의해 주세요.',
  faqT:'자주 묻는 질문',askT:'교육 담당자에게 문의',askP:'BU2 기술운영1그룹 교육 담당자가 확인한 뒤 적어 주신 이메일로 답변합니다.',
  cat:'분류',equip:'관련 설비',equipNone:'선택 안 함',msg:'문의 내용',msgPh:'궁금한 점을 적어 주세요. 화면 이름이나 자료 이름을 함께 적으면 더 빨리 확인할 수 있습니다.',
  name:'이름',email:'이메일',org:'소속 (회사명)',optional:'선택',send:'문의 보내기',asUser:'{name} ({email}) 이름으로 보냅니다.',
  done:'문의를 받았습니다. 교육 담당자가 확인한 뒤 이메일로 답변합니다.',
  c_signup:'가입·승인',c_schedule:'교육 일정',c_exam:'평가·이수증',c_material:'자료 오류',c_etc:'기타',
  e_message_length:'문의 내용을 5자 이상 적어 주세요.',e_name_required:'이름을 입력해 주세요.',e_email_invalid:'이메일 주소를 확인해 주세요.',
  e_too_many:'문의를 여러 번 보냈습니다. 1시간 뒤 다시 보내 주세요.',e_net:'보내지 못했습니다. 잠시 뒤 다시 시도해 주세요.',
  faq:[
    ['가입하면 바로 자료를 볼 수 있나요?','아니요. 가입 신청을 하면 교육 담당자가 확인하고 교육 기간을 정해 승인합니다. 승인되면 가입한 이메일과 비밀번호로 로그인할 수 있습니다. 승인 전에 로그인하면 승인을 기다리고 있다는 안내가 나옵니다.'],
    ['인텍플러스 직원도 회원가입을 해야 하나요?','아니요. 로그인 창에 회사 메일을 입력하고 「Microsoft로 계속」을 누르면 회사 Microsoft 계정으로 바로 로그인합니다. 직원은 승인 절차가 없습니다.'],
    ['비밀번호를 잊었어요.','외부 교육생은 교육 담당자에게 비밀번호 초기화를 요청해 주세요. 임시 비밀번호를 받아 로그인하면 새 비밀번호를 정하는 화면이 나옵니다. 직원은 회사 Microsoft 계정 비밀번호를 쓰고, 교육센터 아이디를 쓰는 직원은 로그인 창의 「비밀번호를 잊었나요?」로 재설정 메일을 받습니다. 비밀번호를 5번 틀리면 15분 동안 로그인이 잠깁니다.'],
    ['자료를 볼 수 있는 기간이 있나요?','외부 교육생은 승인할 때 교육 담당자가 정한 교육 기간 동안만 자료를 볼 수 있습니다. 기간이 끝나면 자료가 열리지 않습니다. 기간 연장은 교육 담당자에게 문의해 주세요.'],
    ['자료를 내려받거나 인쇄할 수 있나요?','아니요. 모든 자료는 화면에서 열람만 할 수 있습니다. 내려받기, 인쇄, 외부 공유는 할 수 없습니다.'],
    ['언어는 어떻게 바꾸나요?','화면 오른쪽 위 언어 선택에서 한국어, English, 中文(简体), 中文(繁體), 日本語, Tiếng Việt 중에 고르면 됩니다. 기초 교육 자료는 여러 언어 슬라이드와 영상 자막이 있고, 설비 자료와 매뉴얼은 한국어 원본만 있습니다.'],
    ['사전학습은 누가, 어떻게 하나요?','사전학습은 L1 교육 대상자가 본사 방문 전에 온라인으로 합니다. 모든 섹션의 퀴즈에서 80% 이상 정답을 맞혀야 이수로 인정됩니다. 일부 섹션을 통과하지 못하면 방문 중 L1부터 교육이 진행됩니다.'],
    ['필기평가는 어떻게 보나요?','방문 당일 현장 PC에서 감독 아래 응시합니다. 문제은행에서 20문항이 무작위로 나오고 제한 시간은 30분이며, 80% 이상 정답이면 합격입니다. 공정한 평가를 위해 문항별 정답은 공개하지 않습니다.'],
    ['이수증은 언제 받나요?','단계별 평가를 통과하고 승인이 끝난 단계만 이수증이 발급됩니다. L1과 L2는 교육담당자, 파트장, 그룹장이 승인하고, L3는 심사위원 승인이 더해집니다. 이수증은 인쇄하거나 PDF로 저장할 수 있습니다.']
  ]},
en:{
  title:'How can we help?',lead:'Look for an answer in the FAQ. If it does not solve your problem, contact the training coordinator.',
  search:'Search questions (e.g. password, certificate, language)',noHit:'No matching question. Please use the form below.',
  faqT:'Frequently asked questions',askT:'Contact the training coordinator',askP:'The BU2 Technical Operations Group 1 training coordinator will reply to the email address you enter.',
  cat:'Category',equip:'Equipment',equipNone:'Not selected',msg:'Your question',msgPh:'Describe your question. Mentioning the page or document name helps us answer faster.',
  name:'Name',email:'Email',org:'Organization (company)',optional:'optional',send:'Send',asUser:'Sending as {name} ({email}).',
  done:'We received your question. The training coordinator will reply by email.',
  c_signup:'Sign-up / approval',c_schedule:'Training schedule',c_exam:'Assessment / certificate',c_material:'Material error',c_etc:'Other',
  e_message_length:'Please write at least 5 characters.',e_name_required:'Please enter your name.',e_email_invalid:'Please check the email address.',
  e_too_many:'Too many questions sent. Please try again in an hour.',e_net:'Could not send. Please try again later.',
  faq:[
    ['Can I view materials right after signing up?','No. After you sign up, a training coordinator reviews the request and approves it with your training period. Once approved, log in with the email and password you signed up with. Before approval, logging in shows a message that your request is waiting for approval.'],
    ['Do INTEKPLUS employees need to sign up?','No. Enter your company email in the login window and choose "Continue with Microsoft" to sign in with your company Microsoft account. Employees do not need approval.'],
    ['I forgot my password.','External trainees: ask the training coordinator to reset your password. After you log in with the temporary password, you will be asked to set a new one. Employees use their company Microsoft password; employees with a Training Center ID can use "Forgot your password?" in the login window to get a reset email. After 5 wrong passwords, login is locked for 15 minutes.'],
    ['Is there a viewing period?','External trainees can view materials only during the training period set by the coordinator at approval. After it ends, materials no longer open. Contact the training coordinator to extend it.'],
    ['Can I download or print materials?','No. All materials can only be viewed on screen. Downloading, printing, and sharing outside are not allowed.'],
    ['How do I change the language?','Use the language menu at the top right: 한국어, English, 中文(简体), 中文(繁體), 日本語, Tiếng Việt. Basic training materials have slides and video subtitles in several languages; equipment documents and manuals are available in the original Korean only.'],
    ['Who takes pre-learning, and how?','Pre-learning is for L1 trainees, online, before visiting headquarters. You complete it by answering at least 80% correctly in every section quiz. If some sections are not passed, training starts from L1 during your visit.'],
    ['How does the written exam work?','You take it on a site PC under supervision on the day of your visit. 20 questions are drawn at random from the question bank, the time limit is 30 minutes, and 80% or more correct is a pass. Answers to individual questions are not disclosed, to keep the assessment fair.'],
    ['When do I receive a certificate?','A certificate is issued only for a level whose assessment you passed and whose approval is complete. L1 and L2 are approved by the training coordinator, part leader, and group leader; L3 also needs committee approval. You can print the certificate or save it as PDF.']
  ]},
'zh-CN':{
  title:'需要什么帮助？',lead:'先在常见问题中查找答案，仍未解决请咨询培训负责人。',
  search:'搜索问题（例：密码、证书、语言）',noHit:'没有匹配的问题，请使用下方表单咨询。',
  faqT:'常见问题',askT:'咨询培训负责人',askP:'BU2 技术运营1组培训负责人确认后，会回复到您填写的邮箱。',
  cat:'分类',equip:'相关设备',equipNone:'不选择',msg:'咨询内容',msgPh:'请写下您的问题。注明页面或资料名称可以更快确认。',
  name:'姓名',email:'邮箱',org:'所属（公司名）',optional:'选填',send:'发送咨询',asUser:'以 {name}（{email}）的名义发送。',
  done:'已收到您的咨询。培训负责人确认后将通过邮件回复。',
  c_signup:'注册·审批',c_schedule:'培训日程',c_exam:'评估·证书',c_material:'资料错误',c_etc:'其他',
  e_message_length:'请至少填写5个字。',e_name_required:'请输入姓名。',e_email_invalid:'请检查邮箱地址。',
  e_too_many:'发送次数过多，请1小时后再试。',e_net:'发送失败，请稍后重试。',
  faq:[
    ['注册后可以马上查看资料吗？','不可以。提交注册申请后，培训负责人确认并设定培训期间后予以批准。批准后可用注册的邮箱和密码登录。批准前登录会显示正在等待审批的提示。'],
    ['INTEKPLUS 员工也需要注册吗？','不需要。在登录窗口输入公司邮箱并点击「使用 Microsoft 继续」，即可用公司 Microsoft 账号直接登录。员工无需审批。'],
    ['忘记密码了。','外部学员请联系培训负责人重置密码。使用临时密码登录后会出现设置新密码的画面。员工使用公司 Microsoft 账号密码；使用培训中心账号的员工可在登录窗口点击「忘记密码？」接收重置邮件。密码输错5次将锁定15分钟。'],
    ['查看资料有期限吗？','外部学员只能在审批时培训负责人设定的培训期间内查看资料。期间结束后无法打开资料。如需延长请联系培训负责人。'],
    ['可以下载或打印资料吗？','不可以。所有资料只能在画面上查看，不能下载、打印或对外分享。'],
    ['如何切换语言？','在右上角语言菜单中选择 한국어、English、中文(简体)、中文(繁體)、日本語、Tiếng Việt。基础培训资料提供多语言幻灯片和视频字幕，设备资料和手册只有韩文原版。'],
    ['谁参加预学习？如何进行？','预学习面向 L1 培训对象，在访问总部前在线进行。所有章节测验正确率达到80%以上才算完成。若部分章节未通过，访问期间将从 L1 开始培训。'],
    ['笔试如何进行？','访问当天在现场电脑上于监督下参加。从题库随机抽取20题，限时30分钟，正确率80%以上为合格。为保证公平，不公开每题答案。'],
    ['什么时候可以拿到证书？','只有通过评估且审批完成的阶段才会颁发证书。L1 和 L2 由培训负责人、部长、组长审批，L3 还需评审委员审批。证书可以打印或保存为 PDF。']
  ]},
'zh-TW':{
  title:'需要什麼協助？',lead:'先在常見問題中尋找答案，仍未解決請諮詢教育負責人。',
  search:'搜尋問題（例：密碼、證書、語言）',noHit:'沒有符合的問題，請使用下方表單諮詢。',
  faqT:'常見問題',askT:'諮詢教育負責人',askP:'BU2 技術營運1組教育負責人確認後，會回覆到您填寫的電子郵件。',
  cat:'分類',equip:'相關設備',equipNone:'不選擇',msg:'諮詢內容',msgPh:'請寫下您的問題。註明頁面或資料名稱可以更快確認。',
  name:'姓名',email:'電子郵件',org:'所屬（公司名）',optional:'選填',send:'送出諮詢',asUser:'以 {name}（{email}）的名義送出。',
  done:'已收到您的諮詢。教育負責人確認後將以電子郵件回覆。',
  c_signup:'註冊·核准',c_schedule:'教育日程',c_exam:'評估·證書',c_material:'資料錯誤',c_etc:'其他',
  e_message_length:'請至少填寫5個字。',e_name_required:'請輸入姓名。',e_email_invalid:'請確認電子郵件地址。',
  e_too_many:'送出次數過多，請1小時後再試。',e_net:'送出失敗，請稍後再試。',
  faq:[
    ['註冊後可以馬上查看資料嗎？','不可以。送出註冊申請後，教育負責人確認並設定教育期間後予以核准。核准後可用註冊的電子郵件和密碼登入。核准前登入會顯示正在等待核准的提示。'],
    ['INTEKPLUS 員工也需要註冊嗎？','不需要。在登入視窗輸入公司信箱並點選「使用 Microsoft 繼續」，即可用公司 Microsoft 帳號直接登入。員工不需核准。'],
    ['忘記密碼了。','外部學員請聯絡教育負責人重設密碼。使用臨時密碼登入後會出現設定新密碼的畫面。員工使用公司 Microsoft 帳號密碼；使用教育中心帳號的員工可在登入視窗點選「忘記密碼？」收取重設信。密碼輸錯5次將鎖定15分鐘。'],
    ['查看資料有期限嗎？','外部學員只能在核准時教育負責人設定的教育期間內查看資料。期間結束後無法開啟資料。如需延長請聯絡教育負責人。'],
    ['可以下載或列印資料嗎？','不可以。所有資料只能在畫面上查看，不能下載、列印或對外分享。'],
    ['如何切換語言？','在右上角語言選單中選擇 한국어、English、中文(简体)、中文(繁體)、日本語、Tiếng Việt。基礎教育資料提供多語言投影片和影片字幕，設備資料和手冊只有韓文原版。'],
    ['誰參加事前學習？如何進行？','事前學習以 L1 教育對象為主，在拜訪總部前於線上進行。所有章節測驗正確率達80%以上才算完成。若部分章節未通過，拜訪期間將從 L1 開始教育。'],
    ['筆試如何進行？','拜訪當天在現場電腦上於監督下應試。從題庫隨機抽出20題，限時30分鐘，正確率80%以上為合格。為維持公平，不公開每題答案。'],
    ['什麼時候可以拿到證書？','只有通過評估且核准完成的階段才會發證。L1 和 L2 由教育負責人、部長、組長核准，L3 另需評審委員核准。證書可以列印或儲存為 PDF。']
  ]},
ja:{
  title:'どのようなご用件ですか？',lead:'まずよくある質問で答えを探し、解決しない場合は教育担当者にお問い合わせください。',
  search:'質問を検索（例：パスワード、修了証、言語）',noHit:'該当する質問がありません。下のフォームからお問い合わせください。',
  faqT:'よくある質問',askT:'教育担当者へのお問い合わせ',askP:'BU2 技術運営1グループの教育担当者が確認し、ご入力のメールアドレスに回答します。',
  cat:'分類',equip:'関連設備',equipNone:'選択しない',msg:'お問い合わせ内容',msgPh:'質問内容をご記入ください。画面名や資料名を書いていただくと早く確認できます。',
  name:'氏名',email:'メールアドレス',org:'所属（会社名）',optional:'任意',send:'送信',asUser:'{name}（{email}）として送信します。',
  done:'お問い合わせを受け付けました。教育担当者が確認後、メールで回答します。',
  c_signup:'登録・承認',c_schedule:'教育日程',c_exam:'評価・修了証',c_material:'資料の誤り',c_etc:'その他',
  e_message_length:'5文字以上ご記入ください。',e_name_required:'氏名を入力してください。',e_email_invalid:'メールアドレスを確認してください。',
  e_too_many:'送信回数が多すぎます。1時間後にもう一度お試しください。',e_net:'送信できませんでした。しばらくしてからお試しください。',
  faq:[
    ['登録後すぐに資料を見られますか？','いいえ。登録申請後、教育担当者が確認し教育期間を決めて承認します。承認後、登録したメールアドレスとパスワードでログインできます。承認前にログインすると、承認待ちの案内が表示されます。'],
    ['INTEKPLUS の社員も会員登録が必要ですか？','いいえ。ログイン画面に会社のメールを入力して「Microsoft で続行」を押すと、会社の Microsoft アカウントでそのままログインできます。社員は承認不要です。'],
    ['パスワードを忘れました。','外部の受講者は教育担当者にパスワードのリセットを依頼してください。仮パスワードでログインすると新しいパスワードを設定する画面が表示されます。社員は会社の Microsoft アカウントのパスワードを使います。教育センターの ID を使う社員は、ログイン画面の「パスワードをお忘れですか？」から再設定メールを受け取れます。パスワードを5回間違えると15分間ログインがロックされます。'],
    ['資料を閲覧できる期間はありますか？','外部の受講者は、承認時に教育担当者が決めた教育期間中のみ資料を閲覧できます。期間が終わると資料は開けません。延長は教育担当者にお問い合わせください。'],
    ['資料をダウンロード・印刷できますか？','いいえ。すべての資料は画面上での閲覧のみです。ダウンロード、印刷、外部共有はできません。'],
    ['言語はどう切り替えますか？','画面右上の言語メニューで 한국어、English、中文(简体)、中文(繁體)、日本語、Tiếng Việt から選びます。基礎教育資料は複数言語のスライドと動画字幕があり、設備資料とマニュアルは韓国語の原本のみです。'],
    ['事前学習は誰が、どのように行いますか？','事前学習は L1 の受講者が本社訪問前にオンラインで行います。すべてのセクションのクイズで80%以上正解すると修了と認められます。一部のセクションが未合格の場合、訪問中に L1 から教育を行います。'],
    ['筆記試験はどのように受けますか？','訪問当日に現場の PC で監督のもと受験します。問題バンクから20問がランダムに出題され、制限時間は30分、80%以上正解で合格です。公正な評価のため、各問の正解は公開しません。'],
    ['修了証はいつもらえますか？','評価に合格し承認が完了したレベルのみ修了証が発行されます。L1 と L2 は教育担当者、パート長、グループ長が承認し、L3 は審査委員の承認が加わります。修了証は印刷または PDF 保存ができます。']
  ]},
vi:{
  title:'Chúng tôi có thể giúp gì?',lead:'Hãy tìm câu trả lời trong phần câu hỏi thường gặp. Nếu chưa giải quyết được, hãy liên hệ người phụ trách đào tạo.',
  search:'Tìm câu hỏi (vd: mật khẩu, chứng nhận, ngôn ngữ)',noHit:'Không có câu hỏi phù hợp. Vui lòng gửi câu hỏi bằng biểu mẫu bên dưới.',
  faqT:'Câu hỏi thường gặp',askT:'Liên hệ người phụ trách đào tạo',askP:'Người phụ trách đào tạo của BU2 Technical Operations Group 1 sẽ trả lời qua email bạn nhập.',
  cat:'Phân loại',equip:'Thiết bị liên quan',equipNone:'Không chọn',msg:'Nội dung câu hỏi',msgPh:'Hãy mô tả câu hỏi. Ghi kèm tên trang hoặc tên tài liệu sẽ giúp kiểm tra nhanh hơn.',
  name:'Họ tên',email:'Email',org:'Đơn vị (tên công ty)',optional:'không bắt buộc',send:'Gửi câu hỏi',asUser:'Gửi với tên {name} ({email}).',
  done:'Chúng tôi đã nhận câu hỏi. Người phụ trách đào tạo sẽ trả lời qua email.',
  c_signup:'Đăng ký / phê duyệt',c_schedule:'Lịch đào tạo',c_exam:'Đánh giá / chứng nhận',c_material:'Lỗi tài liệu',c_etc:'Khác',
  e_message_length:'Vui lòng viết ít nhất 5 ký tự.',e_name_required:'Vui lòng nhập họ tên.',e_email_invalid:'Vui lòng kiểm tra địa chỉ email.',
  e_too_many:'Bạn đã gửi quá nhiều lần. Vui lòng thử lại sau 1 giờ.',e_net:'Không gửi được. Vui lòng thử lại sau.',
  faq:[
    ['Đăng ký xong có xem tài liệu ngay được không?','Không. Sau khi bạn gửi đăng ký, người phụ trách đào tạo sẽ xem xét và phê duyệt kèm thời gian đào tạo. Sau khi được duyệt, hãy đăng nhập bằng email và mật khẩu đã đăng ký. Nếu đăng nhập trước khi được duyệt, bạn sẽ thấy thông báo đang chờ phê duyệt.'],
    ['Nhân viên INTEKPLUS có cần đăng ký không?','Không. Nhập email công ty vào cửa sổ đăng nhập và chọn "Tiếp tục với Microsoft" để đăng nhập bằng tài khoản Microsoft của công ty. Nhân viên không cần phê duyệt.'],
    ['Tôi quên mật khẩu.','Học viên bên ngoài: hãy nhờ người phụ trách đào tạo đặt lại mật khẩu. Sau khi đăng nhập bằng mật khẩu tạm, bạn sẽ được yêu cầu đặt mật khẩu mới. Nhân viên dùng mật khẩu tài khoản Microsoft công ty; nhân viên dùng ID Trung tâm đào tạo có thể chọn "Quên mật khẩu?" trong cửa sổ đăng nhập để nhận email đặt lại. Nhập sai mật khẩu 5 lần sẽ bị khóa đăng nhập 15 phút.'],
    ['Có thời hạn xem tài liệu không?','Học viên bên ngoài chỉ xem được tài liệu trong thời gian đào tạo do người phụ trách đặt khi phê duyệt. Hết thời gian, tài liệu sẽ không mở được. Muốn gia hạn, hãy liên hệ người phụ trách đào tạo.'],
    ['Có tải xuống hoặc in tài liệu được không?','Không. Mọi tài liệu chỉ xem trên màn hình. Không thể tải xuống, in hay chia sẻ ra ngoài.'],
    ['Đổi ngôn ngữ như thế nào?','Dùng menu ngôn ngữ ở góc trên bên phải: 한국어, English, 中文(简体), 中文(繁體), 日本語, Tiếng Việt. Tài liệu đào tạo cơ bản có slide và phụ đề video nhiều ngôn ngữ; tài liệu thiết bị và sổ tay chỉ có bản gốc tiếng Hàn.'],
    ['Ai học trước và học như thế nào?','Học trước dành cho học viên L1, học trực tuyến trước khi đến trụ sở. Bạn hoàn thành khi trả lời đúng từ 80% trở lên ở bài kiểm tra của mọi phần. Nếu chưa đạt một số phần, khi đến trụ sở bạn sẽ học từ L1.'],
    ['Thi viết diễn ra thế nào?','Bạn thi trên máy tính tại chỗ dưới sự giám sát vào ngày đến trụ sở. 20 câu được chọn ngẫu nhiên từ ngân hàng câu hỏi, thời gian 30 phút, đúng từ 80% trở lên là đạt. Để đảm bảo công bằng, đáp án từng câu không được công bố.'],
    ['Khi nào tôi nhận chứng nhận?','Chứng nhận chỉ được cấp cho cấp độ đã đạt đánh giá và đã hoàn tất phê duyệt. L1 và L2 do người phụ trách đào tạo, trưởng bộ phận và trưởng nhóm phê duyệt; L3 cần thêm phê duyệt của hội đồng. Bạn có thể in chứng nhận hoặc lưu thành PDF.']
  ]}
};
function hpx(k){var l=(typeof getLang==='function')?getLang():'ko';var d=HP_I18N[l]&&HP_I18N[l][k];return d!==undefined?d:HP_I18N.ko[k];}
function hpEsc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
var HP={q:'',open:{},sent:false};
var HP_EQ=[['smtv','iSIS-SMTV'],['nbga','iSIS-NBGA'],['qpm','iSIS-QPM'],['fcb3d','iSIS-FCB3D']];

function hpFaqHtml(){
  var q=HP.q.trim().toLowerCase(),list=hpx('faq'),out='';
  list.forEach(function(f,i){
    if(q&&(f[0]+' '+f[1]).toLowerCase().indexOf(q)<0)return;
    var on=HP.open[i]||!!q;
    out+='<div class="hp-q'+(on?' on':'')+'"><button class="hp-qh" aria-expanded="'+on+'" onclick="hpToggle('+i+')"><span>'+hpEsc(f[0])+'</span><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>'
      +'<div class="hp-qa">'+hpEsc(f[1])+'</div></div>';
  });
  return out||'<div class="hp-nohit">'+hpEsc(hpx('noHit'))+' <a href="#ask" class="e-link">'+hpEsc(hpx('askT'))+'</a></div>';
}
function hpToggle(i){HP.open[i]=!HP.open[i];document.getElementById('hpFaq').innerHTML=hpFaqHtml();}
function hpSearch(v){HP.q=v;document.getElementById('hpFaq').innerHTML=hpFaqHtml();}

function hpFormHtml(){
  if(HP.sent)return '<div class="e-msg ok hp-done">'+hpEsc(hpx('done'))+'</div>';
  var u=(typeof EDU!=='undefined'&&EDU.user)?EDU.user:null;
  var cats=['signup','schedule','exam','material','etc'].map(function(c){return '<option value="'+c+'">'+hpEsc(hpx('c_'+c))+'</option>';}).join('');
  var eqs='<option value="">'+hpEsc(hpx('equipNone'))+'</option>'+HP_EQ.map(function(e){return '<option value="'+e[0]+'">'+e[1]+'</option>';}).join('');
  var who=u?'<p class="hp-as">'+hpEsc(hpx('asUser').split('{name}').join(u.name).split('{email}').join(u.email))+'</p>'
    :'<div class="hp-row3"><div class="e-field"><label for="hp_name">'+hpEsc(hpx('name'))+' *</label><input class="e-in" id="hp_name" autocomplete="name" maxlength="60"></div>'
      +'<div class="e-field"><label for="hp_email">'+hpEsc(hpx('email'))+' *</label><input class="e-in" id="hp_email" type="email" autocomplete="email"></div>'
      +'<div class="e-field"><label for="hp_org">'+hpEsc(hpx('org'))+' <span class="hp-opt">'+hpEsc(hpx('optional'))+'</span></label><input class="e-in" id="hp_org" autocomplete="organization" maxlength="100"></div></div>';
  return '<div id="hpMsg"></div>'
    +'<div class="hp-row2"><div class="e-field"><label for="hp_cat">'+hpEsc(hpx('cat'))+'</label><select class="e-in" id="hp_cat">'+cats+'</select></div>'
    +'<div class="e-field"><label for="hp_eq">'+hpEsc(hpx('equip'))+'</label><select class="e-in" id="hp_eq">'+eqs+'</select></div></div>'
    +'<div class="e-field"><label for="hp_msg">'+hpEsc(hpx('msg'))+' *</label><textarea class="e-in hp-ta" id="hp_msg" maxlength="3000" placeholder="'+hpEsc(hpx('msgPh'))+'"></textarea></div>'
    +who
    +'<input type="text" id="hp_web" name="website" tabindex="-1" autocomplete="off" class="hp-hp" aria-hidden="true">'
    +'<button class="e-btn pri lg" id="hpSend" onclick="hpSend(this)">'+hpEsc(hpx('send'))+'</button>';
}
function hpV(id){var e=document.getElementById(id);return e?String(e.value||''):'';}
function hpSend(btn){
  var b={category:hpV('hp_cat'),equip:hpV('hp_eq'),message:hpV('hp_msg').trim(),name:hpV('hp_name').trim(),email:hpV('hp_email').trim(),org:hpV('hp_org').trim(),
    lang:(typeof getLang==='function')?getLang():'ko',website:hpV('hp_web')};
  var box=document.getElementById('hpMsg');
  function show(t){box.innerHTML='<div class="e-msg err">'+hpEsc(t)+'</div>';}
  if(b.message.length<5)return show(hpx('e_message_length'));
  var u=(typeof EDU!=='undefined'&&EDU.user)?EDU.user:null;
  if(!u){
    if(!b.name)return show(hpx('e_name_required'));
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(b.email))return show(hpx('e_email_invalid'));
  }
  btn.disabled=true;
  eduApi('/api/inquiry',b).then(function(){HP.sent=true;document.getElementById('hpForm').innerHTML=hpFormHtml();},
    function(e){btn.disabled=false;show(hpx('e_'+e.code)||hpx('e_net'));});
}

function renderHelp(){
  var root=document.getElementById('hpRoot');if(!root)return;
  root.innerHTML='<section class="hp-hero"><div class="e-wrap"><h1>'+hpEsc(hpx('title'))+'</h1><p>'+hpEsc(hpx('lead'))+'</p>'
      +'<div class="hp-search"><svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><circle cx="9" cy="9" r="6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M14 14l4 4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
      +'<input class="e-in" id="hpQ" type="search" placeholder="'+hpEsc(hpx('search'))+'" value="'+hpEsc(HP.q)+'" oninput="hpSearch(this.value)"></div></div></section>'
    +'<main class="e-wrap hp-main">'
      +'<section id="faq"><h2>'+hpEsc(hpx('faqT'))+'</h2><div class="hp-faq" id="hpFaq">'+hpFaqHtml()+'</div></section>'
      +'<section id="ask" class="hp-ask"><h2>'+hpEsc(hpx('askT'))+'</h2><p class="hp-sub">'+hpEsc(hpx('askP'))+'</p><div id="hpForm">'+hpFormHtml()+'</div></section>'
    +'</main>';
  document.title=hpx('faqT')+' · '+shT('brand');
  if(location.hash==='#ask'||location.hash==='#faq'){var t=document.getElementById(location.hash.slice(1));if(t)setTimeout(function(){t.scrollIntoView();},30);}
}
window.onEduAuth=function(){var f=document.getElementById('hpForm');if(f&&!HP.sent)f.innerHTML=hpFormHtml();};
(function(){var prev=window.onSiteLang;window.onSiteLang=function(l){if(prev)prev(l);renderHelp();};})();
document.addEventListener('DOMContentLoaded',renderHelp);
