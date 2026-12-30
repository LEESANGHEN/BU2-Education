/* BU2 교육센터 — 로그인 · 회원가입 · 머리글 오른쪽 (모든 학습자 화면 공용)
   세션은 이 사이트 서버(/api)의 HttpOnly 쿠키다.
   - 외부 교육생: 이 서버에 가입(이름·이메일·소속) → 관리자 승인 후 이메일·비밀번호로 로그인
   - 인텍플러스 직원: 회사 Microsoft 계정으로만 로그인한다(서버가 Entra ID 토큰을 확인해 바로 들어온다). 직원 가입·비밀번호는 없다. */
var EDU_I18N={
ko:{e_need_email:'이메일 주소 전체를 입력해 주세요. 직원은 회사 메일(@intekplus.com)을 입력하면 Microsoft 로그인으로 넘어갑니다.',msForgot:'직원은 회사 Microsoft 계정으로 로그인합니다. 비밀번호는 회사 Microsoft 계정 비밀번호를 바꾸는 방법을 따라 주세요.',e_ms_off:'지금은 직원 로그인을 쓸 수 없습니다. 잠시 뒤 다시 시도해 주세요.',
  
  login:'로그인',logout:'로그아웃',signup:'회원가입',approvals:'교육 관리',roleAdmin:'관리자',roleStaff:'직원',roleExt:'교육생',
  loginTitle:'BU2 교육센터에 로그인',loginSub:'로그인하면 사전학습, 필기평가, 교육 자료를 볼 수 있습니다.',
  email:'이메일',pw:'비밀번호',pw2:'비밀번호 확인',name:'이름',org:'소속 (회사명)',stay:'이 기기에서 로그인 유지',
  doLogin:'로그인',noAcct:'계정이 없나요?',haveAcct:'이미 계정이 있나요?',toSignup:'회원가입',toLogin:'로그인',
  signupTitle:'회원가입',signupSub:'이메일을 먼저 입력하세요. 인텍플러스 직원은 가입하지 않고 회사 Microsoft 계정으로 로그인합니다.',
  pwHint:'영문, 숫자, 특수문자를 섞어 8자 이상',doSignup:'가입 신청',
  signupDone:'가입 신청을 받았습니다. 담당자가 승인하면 이 이메일과 비밀번호로 로그인할 수 있습니다.',
  
  e_name_required:'이름을 입력해 주세요.',e_email_invalid:'이메일 주소를 확인해 주세요.',e_org_required:'소속을 입력해 주세요.',
  e_pw_rule:'비밀번호는 영문, 숫자, 특수문자를 섞어 8자 이상이어야 합니다.',e_pw_mismatch:'비밀번호가 서로 다릅니다.',
  e_email_taken:'이미 가입한 이메일입니다. 로그인해 주세요.',
  e_bad_credentials:'이메일 또는 비밀번호가 맞지 않습니다.',e_locked:'로그인을 여러 번 실패해 15분 동안 잠겼습니다. 잠시 뒤 다시 시도해 주세요.',
  e_too_many:'잠시 뒤 다시 시도해 주세요.',e_pending:'가입 승인을 기다리고 있습니다. 승인되면 로그인할 수 있습니다.',
  e_rejected:'가입이 승인되지 않았습니다. 교육 담당자에게 문의해 주세요.',e_disabled:'사용이 중지된 계정입니다. 교육 담당자에게 문의해 주세요.',
  e_expired:'교육 기간이 끝나 자료를 볼 수 없습니다. 기간 연장은 교육 담당자에게 문의해 주세요.',e_not_started:'교육 기간이 아직 시작되지 않았습니다.',
  e_net:'연결에 실패했습니다. 잠시 뒤 다시 시도해 주세요.',
  needLogin:'로그인이 필요한 화면입니다.',chpwTitle:'새 비밀번호 정하기',chpwSub:'관리자가 발급한 임시 비밀번호로 로그인했습니다. 계속하려면 새 비밀번호를 정해 주세요.',
  curPw:'현재(임시) 비밀번호',newPw:'새 비밀번호',save:'저장',close:'닫기',forgot:'교육생은 교육 담당자에게 비밀번호 초기화를 요청해 주세요.',
  idOrEmail:'이메일',idHint:'직원은 회사 메일(Microsoft 로그인), 교육생은 가입한 이메일',show:'보기',hide:'숨기기',forgotQ:'비밀번호를 잊었나요?',forgotNeedId:'이메일을 먼저 입력해 주세요.',modeExt:'교육생 가입 신청입니다. 교육 담당자가 확인한 뒤 승인합니다.',
  msContinue:'Microsoft로 계속',msBtn:'인텍플러스 직원: Microsoft 계정으로 로그인',or:'또는',msHint:'회사 Microsoft 계정으로 로그인합니다. 비밀번호는 Microsoft 화면에서 입력합니다.',modeStaffMs:'직원은 가입하지 않아도 됩니다. 회사 Microsoft 계정으로 바로 로그인하세요.',e_ms_cancelled:'Microsoft 로그인을 취소했습니다.',e_ms_expired:'로그인 시간이 지났습니다. 다시 시도해 주세요.',e_ms_failed:'Microsoft 로그인에 실패했습니다. 잠시 뒤 다시 시도해 주세요.',e_email_conflict:'이 회사 메일로 교육생 가입 신청이 되어 있습니다. 교육 담당자에게 문의해 주세요.'},
en:{e_need_email:'Enter your full email address. Staff: enter your company email (@intekplus.com) to continue with Microsoft.',msForgot:'Employees sign in with their company Microsoft account. Reset that password the way you normally reset your company Microsoft password.',e_ms_off:'Staff sign-in is not available right now. Please try again later.',
  
  login:'Log in',logout:'Log out',signup:'Sign up',approvals:'Training admin',roleAdmin:'Admin',roleStaff:'Staff',roleExt:'Trainee',
  loginTitle:'Log in to BU2 Training Center',loginSub:'Log in to use pre-learning, the written exam, and training materials.',
  email:'Email',pw:'Password',pw2:'Confirm password',name:'Name',org:'Organization (company)',stay:'Stay signed in on this device',
  doLogin:'Log in',noAcct:'No account yet?',haveAcct:'Already have an account?',toSignup:'Sign up',toLogin:'Log in',
  signupTitle:'Sign up',signupSub:'Enter your email first. INTEKPLUS employees do not sign up; they sign in with their company Microsoft account.',
  pwHint:'At least 8 characters with letters, numbers, and a symbol',doSignup:'Request access',
  signupDone:'Your request was received. After approval you can log in with this email and password.',
  
  e_name_required:'Please enter your name.',e_email_invalid:'Please check the email address.',e_org_required:'Please enter your organization.',
  e_pw_rule:'Use at least 8 characters with letters, numbers, and a symbol.',e_pw_mismatch:'Passwords do not match.',
  e_email_taken:'This email is already registered. Please log in.',
  e_bad_credentials:'Email or password is incorrect.',e_locked:'Too many failed attempts. Locked for 15 minutes.',
  e_too_many:'Please try again later.',e_pending:'Your sign-up is waiting for approval.',
  e_rejected:'Your sign-up was not approved. Please contact the training coordinator.',e_disabled:'This account is disabled. Please contact the training coordinator.',
  e_expired:'Your training period has ended. Contact the training coordinator to extend it.',e_not_started:'Your training period has not started yet.',
  e_net:'Connection failed. Please try again.',
  needLogin:'Please log in to continue.',chpwTitle:'Set a new password',chpwSub:'You logged in with a temporary password. Please set a new one to continue.',
  curPw:'Current (temporary) password',newPw:'New password',save:'Save',close:'Close',forgot:'Trainees: ask the training coordinator to reset your password.',
  idOrEmail:'Email',idHint:'Staff: company email (Microsoft sign-in). Trainees: the email you signed up with',show:'Show',hide:'Hide',forgotQ:'Forgot your password?',forgotNeedId:'Enter your email first.',modeExt:'Trainee access request. A training coordinator reviews and approves it.',
  msContinue:'Continue with Microsoft',msBtn:'INTEKPLUS staff: Sign in with Microsoft',or:'or',msHint:'You will sign in with your company Microsoft account and enter the password on the Microsoft page.',modeStaffMs:'Staff do not need to sign up. Sign in directly with your company Microsoft account.',e_ms_cancelled:'Microsoft sign-in was cancelled.',e_ms_expired:'The sign-in timed out. Please try again.',e_ms_failed:'Microsoft sign-in failed. Please try again later.',e_email_conflict:'A trainee request already uses this company email. Please contact the training coordinator.'},
'zh-CN':{e_need_email:'请输入完整的邮箱地址。员工输入公司邮箱（@intekplus.com）即可转到 Microsoft 登录。',msForgot:'员工使用公司 Microsoft 账号登录，密码请按公司 Microsoft 账号的方式重置。',e_ms_off:'员工登录暂时无法使用，请稍后再试。',login:'登录',logout:'退出登录',signup:'注册',approvals:'培训管理',roleAdmin:'管理员',roleStaff:'员工',roleExt:'学员',
  loginTitle:'登录 BU2 培训中心',loginSub:'登录后可使用预学习、笔试评估和培训资料。',
  email:'邮箱',pw:'密码',pw2:'确认密码',name:'姓名',org:'所属公司',stay:'在此设备上保持登录',
  doLogin:'登录',noAcct:'还没有账号？',haveAcct:'已有账号？',toSignup:'注册',toLogin:'登录',
  signupTitle:'注册',signupSub:'请先输入邮箱。INTEKPLUS 员工无需注册，直接使用公司 Microsoft 账号登录。',
  pwHint:'至少8位，包含字母、数字和特殊字符',doSignup:'提交注册',
  signupDone:'已收到注册申请。批准后即可使用此邮箱和密码登录。',
  
  e_name_required:'请输入姓名。',e_email_invalid:'请检查邮箱地址。',e_org_required:'请输入所属公司。',
  e_pw_rule:'密码至少8位，需包含字母、数字和特殊字符。',e_pw_mismatch:'两次输入的密码不一致。',
  e_email_taken:'该邮箱已注册，请登录。',
  e_bad_credentials:'邮箱或密码不正确。',e_locked:'登录失败次数过多，已锁定15分钟。',
  e_too_many:'请稍后再试。',e_pending:'注册正在等待审批。',
  e_rejected:'注册未获批准，请联系培训负责人。',e_disabled:'该账号已停用，请联系培训负责人。',
  e_expired:'培训期间已结束。如需延长请联系培训负责人。',e_not_started:'培训期间尚未开始。',
  e_net:'连接失败，请稍后再试。',
  needLogin:'请先登录。',chpwTitle:'设置新密码',chpwSub:'您使用了临时密码登录，请设置新密码。',
  curPw:'当前（临时）密码',newPw:'新密码',save:'保存',close:'关闭',forgot:'学员请联系培训负责人重置密码。',
  idOrEmail:'邮箱',idHint:'员工：公司邮箱（Microsoft 登录）；学员：注册时的邮箱',show:'显示',hide:'隐藏',forgotQ:'忘记密码？',forgotNeedId:'请先输入邮箱。',modeExt:'学员注册申请，培训负责人审核后批准。',
  msContinue:'使用 Microsoft 继续',msBtn:'INTEKPLUS 员工：使用 Microsoft 账号登录',or:'或',msHint:'将使用公司 Microsoft 账号登录，密码在 Microsoft 页面输入。',modeStaffMs:'员工无需注册，请直接使用公司 Microsoft 账号登录。',e_ms_cancelled:'已取消 Microsoft 登录。',e_ms_expired:'登录已超时，请重试。',e_ms_failed:'Microsoft 登录失败，请稍后重试。',e_email_conflict:'此公司邮箱已用于学员注册申请，请联系培训负责人。'},
'zh-TW':{e_need_email:'請輸入完整的電子郵件地址。員工輸入公司信箱（@intekplus.com）即可轉到 Microsoft 登入。',msForgot:'員工使用公司 Microsoft 帳號登入，密碼請依公司 Microsoft 帳號的方式重設。',e_ms_off:'員工登入暫時無法使用，請稍後再試。',login:'登入',logout:'登出',signup:'註冊',approvals:'教育管理',roleAdmin:'管理員',roleStaff:'員工',roleExt:'學員',
  loginTitle:'登入 BU2 培訓中心',loginSub:'登入後可使用事前學習、筆試評估與教育資料。',
  email:'電子郵件',pw:'密碼',pw2:'確認密碼',name:'姓名',org:'所屬公司',stay:'在此裝置保持登入',
  doLogin:'登入',noAcct:'還沒有帳號？',haveAcct:'已有帳號？',toSignup:'註冊',toLogin:'登入',
  signupTitle:'註冊',signupSub:'請先輸入電子郵件。INTEKPLUS 員工不需註冊，直接使用公司 Microsoft 帳號登入。',
  pwHint:'至少8碼，包含英文、數字與特殊字元',doSignup:'送出註冊',
  signupDone:'已收到註冊申請。核准後即可使用此電子郵件與密碼登入。',
  
  e_name_required:'請輸入姓名。',e_email_invalid:'請確認電子郵件地址。',e_org_required:'請輸入所屬公司。',
  e_pw_rule:'密碼至少8碼，需包含英文、數字與特殊字元。',e_pw_mismatch:'兩次輸入的密碼不一致。',
  e_email_taken:'此電子郵件已註冊，請登入。',
  e_bad_credentials:'電子郵件或密碼不正確。',e_locked:'登入失敗次數過多，已鎖定15分鐘。',
  e_too_many:'請稍後再試。',e_pending:'註冊正在等待審核。',
  e_rejected:'註冊未獲核准，請聯絡教育負責人。',e_disabled:'此帳號已停用，請聯絡教育負責人。',
  e_expired:'教育期間已結束。如需延長請聯絡教育負責人。',e_not_started:'教育期間尚未開始。',
  e_net:'連線失敗，請稍後再試。',
  needLogin:'請先登入。',chpwTitle:'設定新密碼',chpwSub:'您使用臨時密碼登入，請設定新密碼。',
  curPw:'目前（臨時）密碼',newPw:'新密碼',save:'儲存',close:'關閉',forgot:'學員請聯絡教育負責人重設密碼。',
  idOrEmail:'電子郵件',idHint:'員工：公司信箱（Microsoft 登入）；學員：註冊時的電子郵件',show:'顯示',hide:'隱藏',forgotQ:'忘記密碼？',forgotNeedId:'請先輸入電子郵件。',modeExt:'學員註冊申請，教育負責人審核後核准。',
  msContinue:'使用 Microsoft 繼續',msBtn:'INTEKPLUS 員工：使用 Microsoft 帳號登入',or:'或',msHint:'將使用公司 Microsoft 帳號登入，密碼在 Microsoft 頁面輸入。',modeStaffMs:'員工不需註冊，請直接使用公司 Microsoft 帳號登入。',e_ms_cancelled:'已取消 Microsoft 登入。',e_ms_expired:'登入已逾時，請重試。',e_ms_failed:'Microsoft 登入失敗，請稍後重試。',e_email_conflict:'此公司信箱已用於學員註冊申請，請聯絡教育負責人。'},
ja:{e_need_email:'メールアドレスをすべて入力してください。社員は会社のメール（@intekplus.com）を入力すると Microsoft ログインに進みます。',msForgot:'社員は会社の Microsoft アカウントでログインします。パスワードは会社の Microsoft アカウントと同じ方法で再設定してください。',e_ms_off:'現在、社員ログインは利用できません。しばらくしてから再度お試しください。',login:'ログイン',logout:'ログアウト',signup:'会員登録',approvals:'教育管理',roleAdmin:'管理者',roleStaff:'社員',roleExt:'受講者',
  loginTitle:'BU2 教育センターにログイン',loginSub:'ログインすると事前学習、筆記試験、教育資料を利用できます。',
  email:'メールアドレス',pw:'パスワード',pw2:'パスワード（確認）',name:'氏名',org:'所属（会社名）',stay:'この端末でログインを保持',
  doLogin:'ログイン',noAcct:'アカウントをお持ちでない方',haveAcct:'アカウントをお持ちの方',toSignup:'会員登録',toLogin:'ログイン',
  signupTitle:'会員登録',signupSub:'まずメールアドレスを入力してください。INTEKPLUS の社員は登録不要で、会社の Microsoft アカウントでログインします。',
  pwHint:'英字・数字・記号を含む8文字以上',doSignup:'登録を申請',
  signupDone:'登録申請を受け付けました。承認後、このメールアドレスとパスワードでログインできます。',
  
  e_name_required:'氏名を入力してください。',e_email_invalid:'メールアドレスを確認してください。',e_org_required:'所属を入力してください。',
  e_pw_rule:'パスワードは英字・数字・記号を含む8文字以上にしてください。',e_pw_mismatch:'パスワードが一致しません。',
  e_email_taken:'登録済みのメールアドレスです。ログインしてください。',
  e_bad_credentials:'メールアドレスまたはパスワードが違います。',e_locked:'ログインに何度も失敗したため15分間ロックされました。',
  e_too_many:'しばらくしてから再度お試しください。',e_pending:'登録の承認待ちです。',
  e_rejected:'登録は承認されませんでした。教育担当者にお問い合わせください。',e_disabled:'このアカウントは停止されています。教育担当者にお問い合わせください。',
  e_expired:'教育期間が終了しました。延長は教育担当者にお問い合わせください。',e_not_started:'教育期間はまだ始まっていません。',
  e_net:'接続に失敗しました。しばらくしてから再度お試しください。',
  needLogin:'ログインが必要です。',chpwTitle:'新しいパスワードの設定',chpwSub:'仮パスワードでログインしました。続けるには新しいパスワードを設定してください。',
  curPw:'現在（仮）のパスワード',newPw:'新しいパスワード',save:'保存',close:'閉じる',forgot:'受講者は教育担当者にパスワードのリセットを依頼してください。',
  idOrEmail:'メールアドレス',idHint:'社員：会社のメール（Microsoft ログイン）、受講者：登録したメールアドレス',show:'表示',hide:'隠す',forgotQ:'パスワードをお忘れですか？',forgotNeedId:'先にメールアドレスを入力してください。',modeExt:'受講者の登録申請です。教育担当者が確認して承認します。',
  msContinue:'Microsoft で続行',msBtn:'INTEKPLUS 社員：Microsoft アカウントでログイン',or:'または',msHint:'会社の Microsoft アカウントでログインします。パスワードは Microsoft の画面で入力します。',modeStaffMs:'社員は会員登録不要です。会社の Microsoft アカウントでそのままログインしてください。',e_ms_cancelled:'Microsoft ログインをキャンセルしました。',e_ms_expired:'ログインの時間が切れました。もう一度お試しください。',e_ms_failed:'Microsoft ログインに失敗しました。しばらくしてからお試しください。',e_email_conflict:'この会社のメールで受講者の登録申請があります。教育担当者にお問い合わせください。'},
vi:{e_need_email:'Hãy nhập đầy đủ địa chỉ email. Nhân viên nhập email công ty (@intekplus.com) để tiếp tục với Microsoft.',msForgot:'Nhân viên đăng nhập bằng tài khoản Microsoft công ty. Hãy đặt lại mật khẩu theo cách thông thường của tài khoản Microsoft công ty.',e_ms_off:'Hiện không thể đăng nhập nhân viên. Vui lòng thử lại sau.',login:'Đăng nhập',logout:'Đăng xuất',signup:'Đăng ký',approvals:'Quản lý đào tạo',roleAdmin:'Quản trị',roleStaff:'Nhân viên',roleExt:'Học viên',
  loginTitle:'Đăng nhập Trung tâm đào tạo BU2',loginSub:'Đăng nhập để dùng học trước, thi viết và tài liệu đào tạo.',
  email:'Email',pw:'Mật khẩu',pw2:'Xác nhận mật khẩu',name:'Họ tên',org:'Đơn vị (tên công ty)',stay:'Duy trì đăng nhập trên thiết bị này',
  doLogin:'Đăng nhập',noAcct:'Chưa có tài khoản?',haveAcct:'Đã có tài khoản?',toSignup:'Đăng ký',toLogin:'Đăng nhập',
  signupTitle:'Đăng ký',signupSub:'Hãy nhập email trước. Nhân viên INTEKPLUS không cần đăng ký, chỉ cần đăng nhập bằng tài khoản Microsoft công ty.',
  pwHint:'Ít nhất 8 ký tự, gồm chữ, số và ký tự đặc biệt',doSignup:'Gửi đăng ký',
  signupDone:'Đã nhận yêu cầu đăng ký. Sau khi được duyệt, bạn có thể đăng nhập bằng email và mật khẩu này.',
  
  e_name_required:'Vui lòng nhập họ tên.',e_email_invalid:'Vui lòng kiểm tra địa chỉ email.',e_org_required:'Vui lòng nhập đơn vị.',
  e_pw_rule:'Mật khẩu cần ít nhất 8 ký tự, gồm chữ, số và ký tự đặc biệt.',e_pw_mismatch:'Mật khẩu không khớp.',
  e_email_taken:'Email này đã được đăng ký. Vui lòng đăng nhập.',
  e_bad_credentials:'Email hoặc mật khẩu không đúng.',e_locked:'Đăng nhập sai quá nhiều lần, tạm khóa 15 phút.',
  e_too_many:'Vui lòng thử lại sau.',e_pending:'Đăng ký của bạn đang chờ phê duyệt.',
  e_rejected:'Đăng ký không được phê duyệt. Vui lòng liên hệ người phụ trách đào tạo.',e_disabled:'Tài khoản đã bị tạm dừng. Vui lòng liên hệ người phụ trách đào tạo.',
  e_expired:'Thời gian đào tạo đã kết thúc. Liên hệ người phụ trách đào tạo để gia hạn.',e_not_started:'Thời gian đào tạo chưa bắt đầu.',
  e_net:'Kết nối thất bại. Vui lòng thử lại.',
  needLogin:'Vui lòng đăng nhập để tiếp tục.',chpwTitle:'Đặt mật khẩu mới',chpwSub:'Bạn đã đăng nhập bằng mật khẩu tạm. Vui lòng đặt mật khẩu mới để tiếp tục.',
  curPw:'Mật khẩu hiện tại (tạm)',newPw:'Mật khẩu mới',save:'Lưu',close:'Đóng',forgot:'Học viên: hãy nhờ người phụ trách đào tạo đặt lại mật khẩu.',
  idOrEmail:'Email',idHint:'Nhân viên: email công ty (đăng nhập Microsoft). Học viên: email đã đăng ký',show:'Hiện',hide:'Ẩn',forgotQ:'Quên mật khẩu?',forgotNeedId:'Hãy nhập email trước.',modeExt:'Yêu cầu đăng ký học viên. Người phụ trách đào tạo sẽ xem xét và phê duyệt.',
  msContinue:'Tiếp tục với Microsoft',msBtn:'Nhân viên INTEKPLUS: Đăng nhập bằng Microsoft',or:'hoặc',msHint:'Bạn sẽ đăng nhập bằng tài khoản Microsoft của công ty và nhập mật khẩu trên trang Microsoft.',modeStaffMs:'Nhân viên không cần đăng ký. Hãy đăng nhập trực tiếp bằng tài khoản Microsoft của công ty.',e_ms_cancelled:'Đã hủy đăng nhập Microsoft.',e_ms_expired:'Phiên đăng nhập đã hết hạn. Vui lòng thử lại.',e_ms_failed:'Đăng nhập Microsoft thất bại. Vui lòng thử lại sau.',e_email_conflict:'Email công ty này đã được dùng cho yêu cầu đăng ký học viên. Vui lòng liên hệ người phụ trách đào tạo.'}
};
function et(k){var l=(typeof getLang==='function')?getLang():'ko';var d=EDU_I18N[l]&&EDU_I18N[l][k];return d!==undefined?d:EDU_I18N.ko[k];}
function eesc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}

