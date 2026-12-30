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
    ['비밀번호를 잊었어요.','외부 교육생은 교육 담당자에게 비밀번호 초기화를 요청해 주세요. 임시 비밀번호를 받아 로그인하면 새 비밀번호를 정하는 화면이 나옵니다. 직원은 회사 Microsoft 계정으로 로그인하므로, 비밀번호는 회사 Microsoft 계정 비밀번호를 바꾸는 방법을 따릅니다. 비밀번호를 5번 틀리면 15분 동안 로그인이 잠깁니다.'],
    ['자료를 볼 수 있는 기간이 있나요?','외부 교육생은 승인할 때 교육 담당자가 정한 교육 기간 동안만 자료를 볼 수 있습니다. 기간이 끝나면 자료가 열리지 않습니다. 기간 연장은 교육 담당자에게 문의해 주세요.'],
    ['자료를 내려받거나 인쇄할 수 있나요?','아니요. 모든 자료는 화면에서 열람만 할 수 있습니다. 내려받기, 인쇄, 외부 공유는 할 수 없습니다.'],
    ['언어는 어떻게 바꾸나요?','화면 오른쪽 위 언어 선택에서 한국어, English, 中文(简体), 中文(繁體), 日本語, Tiếng Việt 중에 고르면 됩니다. 기초 교육 자료는 여러 언어 슬라이드와 영상 자막이 있고, 설비 자료와 매뉴얼은 한국어 원본만 있습니다.'],
    ['사전학습은 누가, 어떻게 하나요?','사전학습은 L1 교육 대상자가 본사 방문 전에 온라인으로 합니다. 모든 섹션의 퀴즈를 내고 전체 정답률이 60% 이상이면 필기평가를 볼 수 있습니다. 60%에 못 미치면 복습이 필요한 섹션의 슬라이드를 다시 보고 횟수 제한 없이 다시 풀 수 있습니다.'],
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
    ['I forgot my password.','External trainees: ask the training coordinator to reset your password. After you log in with the temporary password, you will be asked to set a new one. Employees sign in with their company Microsoft account, so reset that password the way you normally reset your company Microsoft password. After 5 wrong passwords, login is locked for 15 minutes.'],
    ['Is there a viewing period?','External trainees can view materials only during the training period set by the coordinator at approval. After it ends, materials no longer open. Contact the training coordinator to extend it.'],
    ['Can I download or print materials?','No. All materials can only be viewed on screen. Downloading, printing, and sharing outside are not allowed.'],
    ['How do I change the language?','Use the language menu at the top right: 한국어, English, 中文(简体), 中文(繁體), 日本語, Tiếng Việt. Basic training materials have slides and video subtitles in several languages; equipment documents and manuals are available in the original Korean only.'],
    ['Who takes pre-learning, and how?','Pre-learning is for L1 trainees, online, before visiting headquarters. Submit every section quiz and get at least 60% correct overall to take the written exam. Below 60%, review the slides of the sections you missed and retake those quizzes as many times as you need.'],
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
    ['忘记密码了。','外部学员请联系培训负责人重置密码。使用临时密码登录后会出现设置新密码的画面。员工使用公司 Microsoft 账号登录，密码请按公司 Microsoft 账号的方式重置。密码输错5次将锁定15分钟。'],
    ['查看资料有期限吗？','外部学员只能在审批时培训负责人设定的培训期间内查看资料。期间结束后无法打开资料。如需延长请联系培训负责人。'],
    ['可以下载或打印资料吗？','不可以。所有资料只能在画面上查看，不能下载、打印或对外分享。'],
    ['如何切换语言？','在右上角语言菜单中选择 한국어、English、中文(简体)、中文(繁體)、日本語、Tiếng Việt。基础培训资料提供多语言幻灯片和视频字幕，设备资料和手册只有韩文原版。'],
    ['谁参加预学习？如何进行？','预学习面向 L1 培训对象，在访问总部前在线进行。提交所有小节的测验，且总正确率达到60%以上，即可参加笔试。未达到60%时，可重新查看需要复习的小节并再次作答，次数不限。'],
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
    ['忘記密碼了。','外部學員請聯絡教育負責人重設密碼。使用臨時密碼登入後會出現設定新密碼的畫面。員工使用公司 Microsoft 帳號登入，密碼請依公司 Microsoft 帳號的方式重設。密碼輸錯5次將鎖定15分鐘。'],
    ['查看資料有期限嗎？','外部學員只能在核准時教育負責人設定的教育期間內查看資料。期間結束後無法開啟資料。如需延長請聯絡教育負責人。'],
    ['可以下載或列印資料嗎？','不可以。所有資料只能在畫面上查看，不能下載、列印或對外分享。'],
    ['如何切換語言？','在右上角語言選單中選擇 한국어、English、中文(简体)、中文(繁體)、日本語、Tiếng Việt。基礎教育資料提供多語言投影片和影片字幕，設備資料和手冊只有韓文原版。'],
    ['誰參加事前學習？如何進行？','事前學習以 L1 教育對象為主，在拜訪總部前於線上進行。提交所有小節的測驗，且總正確率達60%以上，即可參加筆試。未達60%時，可重新查看需要複習的小節並再次作答，次數不限。'],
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
    ['パスワードを忘れました。','外部の受講者は教育担当者にパスワードのリセットを依頼してください。仮パスワードでログインすると新しいパスワードを設定する画面が表示されます。社員は会社の Microsoft アカウントでログインするため、パスワードは会社の Microsoft アカウントと同じ方法で再設定してください。パスワードを5回間違えると15分間ログインがロックされます。'],
    ['資料を閲覧できる期間はありますか？','外部の受講者は、承認時に教育担当者が決めた教育期間中のみ資料を閲覧できます。期間が終わると資料は開けません。延長は教育担当者にお問い合わせください。'],
    ['資料をダウンロード・印刷できますか？','いいえ。すべての資料は画面上での閲覧のみです。ダウンロード、印刷、外部共有はできません。'],
    ['言語はどう切り替えますか？','画面右上の言語メニューで 한국어、English、中文(简体)、中文(繁體)、日本語、Tiếng Việt から選びます。基礎教育資料は複数言語のスライドと動画字幕があり、設備資料とマニュアルは韓国語の原本のみです。'],
    ['事前学習は誰が、どのように行いますか？','事前学習は L1 の受講者が本社訪問前にオンラインで行います。すべてのセクションのクイズを提出し、全体の正答率が60%以上になると筆記試験を受けられます。60%に届かない場合は、復習が必要なセクションのスライドを見直し、何度でも受け直せます。'],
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
    ['Tôi quên mật khẩu.','Học viên bên ngoài: hãy nhờ người phụ trách đào tạo đặt lại mật khẩu. Sau khi đăng nhập bằng mật khẩu tạm, bạn sẽ được yêu cầu đặt mật khẩu mới. Nhân viên đăng nhập bằng tài khoản Microsoft công ty, nên hãy đặt lại mật khẩu theo cách thông thường của tài khoản Microsoft công ty. Nhập sai mật khẩu 5 lần sẽ bị khóa đăng nhập 15 phút.'],
    ['Có thời hạn xem tài liệu không?','Học viên bên ngoài chỉ xem được tài liệu trong thời gian đào tạo do người phụ trách đặt khi phê duyệt. Hết thời gian, tài liệu sẽ không mở được. Muốn gia hạn, hãy liên hệ người phụ trách đào tạo.'],
    ['Có tải xuống hoặc in tài liệu được không?','Không. Mọi tài liệu chỉ xem trên màn hình. Không thể tải xuống, in hay chia sẻ ra ngoài.'],
    ['Đổi ngôn ngữ như thế nào?','Dùng menu ngôn ngữ ở góc trên bên phải: 한국어, English, 中文(简体), 中文(繁體), 日本語, Tiếng Việt. Tài liệu đào tạo cơ bản có slide và phụ đề video nhiều ngôn ngữ; tài liệu thiết bị và sổ tay chỉ có bản gốc tiếng Hàn.'],
    ['Ai học trước và học như thế nào?','Học trước dành cho học viên L1, học trực tuyến trước khi đến trụ sở. Nộp hết bài kiểm tra của các phần và đúng từ 60% tính chung thì được làm bài thi viết. Nếu dưới 60%, bạn xem lại slide của phần cần ôn và làm lại, không giới hạn số lần.'],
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
  eduApi('/api/inquiry',b).then(function(){HP.sent=true;hbRender();},
    function(e){btn.disabled=false;show(hpx('e_'+e.code)||hpx('e_net'));});
}