var EDU={user:null,ready:false,_waiters:[]};

function eduApi(path,body){
  var opt=body===undefined?{credentials:'same-origin'}:{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)};
  return fetch(path,opt).then(function(r){
    return r.json().catch(function(){return {};}).then(function(d){
      if(!r.ok){var e=new Error(d&&d.detail||('http_'+r.status));e.code=d&&d.detail||'net';e.status=r.status;throw e;}
      return d;
    });
  },function(){var e=new Error('net');e.code='net';throw e;});
}
function eduErr(code){var m=et('e_'+code);return m||et('e_net');}

/* 로그인 상태를 불러와 화면에 반영한다. 다른 스크립트는 EDU.onReady(fn) 로 기다린다. */
EDU.onReady=function(fn){if(EDU.ready)fn(EDU.user);else EDU._waiters.push(fn);};
EDU.ok=function(){return !!(EDU.user&&EDU.user.state==='ok');};
EDU.refresh=function(){
  return eduApi('/api/me').then(function(d){EDU.user=d.user;},function(){EDU.user=null;}).then(function(){
    EDU.ready=true;
    document.body.classList.toggle('e-in',EDU.ok());
    eduRenderRight();
    if(typeof shAnswerBadge==='function')shAnswerBadge();
    if(EDU.user&&EDU.user.must_change_pw)eduChangePw();
    var w=EDU._waiters;EDU._waiters=[];w.forEach(function(fn){try{fn(EDU.user);}catch(e){console.error(e);}});
    try{if(typeof window.onEduAuth==='function')window.onEduAuth(EDU.user);}catch(e){console.error(e);}
  });
};
/* 답변을 읽은 뒤 메뉴의 새 답변 수만 다시 센다(화면은 다시 그리지 않는다) */
EDU.refreshAnswers=function(){
  return eduApi('/api/me').then(function(d){if(!d.user||!EDU.user)return;EDU.user.new_answers=d.user.new_answers;EDU.user.new_answer_id=d.user.new_answer_id;shAnswerBadge();},function(){});
};
/* 로그인해야 쓰는 화면: 세션이 없으면 메인으로 보내 로그인 창을 띄운다(서버 nginx 도 같은 일을 한다) */
EDU.require=function(fn){
  EDU.onReady(function(u){
    if(EDU.ok())fn(u);
    else location.replace('index.html?login=1&next='+encodeURIComponent(location.pathname.replace(/^\//,'')+location.search+location.hash));
  });
};

/* ── 머리글 오른쪽 ── */
function eduRenderRight(){
  var el=document.getElementById('shRight');
  if(!el)return;
  var html='';
  if(window.EDU_LANG_IN_HEADER!==false&&typeof LANGS!=='undefined'){
    html+='<select class="sh-lang" onchange="setLang(this.value)" aria-label="Language">'
      +LANGS.map(function(l){return '<option value="'+l.id+'"'+(l.id===getLang()?' selected':'')+'>'+eesc(l.label)+'</option>';}).join('')+'</select>';
  }
  var u=EDU.user;
  if(u&&u.state==='ok'){
    var role=u.admin?et('roleAdmin'):(u.kind==='internal'?et('roleStaff'):et('roleExt'));
    html+='<span class="sh-who" title="'+eesc(u.email)+'"><span class="sh-avatar">'+eesc((u.name||u.email).slice(0,1).toUpperCase())+'</span><b>'+eesc(u.name)+'</b><span class="sh-role">'+eesc(role)+'</span></span>';
    if(u.admin)html+='<a class="e-btn sm" href="manage.html">'+eesc(et('approvals'))+'</a>';
    html+='<button class="e-btn sm ghost" onclick="eduLogout()">'+eesc(et('logout'))+'</button>';
  }else{
    html+='<button class="e-btn sm ghost" onclick="eduOpenLogin(\'ext\')">'+eesc(et('login'))+'</button>'
      +'<button class="e-btn sm pri" onclick="eduOpenSignup()">'+eesc(et('signup'))+'</button>';
  }
  el.innerHTML=html;
}
(function(){
  var prevRendered=window.onSiteHeaderRendered;
  window.onSiteHeaderRendered=function(){if(prevRendered)prevRendered();if(EDU.ready)eduRenderRight();};
})();

function eduLogout(){
  eduApi('/api/auth/logout',{}).catch(function(){}).then(function(){
    try{localStorage.removeItem('edu_data_cache');}catch(e){}
    location.href='index.html';
  });
}

/* ── 모달 ── */
function eduModal(inner,wide){
  eduCloseModal();
  var bg=document.createElement('div');
  bg.className='e-modal-bg';bg.id='eduModal';
  bg.innerHTML='<div class="e-modal'+(wide?' wide':'')+'" role="dialog" aria-modal="true">'+inner+'</div>';
  bg.addEventListener('mousedown',function(ev){if(ev.target===bg&&!bg.dataset.lock)eduCloseModal();});
  document.body.appendChild(bg);
  var f=bg.querySelector('input');if(f)setTimeout(function(){f.focus();},30);
  return bg;
}
function eduCloseModal(){var m=document.getElementById('eduModal');if(m)m.remove();}
document.addEventListener('keydown',function(ev){if(ev.key==='Escape'){var m=document.getElementById('eduModal');if(m&&!m.dataset.lock)eduCloseModal();}});
function eduHead(){return '<div class="e-modal-hd"><img src="Images/intekplus-logo.png" alt="INTEKPLUS"><button class="e-modal-x" onclick="eduCloseModal()" aria-label="'+eesc(et('close'))+'">✕</button></div>';}
function eduMsg(kind,text){return text?'<div class="e-msg '+kind+'">'+eesc(text)+'</div>':'';}
function eduV(id){var e=document.getElementById(id);return e?String(e.value||''):'';}
function eduBusy(btn,on){if(btn){btn.disabled=on;}}

var EDU_NEXT=null;
function eduAfterLogin(){
  eduCloseModal();
  EDU.refresh().then(function(){
    if(EDU_NEXT&&/^[a-z0-9_-]+\.html/i.test(EDU_NEXT)){var n=EDU_NEXT;EDU_NEXT=null;location.href=n;}
  });
}

/* 로그인은 칸 하나: 입력값을 보고 방식을 고른다(Google·Microsoft·Slack 의 아이디 먼저 방식).
   @intekplus.com → 직원(Microsoft 로그인), 그 밖의 이메일 → 외부 교육생, @ 없음 → 이메일 전체를 적어 달라고 안내 */
function eduIdKind(v){v=String(v||'').trim().toLowerCase();if(!v)return '';if(v.indexOf('@')<0)return 'noAt';return /@intekplus\.com$/.test(v)?'staffMail':'ext';}
function eduPwField(id,ac,enter){
  return '<div class="e-pw"><input class="e-in" id="'+id+'" type="password" autocomplete="'+ac+'"'+(enter?' onkeydown="if(event.key===\'Enter\')'+enter+'(this)"':'')+'>'
    +'<button type="button" class="e-pw-eye" onclick="eduTogglePw(\''+id+'\',this)">'+eesc(et('show'))+'</button></div>';
}
function eduTogglePw(id,b){var i=document.getElementById(id);if(!i)return;var on=i.type==='password';i.type=on?'text':'password';b.textContent=et(on?'hide':'show');i.focus();}
function eduLastId(){try{return localStorage.getItem('edu_last_id')||sessionStorage.getItem('edu_last_id')||'';}catch(e){return '';}}
function eduStayOn(){try{return !!localStorage.getItem('edu_last_id');}catch(e){return false;}}
function eduSaveId(v,stay){try{sessionStorage.setItem('edu_last_id',v);if(stay)localStorage.setItem('edu_last_id',v);else localStorage.removeItem('edu_last_id');}catch(e){}}

/* 직원 Microsoft 로그인이 서버에서 켜져 있는지(켜져 있으면 회사 메일은 Microsoft 로 보낸다) */
var EDU_MS=false,EDU_MS_ORIGIN='';
var EDU_MS_READY=fetch('/api/auth/ms/enabled',{credentials:'same-origin'}).then(function(r){return r.ok?r.json():{};}).then(function(d){EDU_MS=!!d.enabled;EDU_MS_ORIGIN=/^https?:\/\/[^\/]+$/.test(d.origin||'')?d.origin:'';},function(){});
function eduMsGo(hint){
  var stay=!!(document.getElementById('el_stay')||{}).checked;
  /* Microsoft 가 돌려보내는 주소와 지금 주소가 다르면 그 주소에서 시작한다. 확인용 쿠키가 같은 곳에 있어야 한 번에 로그인된다 */
  var base=(EDU_MS_ORIGIN&&EDU_MS_ORIGIN!==location.origin)?EDU_MS_ORIGIN:'';
  location.href=base+'/api/auth/ms/start?next='+encodeURIComponent(EDU_NEXT||'')+'&stay='+(stay?1:0)+(hint?'&hint='+encodeURIComponent(hint):'');
}
/* 로그인 창: 회사 메일을 적으면 비밀번호 칸 대신 「Microsoft로 계속」 */
document.addEventListener('keydown',function(ev){
  if(ev.key==='Enter'&&ev.target&&ev.target.id==='el_id'&&eduIdKind(ev.target.value)!=='ext')eduDoLogin(document.getElementById('el_go'));
});
function eduLoginMode(){
  var ms=eduIdKind(eduV('el_id'))==='staffMail';
  var pw=document.getElementById('el_pwf'),fg=document.getElementById('el_forgot'),b=document.getElementById('el_go'),h=document.getElementById('el_mshint');
  if(pw)pw.hidden=ms; if(fg)fg.hidden=ms; if(h)h.hidden=!ms;
  if(b)b.textContent=et(ms?'msContinue':'doLogin');
}

function eduOpenLogin(_tab,msg,msgKind){
  var last=eduLastId();
  eduModal(eduHead()+'<div class="e-modal-bd"><h2>'+eesc(et('loginTitle'))+'</h2><p class="sub">'+eesc(et('loginSub'))+'</p>'
    +'<div id="eduMsgBox">'+eduMsg(msgKind||'err',msg)+'</div>'
    +'<div class="e-field"><label for="el_id">'+eesc(et('idOrEmail'))+'</label><input class="e-in" id="el_id" autocomplete="username" autocapitalize="off" spellcheck="false" value="'+eesc(last)+'" oninput="eduLoginMode()"><span class="hint">'+eesc(et('idHint'))+'</span></div>'
    +'<p class="e-msg info" id="el_mshint" hidden>'+eesc(et('msHint'))+'</p>'
    +'<div class="e-field" id="el_pwf"><label for="el_pw">'+eesc(et('pw'))+'</label>'+eduPwField('el_pw','current-password','eduDoLogin')+'</div>'
    +'<div class="e-row-between" style="margin:-4px 0 16px"><label class="e-check"><input type="checkbox" id="el_stay"'+(last&&eduStayOn()?' checked':'')+'> '+eesc(et('stay'))+'</label>'
    +'<button class="e-link" id="el_forgot" onclick="eduForgot()">'+eesc(et('forgotQ'))+'</button></div>'
    +'<button class="e-btn pri lg block" id="el_go" onclick="eduDoLogin(this)">'+eesc(et('doLogin'))+'</button>'
    +'<div id="el_msalt"></div>'
    +'<div class="e-modal-ft">'+eesc(et('noAcct'))+' <button class="e-link" onclick="eduOpenSignup()">'+eesc(et('toSignup'))+'</button></div></div>');
  if(last){var p=document.getElementById('el_pw');if(p)setTimeout(function(){p.focus();},40);}
  EDU_MS_READY.then(function(){
    var alt=document.getElementById('el_msalt');
    if(alt&&EDU_MS)alt.innerHTML='<div class="e-or"><span>'+eesc(et('or'))+'</span></div>'
      +'<button class="e-btn lg block e-ms" onclick="eduMsGo(\'\')"><svg width="16" height="16" viewBox="0 0 21 21" aria-hidden="true"><rect x="1" y="1" width="9" height="9" fill="#f25022"/><rect x="11" y="1" width="9" height="9" fill="#7fba00"/><rect x="1" y="11" width="9" height="9" fill="#00a4ef"/><rect x="11" y="11" width="9" height="9" fill="#ffb900"/></svg>'+eesc(et('msBtn'))+'</button>';
    eduLoginMode();
  });
}
function eduShowMsg(kind,text){var b=document.getElementById('eduMsgBox');if(b)b.innerHTML=eduMsg(kind,text);}

function eduDoLogin(btn){
  var id=eduV('el_id').trim(),pw=eduV('el_pw'),stay=!!(document.getElementById('el_stay')||{}).checked,kind=eduIdKind(id);
  if(kind==='staffMail'){
    if(!EDU_MS)return eduShowMsg('err',et('e_ms_off'));
    eduSaveId(id,stay);eduMsGo(id);return;
  }
  if(kind==='noAt'){eduShowMsg('err',et('e_need_email'));var f=document.getElementById('el_id');if(f)f.focus();return;}
  if(!id||!pw){eduShowMsg('err',et('e_bad_credentials'));return;}
  eduBusy(btn,true);
  eduApi('/api/auth/login',{email:id,password:pw,stay:stay})
    .then(function(){eduSaveId(id,stay);eduAfterLogin();},function(e){eduBusy(btn,false);eduShowMsg(e.code==='pending'?'info':'err',eduErr(e.code));});
}
/* 비밀번호 찾기: 직원은 Microsoft 계정 비밀번호라 여기서 바꾸지 않는다, 교육생은 담당자에게(임시 비밀번호 발급) */
function eduForgot(){
  var kind=eduIdKind(eduV('el_id'));
  if(!kind||kind==='noAt'){eduShowMsg('info',et('forgotNeedId'));var f=document.getElementById('el_id');if(f)f.focus();return;}
  eduShowMsg('info',et(kind==='staffMail'?'msForgot':'forgot'));
}
/* 예전 호출(직원 탭) 호환 */
function eduDoStaff(btn){return eduDoLogin(btn);}

/* 회원가입도 창 하나: 이메일을 먼저 받고, 회사 메일이면 「Microsoft로 계속」(직원은 가입이 없다), 아니면 교육생 가입 칸 */
function eduOpenSignup(msg,kind){
  eduModal(eduHead()+'<div class="e-modal-bd"><h2>'+eesc(et('signupTitle'))+'</h2><p class="sub" id="eg_sub">'+eesc(et('signupSub'))+'</p>'
    +'<div id="eduMsgBox">'+eduMsg(kind||'err',msg)+'</div>'
    +'<div class="e-field"><label for="eg_email">'+eesc(et('email'))+' *</label><input class="e-in" id="eg_email" type="email" autocomplete="email" autocapitalize="off" spellcheck="false" oninput="eduSuMode()"></div>'
    +'<div class="e-field" id="eg_namef"><label for="eg_name">'+eesc(et('name'))+' *</label><input class="e-in" id="eg_name" autocomplete="name" maxlength="60"></div>'
    +'<div class="e-field" data-mode="ext"><label for="eg_org">'+eesc(et('org'))+' *</label><input class="e-in" id="eg_org" autocomplete="organization" maxlength="100"></div>'
    +'<div class="e-field" data-pw><label for="eg_pw">'+eesc(et('pw'))+' *</label>'+eduPwField('eg_pw','new-password')+'<span class="hint">'+eesc(et('pwHint'))+'</span></div>'
    +'<div class="e-field" data-pw><label for="eg_pw2">'+eesc(et('pw2'))+' *</label>'+eduPwField('eg_pw2','new-password','eduDoSignup')+'</div>'
    +'<button class="e-btn pri lg block" id="eg_go" onclick="eduDoSignup(this)">'+eesc(et('doSignup'))+'</button>'
    +'<div class="e-modal-ft">'+eesc(et('haveAcct'))+' <button class="e-link" onclick="eduOpenLogin()">'+eesc(et('toLogin'))+'</button></div></div>');
}
function eduSuMode(){
  var ms=eduIdKind(eduV('eg_email'))==='staffMail',v=eduV('eg_email').indexOf('@')>0;
  document.querySelectorAll('#eduModal [data-mode],#eduModal [data-pw]').forEach(function(f){f.hidden=ms;});
  var n=document.getElementById('eg_namef');if(n)n.hidden=ms;
  var b=document.getElementById('eg_go');if(b)b.textContent=et(ms?'msContinue':'doSignup');
  var s=document.getElementById('eg_sub');if(s)s.textContent=v?et(ms?'modeStaffMs':'modeExt'):et('signupSub');
}
function eduOpenStaffSignup(msg,kind){eduOpenSignup(msg,kind);}

function eduDoSignup(btn){
  var email=eduV('eg_email').trim(),pw=eduV('eg_pw');
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(email))return eduShowMsg('err',et('e_email_invalid'));
  if(eduIdKind(email)==='staffMail'){
    if(!EDU_MS)return eduShowMsg('err',et('e_ms_off'));
    eduSaveId(email,false);return eduMsGo(email);
  }
  if(!eduV('eg_name').trim())return eduShowMsg('err',et('e_name_required'));
  var b={name:eduV('eg_name').trim(),email:email,org:eduV('eg_org').trim(),password:pw};
  if(!b.org)return eduShowMsg('err',et('e_org_required'));
  if(!/^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/.test(pw))return eduShowMsg('err',et('e_pw_rule'));
  if(pw!==eduV('eg_pw2'))return eduShowMsg('err',et('e_pw_mismatch'));
  eduBusy(btn,true);
  eduApi('/api/auth/signup',b).then(function(){
    eduSaveId(email,false);
    eduOpenLogin(null,et('signupDone'),'ok');
  },function(e){eduBusy(btn,false);eduShowMsg('err',eduErr(e.code));});
}

function eduChangePw(){
  var m=eduModal(eduHead().replace(/<button class="e-modal-x"[^>]*>.*?<\/button>/,'')+'<div class="e-modal-bd"><h2>'+eesc(et('chpwTitle'))+'</h2><p class="sub">'+eesc(et('chpwSub'))+'</p>'
    +'<div id="eduMsgBox"></div>'
    +'<div class="e-field"><label for="ec_cur">'+eesc(et('curPw'))+'</label><input class="e-in" id="ec_cur" type="password" autocomplete="current-password"></div>'
    +'<div class="e-field"><label for="ec_new">'+eesc(et('newPw'))+'</label><input class="e-in" id="ec_new" type="password" autocomplete="new-password"><span class="hint">'+eesc(et('pwHint'))+'</span></div>'
    +'<div class="e-field"><label for="ec_new2">'+eesc(et('pw2'))+'</label><input class="e-in" id="ec_new2" type="password" autocomplete="new-password"></div>'
    +'<button class="e-btn pri lg block" onclick="eduDoChangePw(this)">'+eesc(et('save'))+'</button>'
    +'<div class="e-modal-ft"><button class="e-link" onclick="eduLogout()">'+eesc(et('logout'))+'</button></div></div>');
  m.dataset.lock='1';
}
function eduDoChangePw(btn){
  var n=eduV('ec_new');
  if(!/^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/.test(n))return eduShowMsg('err',et('e_pw_rule'));
  if(n!==eduV('ec_new2'))return eduShowMsg('err',et('e_pw_mismatch'));
  eduBusy(btn,true);
  eduApi('/api/auth/password',{current:eduV('ec_cur'),new:n}).then(function(){var m=document.getElementById('eduMsgBox');if(m)delete document.getElementById('eduModal').dataset.lock;eduCloseModal();EDU.refresh();},
    function(e){eduBusy(btn,false);eduShowMsg('err',eduErr(e.code));});
}

/* 언어가 바뀌면 머리글 오른쪽도 다시 그린다 */
(function(){
  var prev=window.onSiteLang;
  window.onSiteLang=function(l){if(prev)prev(l);if(EDU.ready)eduRenderRight();};
})();

document.addEventListener('DOMContentLoaded',function(){
  var qs=new URLSearchParams(location.search);
  EDU_NEXT=(qs.get('next')||'').replace(/^\/+/,'')||null;  /* nginx 가 붙인 앞 / 는 떼고, 같은 사이트 화면만 허용(아래 정규식) */
  if(EDU_NEXT&&EDU_NEXT.indexOf('?')<0){
    /* nginx 는 원래 주소의 쿼리를 login·next 뒤에 그대로 붙여 보낸다 → 다시 next 에 묶는다 */
    var rest=new URLSearchParams();
    qs.forEach(function(v,k){if(k!=='login'&&k!=='next'&&k!=='logout')rest.append(k,v);});
    if(rest.toString())EDU_NEXT+='?'+rest.toString();
  }
  EDU.refresh().then(function(){
    var lg=qs.get('login');
    var mse=qs.get('ms_error');
    if(lg&&!EDU.ok()){
      var mm=mse?(et('e_ms_'+mse)||eduErr(mse)):null;
      eduOpenLogin(null,mm||(EDU_NEXT?et('needLogin'):null),mm?(mse==='cancelled'?'info':'err'):'info');
    }
    qs.delete('ms_error');
    if(qs.get('signup')&&!EDU.ok())eduOpenSignup();
    if(qs.get('login')||qs.get('logout')||qs.get('signup')){
      qs.delete('logout');qs.delete('signup');
      if(EDU.ok())history.replaceState(null,'',location.pathname+location.hash);
      else{qs.delete('logout');history.replaceState(null,'',location.pathname+(qs.toString()?'?'+qs.toString():'')+location.hash);}
    }
  });
});