function renderHelp(){
  var root=document.getElementById('hpRoot');if(!root)return;
  root.innerHTML='<section class="hp-hero"><div class="e-wrap"><h1>'+hpEsc(hpx('title'))+'</h1><p>'+hpEsc(hpx('lead'))+'</p>'
      +'<div class="hp-search"><svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><circle cx="9" cy="9" r="6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M14 14l4 4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
      +'<input class="e-in" id="hpQ" type="search" placeholder="'+hpEsc(hpx('search'))+'" value="'+hpEsc(HP.q)+'" oninput="hpSearch(this.value)"></div></div></section>'
    +'<main class="e-wrap hp-main">'
      +'<section id="faq"><h2>'+hpEsc(hpx('faqT'))+'</h2><div class="hp-faq" id="hpFaq">'+hpFaqHtml()+'</div></section>'
      +'<section id="ask" class="hp-ask"><h2 id="hpAskT">'+hpEsc(hpx('askT'))+'</h2><p class="hp-sub" id="hpAskP">'+hpEsc(hpx('askP'))+'</p><div id="hpForm"></div></section>'
    +'</main>';
  document.title=hpx('faqT')+' · '+shT('brand');
  hbRender();
  if(/^#board/.test(location.hash)){var a=document.getElementById('ask');if(a)setTimeout(function(){a.scrollIntoView();},30);}
  else if(location.hash==='#ask'||location.hash==='#faq'){var t=document.getElementById(location.hash.slice(1));if(t)setTimeout(function(){t.scrollIntoView();},30);}
}
window.onEduAuth=function(){
  if(HB.dirty)return;
  hbRender();
  // 로그인이 확인되면 게시판이 자주 묻는 질문 위로 올라간다 → 게시판 링크로 왔으면 그 자리로 다시 맞춘다
  if(/^#board/.test(location.hash))setTimeout(function(){var a=document.getElementById('ask');if(a)a.scrollIntoView();},40);
};
(function(){var prev=window.onSiteLang;window.onSiteLang=function(l){if(prev)prev(l);renderHelp();};})();
document.addEventListener('DOMContentLoaded',renderHelp);

/* ═══════════════════════════════════════════
   문의 게시판: 로그인한 사용자는 게시판, 로그인 안 한 사람은 위 문의 양식.
   참고한 패턴: 국내 서비스 1:1 문의 게시판(비밀글 자물쇠, 답변 대기·완료 배지, 답변은 글 아래 상자),
   GitHub Issues 목록(내 글만 거르기, 검색)과 Zendesk 요청 화면(답변 달린 글은 수정 잠금).
═══════════════════════════════════════════ */
var HB_I18N={
ko:{bNewAns:'새 답변',bSecretTag:'비밀글',bT:'문의 게시판',bP:'궁금한 점을 글로 남기면 교육 담당자가 이 게시판에 답변을 답니다. 비밀글은 나와 교육 담당자만 볼 수 있습니다.',
  bWrite:'글쓰기',bSearch:'제목이나 내용으로 검색',bAllCat:'모든 분류',bMine:'내 글만',bNo:'번호',bTitle:'제목',bAuthor:'작성자',bStatus:'상태',bDate:'작성일',
  sOpen:'답변 대기',sDone:'답변 완료',bLocked:'비밀글입니다',bEmpty:'아직 글이 없습니다. 첫 문의를 남겨 보세요.',bNoHit:'찾는 글이 없습니다.',
  bSecret:'비밀글로 쓰기',bSecretHint:'나와 교육 담당자만 볼 수 있습니다.',bTitlePh:'한 줄로 요약해 주세요',bSave:'등록',bEditSave:'수정 완료',bCancel:'취소',
  bList:'목록',bEdit:'수정',bDel:'삭제',bDelQ:'이 글을 지울까요? 지운 글은 되살릴 수 없습니다.',bLeaveQ:'쓰던 내용이 사라집니다. 나갈까요?',
  bAnswer:'교육 담당자 답변',bWaiting:'교육 담당자가 확인하고 있습니다. 답변이 달리면 이 글에서 볼 수 있습니다.',bAnsWrite:'답변 쓰기',bAnsSave:'답변 등록',bAnsUpd:'답변 수정',
  bAnsPh:'답변은 글쓴이에게 이 게시판으로 보입니다.',bGuest:'로그인 없이 보낸 문의',bEdited:'수정됨',bLockedEdit:'답변이 달린 글은 고칠 수 없습니다. 더 물어볼 내용은 새 글로 남겨 주세요.',
  bNeedLogin:'게시판 글은 로그인해야 볼 수 있습니다.',bLogin:'로그인',gLogin:'로그인하면 문의 게시판에서 지난 문의와 답변을 볼 수 있습니다.',bPrev:'이전',bNext:'다음',
  bReplyMail:'답변 이메일',bAdminInfo:'관리자에게만 보이는 정보',
  e_title_length:'제목을 2자 이상 100자 이하로 적어 주세요.',e_secret:'비밀글이라 볼 수 없습니다.',e_not_found:'글이 없거나 지워졌습니다.',e_answered:'답변이 달린 글은 고칠 수 없습니다.',e_answer_length:'답변이 너무 깁니다.',e_load:'목록을 불러오지 못했습니다. 잠시 뒤 다시 시도해 주세요.'},
en:{bNewAns:'New answer',bSecretTag:'Private',bT:'Question board',bP:'Post your question and the training coordinator will answer it here. Private posts are visible only to you and the coordinator.',
  bWrite:'New post',bSearch:'Search titles and text',bAllCat:'All categories',bMine:'My posts',bNo:'No.',bTitle:'Title',bAuthor:'Author',bStatus:'Status',bDate:'Posted',
  sOpen:'Waiting',sDone:'Answered',bLocked:'Private post',bEmpty:'No posts yet. Ask the first question.',bNoHit:'No posts found.',
  bSecret:'Private post',bSecretHint:'Only you and the training coordinator can see it.',bTitlePh:'Sum it up in one line',bSave:'Post',bEditSave:'Save changes',bCancel:'Cancel',
  bList:'Back to list',bEdit:'Edit',bDel:'Delete',bDelQ:'Delete this post? It cannot be restored.',bLeaveQ:'What you wrote will be lost. Leave anyway?',
  bAnswer:'Answer from the training coordinator',bWaiting:'The training coordinator is looking into it. The answer will appear on this post.',bAnsWrite:'Write an answer',bAnsSave:'Post answer',bAnsUpd:'Update answer',
  bAnsPh:'The author will see this answer on the board.',bGuest:'Sent without signing in',bEdited:'edited',bLockedEdit:'Posts with an answer cannot be edited. Please ask follow-up questions in a new post.',
  bNeedLogin:'Sign in to read board posts.',bLogin:'Sign in',gLogin:'Sign in to see your past questions and answers on the question board.',bPrev:'Previous',bNext:'Next',
  bReplyMail:'Reply email',bAdminInfo:'Visible to admins only',
  e_title_length:'Title must be 2 to 100 characters.',e_secret:'This post is private.',e_not_found:'The post does not exist or was deleted.',e_answered:'Posts with an answer cannot be edited.',e_answer_length:'The answer is too long.',e_load:'Could not load the list. Please try again later.'},
'zh-CN':{bNewAns:'新回复',bSecretTag:'私密',bT:'咨询留言板',bP:'留下您的问题，培训负责人会在此回复。私密帖只有您和培训负责人可以查看。',
  bWrite:'发帖',bSearch:'按标题或内容搜索',bAllCat:'全部分类',bMine:'只看我的',bNo:'编号',bTitle:'标题',bAuthor:'作者',bStatus:'状态',bDate:'发布日期',
  sOpen:'待回复',sDone:'已回复',bLocked:'私密帖',bEmpty:'还没有帖子，来提第一个问题吧。',bNoHit:'没有找到帖子。',
  bSecret:'设为私密帖',bSecretHint:'只有您和培训负责人可以查看。',bTitlePh:'用一句话概括',bSave:'发布',bEditSave:'保存修改',bCancel:'取消',
  bList:'返回列表',bEdit:'修改',bDel:'删除',bDelQ:'确定删除此帖？删除后无法恢复。',bLeaveQ:'正在写的内容会丢失，确定离开吗？',
  bAnswer:'培训负责人回复',bWaiting:'培训负责人正在确认，回复后会显示在此帖中。',bAnsWrite:'写回复',bAnsSave:'发布回复',bAnsUpd:'修改回复',
  bAnsPh:'作者会在留言板上看到此回复。',bGuest:'未登录发送的咨询',bEdited:'已修改',bLockedEdit:'已回复的帖子不能修改。如有其他问题，请另发新帖。',
  bNeedLogin:'登录后才能查看留言板。',bLogin:'登录',gLogin:'登录后可在咨询留言板查看以往的咨询和回复。',bPrev:'上一页',bNext:'下一页',
  bReplyMail:'回复邮箱',bAdminInfo:'仅管理员可见',
  e_title_length:'标题请填写2到100个字。',e_secret:'这是私密帖，无法查看。',e_not_found:'帖子不存在或已删除。',e_answered:'已回复的帖子不能修改。',e_answer_length:'回复太长。',e_load:'列表加载失败，请稍后重试。'},
'zh-TW':{bNewAns:'新回覆',bSecretTag:'私密',bT:'諮詢留言板',bP:'留下您的問題，教育負責人會在此回覆。私密文章只有您和教育負責人可以查看。',
  bWrite:'發文',bSearch:'依標題或內容搜尋',bAllCat:'全部分類',bMine:'只看我的',bNo:'編號',bTitle:'標題',bAuthor:'作者',bStatus:'狀態',bDate:'發布日期',
  sOpen:'待回覆',sDone:'已回覆',bLocked:'私密文章',bEmpty:'還沒有文章，來提第一個問題吧。',bNoHit:'找不到文章。',
  bSecret:'設為私密文章',bSecretHint:'只有您和教育負責人可以查看。',bTitlePh:'用一句話概括',bSave:'發布',bEditSave:'儲存修改',bCancel:'取消',
  bList:'返回列表',bEdit:'修改',bDel:'刪除',bDelQ:'確定刪除此文章？刪除後無法復原。',bLeaveQ:'正在寫的內容會遺失，確定離開嗎？',
  bAnswer:'教育負責人回覆',bWaiting:'教育負責人正在確認，回覆後會顯示在此文章中。',bAnsWrite:'寫回覆',bAnsSave:'發布回覆',bAnsUpd:'修改回覆',
  bAnsPh:'作者會在留言板上看到此回覆。',bGuest:'未登入送出的諮詢',bEdited:'已修改',bLockedEdit:'已回覆的文章不能修改。如有其他問題，請另發新文章。',
  bNeedLogin:'登入後才能查看留言板。',bLogin:'登入',gLogin:'登入後可在諮詢留言板查看以往的諮詢和回覆。',bPrev:'上一頁',bNext:'下一頁',
  bReplyMail:'回覆信箱',bAdminInfo:'僅管理員可見',
  e_title_length:'標題請填寫2到100個字。',e_secret:'這是私密文章，無法查看。',e_not_found:'文章不存在或已刪除。',e_answered:'已回覆的文章不能修改。',e_answer_length:'回覆太長。',e_load:'列表載入失敗，請稍後再試。'},
ja:{bNewAns:'新しい回答',bSecretTag:'非公開',bT:'お問い合わせ掲示板',bP:'質問を投稿すると、教育担当者がこの掲示板で回答します。非公開の投稿はあなたと教育担当者だけが見られます。',
  bWrite:'投稿する',bSearch:'タイトルや本文で検索',bAllCat:'すべての分類',bMine:'自分の投稿のみ',bNo:'番号',bTitle:'タイトル',bAuthor:'投稿者',bStatus:'状態',bDate:'投稿日',
  sOpen:'回答待ち',sDone:'回答済み',bLocked:'非公開の投稿です',bEmpty:'まだ投稿がありません。最初の質問をどうぞ。',bNoHit:'投稿が見つかりません。',
  bSecret:'非公開で投稿',bSecretHint:'あなたと教育担当者だけが見られます。',bTitlePh:'一行で要約してください',bSave:'投稿',bEditSave:'修正を保存',bCancel:'キャンセル',
  bList:'一覧へ',bEdit:'修正',bDel:'削除',bDelQ:'この投稿を削除しますか？削除すると元に戻せません。',bLeaveQ:'書きかけの内容が消えます。移動しますか？',
  bAnswer:'教育担当者からの回答',bWaiting:'教育担当者が確認しています。回答はこの投稿に表示されます。',bAnsWrite:'回答を書く',bAnsSave:'回答を投稿',bAnsUpd:'回答を修正',
  bAnsPh:'投稿者はこの回答を掲示板で見られます。',bGuest:'ログインせずに送られた問い合わせ',bEdited:'修正済み',bLockedEdit:'回答済みの投稿は修正できません。追加の質問は新しい投稿でお願いします。',
  bNeedLogin:'掲示板の投稿はログインすると見られます。',bLogin:'ログイン',gLogin:'ログインすると、お問い合わせ掲示板で過去の質問と回答を確認できます。',bPrev:'前へ',bNext:'次へ',
  bReplyMail:'返信先メール',bAdminInfo:'管理者のみ表示',
  e_title_length:'タイトルは2〜100文字で入力してください。',e_secret:'非公開の投稿のため見られません。',e_not_found:'投稿が存在しないか、削除されました。',e_answered:'回答済みの投稿は修正できません。',e_answer_length:'回答が長すぎます。',e_load:'一覧を読み込めませんでした。しばらくしてから再度お試しください。'},
vi:{bNewAns:'Trả lời mới',bSecretTag:'Riêng tư',bT:'Bảng hỏi đáp',bP:'Hãy đăng câu hỏi, người phụ trách đào tạo sẽ trả lời ngay trên bảng này. Bài riêng tư chỉ bạn và người phụ trách xem được.',
  bWrite:'Viết bài',bSearch:'Tìm theo tiêu đề hoặc nội dung',bAllCat:'Tất cả phân loại',bMine:'Chỉ bài của tôi',bNo:'Số',bTitle:'Tiêu đề',bAuthor:'Người viết',bStatus:'Trạng thái',bDate:'Ngày đăng',
  sOpen:'Chờ trả lời',sDone:'Đã trả lời',bLocked:'Bài riêng tư',bEmpty:'Chưa có bài nào. Hãy đặt câu hỏi đầu tiên.',bNoHit:'Không tìm thấy bài.',
  bSecret:'Đăng riêng tư',bSecretHint:'Chỉ bạn và người phụ trách đào tạo xem được.',bTitlePh:'Tóm tắt trong một dòng',bSave:'Đăng',bEditSave:'Lưu thay đổi',bCancel:'Hủy',
  bList:'Về danh sách',bEdit:'Sửa',bDel:'Xóa',bDelQ:'Xóa bài này? Bài đã xóa không thể khôi phục.',bLeaveQ:'Nội dung đang viết sẽ mất. Vẫn rời đi?',
  bAnswer:'Trả lời của người phụ trách đào tạo',bWaiting:'Người phụ trách đào tạo đang xem. Câu trả lời sẽ hiện trong bài này.',bAnsWrite:'Viết câu trả lời',bAnsSave:'Đăng câu trả lời',bAnsUpd:'Sửa câu trả lời',
  bAnsPh:'Người viết sẽ thấy câu trả lời này trên bảng.',bGuest:'Gửi khi chưa đăng nhập',bEdited:'đã sửa',bLockedEdit:'Bài đã có câu trả lời thì không sửa được. Câu hỏi thêm hãy đăng bài mới.',
  bNeedLogin:'Hãy đăng nhập để xem bài trên bảng.',bLogin:'Đăng nhập',gLogin:'Đăng nhập để xem các câu hỏi và câu trả lời trước đây trên bảng hỏi đáp.',bPrev:'Trước',bNext:'Sau',
  bReplyMail:'Email nhận trả lời',bAdminInfo:'Chỉ quản trị viên thấy',
  e_title_length:'Tiêu đề phải từ 2 đến 100 ký tự.',e_secret:'Đây là bài riêng tư.',e_not_found:'Bài không tồn tại hoặc đã bị xóa.',e_answered:'Bài đã có câu trả lời thì không sửa được.',e_answer_length:'Câu trả lời quá dài.',e_load:'Không tải được danh sách. Vui lòng thử lại sau.'}
};
for(var _l in HB_I18N){if(HP_I18N[_l])for(var _k in HB_I18N[_l])HP_I18N[_l][_k]=HB_I18N[_l][_k];}

var HB={view:'list',id:0,page:1,q:'',cat:'',mine:0,list:null,post:null,err:'',dirty:false};
function hbUser(){return (typeof EDU!=='undefined'&&EDU.user)?EDU.user:null;}
function hbEl(){return document.getElementById('hpForm');}
function hbDate(s,full){
  if(!s)return '';var d=new Date(String(s).replace(' ','T')+'Z');if(isNaN(d))return s;
  var p=function(n){return (n<10?'0':'')+n;},day=d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate()),hm=p(d.getHours())+':'+p(d.getMinutes());
  if(full)return day+' '+hm;
  var t=new Date();return (t.getFullYear()===d.getFullYear()&&t.getMonth()===d.getMonth()&&t.getDate()===d.getDate())?hm:day;
}
function hbEq(v){for(var i=0;i<HP_EQ.length;i++)if(HP_EQ[i][0]===v)return HP_EQ[i][1];return '';}
function hbBadge(st){return '<span class="hb-st '+(st==='done'?'ok':'wait')+'">'+hpEsc(hpx(st==='done'?'sDone':'sOpen'))+'</span>';}
var HB_LOCK='<svg class="hb-lock" width="13" height="13" viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="7" width="10" height="7" rx="1.5" fill="currentColor"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
function hbErrText(e){return hpx('e_'+(e&&e.code))||hpx('e_net');}

function hbRoute(){
  var h=location.hash,m=h.match(/^#board\/(\d+)(\/edit)?$/);
  if(m){HB.id=+m[1];HB.view=m[2]?'edit':'post';}
  else if(h==='#board/new')HB.view='new';
  else HB.view='list';
}
function hbGo(h){if(HB.dirty&&!confirm(hpx('bLeaveQ')))return;HB.dirty=false;if(location.hash===h){hbRoute();hbRender();}else location.hash=h;}
window.addEventListener('hashchange',function(){
  if(!/^#board/.test(location.hash))return;
  if(HB.dirty&&!confirm(hpx('bLeaveQ'))){history.replaceState(null,'',HB.view==='new'?'#board/new':'#board/'+HB.id+'/edit');return;}
  HB.dirty=false;hbRoute();hbRender();
  var s=document.getElementById('ask');if(s)s.scrollIntoView({block:'start'});
});
window.addEventListener('beforeunload',function(e){if(HB.dirty){e.preventDefault();e.returnValue='';}});
function hbLogin(){
  try{sessionStorage.setItem('hb_hash',location.hash||'#board');}catch(e){}
  if(typeof EDU_NEXT!=='undefined')EDU_NEXT='help.html';
  eduOpenLogin(null,hpx('bNeedLogin'),'info');
}

/* 문의 칸 그리기: 로그인 → 게시판, 로그인 안 함 → 문의 양식 */
function hbRender(){
  var box=hbEl();if(!box)return;
  var u=hbUser(),t=document.getElementById('hpAskT'),p=document.getElementById('hpAskP'),mn=document.querySelector('.hp-main');
  if(mn)mn.classList.toggle('hb-on',!!u);
  if(!u){
    if(t)t.textContent=hpx('askT');if(p)p.textContent=hpx('askP');
    var need=/^#board/.test(location.hash)&&!HP.sent;
    box.innerHTML=(need?'<div class="hb-need"><span>'+hpEsc(hpx('bNeedLogin'))+'</span><button class="e-btn sm pri" onclick="hbLogin()">'+hpEsc(hpx('bLogin'))+'</button></div>':'')
      +hpFormHtml()+(HP.sent?'':'<p class="hb-glogin">'+hpEsc(hpx('gLogin'))+' <button class="e-link" onclick="hbLogin()">'+hpEsc(hpx('bLogin'))+'</button></p>');
    return;
  }
  if(t)t.textContent=hpx('bT');if(p)p.textContent=hpx('bP');
  if(HB.view==='list')return hbList();
  if(HB.view==='new')return hbForm(null);
  return hbOpen(HB.id,HB.view==='edit');
}

function hbList(){
  var box=hbEl();
  var qs='?page='+HB.page+(HB.q?'&q='+encodeURIComponent(HB.q):'')+(HB.cat?'&cat='+HB.cat:'')+(HB.mine?'&mine=1':'');
  if(!HB.list)box.innerHTML=hbListHtml(null);
  eduApi('/api/board'+qs).then(function(d){HB.list=d;HB.err='';box.innerHTML=hbListHtml(d);},
    function(e){HB.err=(e&&e.code&&hpx('e_'+e.code))||hpx('e_load');box.innerHTML=hbListHtml(HB.list);});
}
function hbListHtml(d){
  var cats='<option value="">'+hpEsc(hpx('bAllCat'))+'</option>'+['signup','schedule','exam','material','etc'].map(function(c){return '<option value="'+c+'"'+(HB.cat===c?' selected':'')+'>'+hpEsc(hpx('c_'+c))+'</option>';}).join('');
  var bar='<div class="hb-bar"><form class="hb-q" onsubmit="event.preventDefault();HB.q=this.q.value.trim();HB.page=1;hbList();">'
      +'<input class="e-in" name="q" type="search" placeholder="'+hpEsc(hpx('bSearch'))+'" value="'+hpEsc(HB.q)+'" maxlength="50"></form>'
      +'<select class="e-in hb-cat" aria-label="'+hpEsc(hpx('cat'))+'" onchange="HB.cat=this.value;HB.page=1;hbList();">'+cats+'</select>'
      +'<label class="hb-mine"><input type="checkbox"'+(HB.mine?' checked':'')+' onchange="HB.mine=this.checked?1:0;HB.page=1;hbList();"> '+hpEsc(hpx('bMine'))+'</label>'
      +'<button class="e-btn pri" onclick="hbGo(\'#board/new\')">'+hpEsc(hpx('bWrite'))+'</button></div>';
  if(HB.err)bar+='<div class="e-msg err">'+hpEsc(HB.err)+'</div>';
  if(!d)return bar+'<div class="hb-load"><img src="Images/spinner.svg" width="36" height="36" alt=""></div>';
  if(!d.items.length)return bar+'<div class="hb-empty">'+hpEsc(hpx(HB.q||HB.cat||HB.mine?'bNoHit':'bEmpty'))+'</div>';
  var rows=d.items.map(function(i){
    var title=i.locked?'<span class="hb-locked">'+HB_LOCK+hpEsc(hpx('bLocked'))+'</span>'
      :(i.secret?HB_LOCK:'')+'<span class="hb-tt">'+hpEsc(i.title)+'</span>'+(i.new_answer?' <span class="hb-tag new">'+hpEsc(hpx('bNewAns'))+'</span>':'')+(i.guest?' <span class="hb-tag">'+hpEsc(hpx('bGuest'))+'</span>':'');
    var open=i.locked?'':' onclick="hbGo(\'#board/'+i.id+'\')" onkeydown="if(event.key===\'Enter\')hbGo(\'#board/'+i.id+'\')" tabindex="0" role="link"';
    return '<li class="hb-row'+(i.locked?' locked':'')+(i.mine?' mine':'')+'"'+open+'>'
      +'<span class="hb-no">'+i.id+'</span>'
      +'<span class="hb-main"><span class="hb-cat-l">'+hpEsc(hpx('c_'+i.category))+(i.equip?', '+hpEsc(hbEq(i.equip)):'')+'</span><span class="hb-title">'+title+'</span></span>'
      +'<span class="hb-au">'+hpEsc(i.author)+'</span><span class="hb-dt">'+hpEsc(hbDate(i.created_at))+'</span>'+hbBadge(i.status)+'</li>';
  }).join('');
  var pages=Math.max(1,Math.ceil(d.total/d.size)),pg='';
  if(pages>1){
    pg='<nav class="hb-pg"><button class="e-btn sm" '+(d.page<=1?'disabled':'onclick="HB.page--;hbList()"')+'>'+hpEsc(hpx('bPrev'))+'</button>';
    var a=Math.max(1,d.page-2),b=Math.min(pages,a+4);
    for(var n=a;n<=b;n++)pg+='<button class="e-btn sm'+(n===d.page?' cur':'')+'" '+(n===d.page?'aria-current="page"':'onclick="HB.page='+n+';hbList()"')+'>'+n+'</button>';
    pg+='<button class="e-btn sm" '+(d.page>=pages?'disabled':'onclick="HB.page++;hbList()"')+'>'+hpEsc(hpx('bNext'))+'</button></nav>';
  }
  return bar+'<div class="hb-head" aria-hidden="true"><span>'+hpEsc(hpx('bNo'))+'</span><span>'+hpEsc(hpx('bTitle'))+'</span><span>'+hpEsc(hpx('bAuthor'))+'</span><span>'+hpEsc(hpx('bDate'))+'</span><span>'+hpEsc(hpx('bStatus'))+'</span></div>'
    +'<ul class="hb-list">'+rows+'</ul>'+pg;
}

function hbOpen(id,edit){
  var box=hbEl();
  box.innerHTML='<div class="hb-load"><img src="Images/spinner.svg" width="36" height="36" alt=""></div>';
  eduApi('/api/board/'+id).then(function(p){HB.post=p;if(p.new_answer)EDU.refreshAnswers();if(edit&&p.can_edit)hbForm(p);else box.innerHTML=hbPostHtml(p);},
    function(e){box.innerHTML='<div class="e-msg err">'+hpEsc(hbErrText(e))+'</div><button class="e-btn" onclick="hbGo(\'#board\')">'+hpEsc(hpx('bList'))+'</button>';});
}
function hbPostHtml(p){
  var u=hbUser(),admin=!!(u&&u.admin);
  var meta='<div class="hb-meta">'+hbBadge(p.status)+'<span>'+hpEsc(hpx('c_'+p.category))+(p.equip?', '+hpEsc(hbEq(p.equip)):'')+'</span>'
    +'<span>'+hpEsc(p.author)+(admin&&p.org?' ('+hpEsc(p.org)+')':'')+'</span><time>'+hpEsc(hbDate(p.created_at,true))+'</time>'
    +(p.updated_at?'<span class="hb-ed">'+hpEsc(hpx('bEdited'))+'</span>':'')+(p.secret?'<span class="hb-sec">'+HB_LOCK+hpEsc(hpx('bSecretTag'))+'</span>':'')+'</div>';
  var acts='<div class="hb-acts"><button class="e-btn" onclick="hbGo(\'#board\')">'+hpEsc(hpx('bList'))+'</button><span class="sp"></span>'
    +(p.can_edit?'<button class="e-btn" onclick="hbGo(\'#board/'+p.id+'/edit\')">'+hpEsc(hpx('bEdit'))+'</button>':'')
    +(p.can_delete?'<button class="e-btn hb-danger" onclick="hbDel('+p.id+')">'+hpEsc(hpx('bDel'))+'</button>':'')+'</div>';
  var ans=p.answer?'<section class="hb-ans"><h4>'+hpEsc(hpx('bAnswer'))+'<time>'+hpEsc(hbDate(p.answered_at,true))+'</time></h4><div class="hb-body">'+hpEsc(p.answer)+'</div></section>'
    :'<div class="hb-wait">'+hpEsc(hpx('bWaiting'))+'</div>';
  var note=(p.mine&&p.answer)?'<p class="hb-note">'+hpEsc(hpx('bLockedEdit'))+'</p>':'';
  var adm='';
  if(admin){
    adm='<section class="hb-adm"><div class="hb-adm-info"><b>'+hpEsc(hpx('bAdminInfo'))+'</b> '+hpEsc(hpx('bReplyMail'))+': '+hpEsc(p.email||'-')+(p.lang?', '+hpEsc(p.lang):'')+'</div>'
      +'<label for="hb_ans">'+hpEsc(hpx('bAnsWrite'))+'</label><div id="hbAnsMsg"></div>'
      +'<textarea class="e-in hp-ta" id="hb_ans" maxlength="5000" placeholder="'+hpEsc(hpx('bAnsPh'))+'">'+hpEsc(p.answer||'')+'</textarea>'
      +'<div class="hb-acts"><span class="sp"></span><button class="e-btn pri" id="hbAnsGo" onclick="hbAnswer('+p.id+',this)">'+hpEsc(hpx(p.answer?'bAnsUpd':'bAnsSave'))+'</button></div></section>';
  }
  return '<article class="hb-post"><h3 class="hb-h">'+hpEsc(p.title)+'</h3>'+meta+'<div class="hb-body">'+hpEsc(p.message)+'</div></article>'+ans+note+adm+acts;
}
function hbDel(id){
  if(!confirm(hpx('bDelQ')))return;
  eduApi('/api/board/'+id+'/delete',{}).then(function(){HB.list=null;hbGo('#board');},function(e){alert(hbErrText(e));});
}
function hbAnswer(id,btn){
  var a=document.getElementById('hb_ans'),m=document.getElementById('hbAnsMsg');
  if(!a.value.trim()){a.focus();return;}
  btn.disabled=true;
  eduApi('/api/admin/board/'+id+'/answer',{answer:a.value}).then(function(){hbOpen(id,false);},function(e){btn.disabled=false;m.innerHTML='<div class="e-msg err">'+hpEsc(hbErrText(e))+'</div>';});
}

function hbForm(p){
  var box=hbEl(),edit=!!p;
  var cats=['signup','schedule','exam','material','etc'].map(function(c){return '<option value="'+c+'"'+(p&&p.category===c?' selected':'')+'>'+hpEsc(hpx('c_'+c))+'</option>';}).join('');
  var eqs='<option value="">'+hpEsc(hpx('equipNone'))+'</option>'+HP_EQ.map(function(e){return '<option value="'+e[0]+'"'+(p&&p.equip===e[0]?' selected':'')+'>'+e[1]+'</option>';}).join('');
  box.innerHTML='<div class="hb-form" oninput="HB.dirty=true" onchange="HB.dirty=true"><div id="hbMsg"></div>'
    +'<div class="hp-row2"><div class="e-field"><label for="hb_cat">'+hpEsc(hpx('cat'))+'</label><select class="e-in" id="hb_cat">'+cats+'</select></div>'
    +'<div class="e-field"><label for="hb_eq">'+hpEsc(hpx('equip'))+'</label><select class="e-in" id="hb_eq">'+eqs+'</select></div></div>'
    +'<div class="e-field"><label for="hb_title">'+hpEsc(hpx('bTitle'))+' *</label><input class="e-in" id="hb_title" maxlength="100" placeholder="'+hpEsc(hpx('bTitlePh'))+'" value="'+hpEsc(p?p.title:'')+'"></div>'
    +'<div class="e-field"><label for="hb_msg">'+hpEsc(hpx('msg'))+' *</label><textarea class="e-in hp-ta hb-ta" id="hb_msg" maxlength="3000" placeholder="'+hpEsc(hpx('msgPh'))+'">'+hpEsc(p?p.message:'')+'</textarea></div>'
    +'<label class="hb-secret"><input type="checkbox" id="hb_secret"'+(p&&p.secret?' checked':'')+'> '+HB_LOCK+'<b>'+hpEsc(hpx('bSecret'))+'</b><span>'+hpEsc(hpx('bSecretHint'))+'</span></label>'
    +'<div class="hb-acts"><span class="sp"></span><button class="e-btn" onclick="hbGo(\''+(edit?'#board/'+p.id:'#board')+'\')">'+hpEsc(hpx('bCancel'))+'</button>'
    +'<button class="e-btn pri" id="hbSave" onclick="hbSave('+(edit?p.id:0)+',this)">'+hpEsc(hpx(edit?'bEditSave':'bSave'))+'</button></div></div>';
  var f=document.getElementById(edit?'hb_msg':'hb_title');if(f)f.focus();
}
function hbSave(id,btn){
  var b={category:hpV('hb_cat'),equip:hpV('hb_eq'),title:hpV('hb_title').trim(),message:hpV('hb_msg').trim(),secret:!!document.getElementById('hb_secret').checked,lang:(typeof getLang==='function')?getLang():'ko'};
  var m=document.getElementById('hbMsg');function show(t){m.innerHTML='<div class="e-msg err">'+hpEsc(t)+'</div>';}
  if(b.title.length<2)return show(hpx('e_title_length'));
  if(b.message.length<5)return show(hpx('e_message_length'));
  btn.disabled=true;
  eduApi(id?'/api/board/'+id+'/edit':'/api/board',b).then(function(r){HB.dirty=false;HB.list=null;hbGo('#board/'+(id||r.id));},
    function(e){btn.disabled=false;show(hbErrText(e));});
}

/* 로그인 하러 갔다가 돌아오면 보던 글로 */
(function(){try{var h=sessionStorage.getItem('hb_hash');if(h){sessionStorage.removeItem('hb_hash');if(!location.hash)history.replaceState(null,'',location.pathname+h);}}catch(e){}})();
hbRoute();
