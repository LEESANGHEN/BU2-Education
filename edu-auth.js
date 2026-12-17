/* BU2 교육센터 — 로그인 · 회원가입 · 머리글 오른쪽 (모든 학습자 화면 공용)
   세션은 이 사이트 서버(/api)의 HttpOnly 쿠키다.
   - 외부 교육생: 이 서버에 가입(이름·이메일·소속) → 관리자 승인 후 이메일·비밀번호로 로그인
   - 인텍플러스 직원: 기존 회사 계정(아이디·비밀번호, Firebase)으로 로그인하면 서버가 토큰을 확인해 바로 들어온다
   Firebase SDK 는 메인(index.html)에만 있다. 다른 화면에서 직원 로그인을 누르면 메인으로 보낸다. */
var EDU_I18N={
ko:{
  staffSuSub:'회사 메일(@intekplus.com)로 인증 메일이 갑니다. 메일의 링크를 누른 뒤 로그인하세요.',staffIdHint:'아이디는 영문, 숫자, 밑줄 4~20자',staffIdTaken:'이미 쓰고 있는 아이디입니다.',phone:'전화번호',staffSuDone:'{email} 로 인증 메일을 보냈습니다. 메일의 링크를 누른 뒤 로그인하세요.',
  login:'로그인',logout:'로그아웃',signup:'회원가입',admin:'관리자 화면',approvals:'가입 승인',roleAdmin:'관리자',roleStaff:'직원',roleExt:'교육생',
  loginTitle:'BU2 교육센터에 로그인',loginSub:'로그인하면 사전학습, 필기평가, 교육 자료를 볼 수 있습니다.',tabExt:'외부 교육생',tabStaff:'인텍플러스 직원',
  email:'이메일',pw:'비밀번호',pw2:'비밀번호 확인',name:'이름',org:'소속 (회사명)',stay:'이 기기에서 로그인 유지',staffId:'아이디',
  doLogin:'로그인',noAcct:'계정이 없나요?',haveAcct:'이미 계정이 있나요?',toSignup:'회원가입',toLogin:'로그인',
  signupTitle:'교육생 회원가입',signupSub:'인텍플러스 교육 담당자가 확인한 뒤 승인합니다. 승인되면 정해진 교육 기간 동안 자료를 볼 수 있습니다.',
  pwHint:'영문, 숫자, 특수문자를 섞어 8자 이상',doSignup:'가입 신청',
  signupDone:'가입 신청을 받았습니다. 담당자가 승인하면 이 이메일과 비밀번호로 로그인할 수 있습니다.',
  staffHint:'그룹웨어가 아닌 교육센터 직원 계정(아이디)으로 로그인합니다.',staffSignup:'직원 계정 만들기',
  e_name_required:'이름을 입력해 주세요.',e_email_invalid:'이메일 주소를 확인해 주세요.',e_org_required:'소속을 입력해 주세요.',
  e_pw_rule:'비밀번호는 영문, 숫자, 특수문자를 섞어 8자 이상이어야 합니다.',e_pw_mismatch:'비밀번호가 서로 다릅니다.',
  e_use_staff_login:'인텍플러스 직원은 "인텍플러스 직원" 탭에서 로그인해 주세요.',e_email_taken:'이미 가입한 이메일입니다. 로그인해 주세요.',
  e_bad_credentials:'이메일 또는 비밀번호가 맞지 않습니다.',e_locked:'로그인을 여러 번 실패해 15분 동안 잠겼습니다. 잠시 뒤 다시 시도해 주세요.',
  e_too_many:'잠시 뒤 다시 시도해 주세요.',e_pending:'가입 승인을 기다리고 있습니다. 승인되면 로그인할 수 있습니다.',
  e_rejected:'가입이 승인되지 않았습니다. 교육 담당자에게 문의해 주세요.',e_disabled:'사용이 중지된 계정입니다. 교육 담당자에게 문의해 주세요.',
  e_expired:'교육 기간이 끝나 자료를 볼 수 없습니다. 기간 연장은 교육 담당자에게 문의해 주세요.',e_not_started:'교육 기간이 아직 시작되지 않았습니다.',
  e_staff_only:'이메일 인증을 마친 인텍플러스 계정만 들어올 수 있습니다.',e_id_not_found:'없는 아이디입니다.',e_net:'연결에 실패했습니다. 잠시 뒤 다시 시도해 주세요.',
  needLogin:'로그인이 필요한 화면입니다.',chpwTitle:'새 비밀번호 정하기',chpwSub:'관리자가 발급한 임시 비밀번호로 로그인했습니다. 계속하려면 새 비밀번호를 정해 주세요.',
  curPw:'현재(임시) 비밀번호',newPw:'새 비밀번호',save:'저장',close:'닫기',forgot:'비밀번호를 잊었나요? 교육 담당자에게 초기화를 요청해 주세요.'},
en:{
  staffSuSub:'A verification email goes to your company address (@intekplus.com). Click the link, then log in.',staffIdHint:'ID: 4-20 letters, numbers, or underscores',staffIdTaken:'This ID is already taken.',phone:'Phone',staffSuDone:'A verification email was sent to {email}. Click the link, then log in.',
  login:'Log in',logout:'Log out',signup:'Sign up',admin:'Admin console',approvals:'Approvals',roleAdmin:'Admin',roleStaff:'Staff',roleExt:'Trainee',
  loginTitle:'Log in to BU2 Training Center',loginSub:'Log in to use pre-learning, the written exam, and training materials.',tabExt:'External trainee',tabStaff:'INTEKPLUS staff',
  email:'Email',pw:'Password',pw2:'Confirm password',name:'Name',org:'Organization (company)',stay:'Stay signed in on this device',staffId:'ID',
  doLogin:'Log in',noAcct:'No account yet?',haveAcct:'Already have an account?',toSignup:'Sign up',toLogin:'Log in',
  signupTitle:'Trainee sign-up',signupSub:'An INTEKPLUS training coordinator reviews and approves your request. Once approved, you can view materials during your training period.',
  pwHint:'At least 8 characters with letters, numbers, and a symbol',doSignup:'Request access',
  signupDone:'Your request was received. After approval you can log in with this email and password.',
  staffHint:'Use your Training Center staff ID (not the groupware account).',staffSignup:'Create a staff account',
  e_name_required:'Please enter your name.',e_email_invalid:'Please check the email address.',e_org_required:'Please enter your organization.',
  e_pw_rule:'Use at least 8 characters with letters, numbers, and a symbol.',e_pw_mismatch:'Passwords do not match.',
  e_use_staff_login:'INTEKPLUS staff, please use the "INTEKPLUS staff" tab.',e_email_taken:'This email is already registered. Please log in.',
  e_bad_credentials:'Email or password is incorrect.',e_locked:'Too many failed attempts. Locked for 15 minutes.',
  e_too_many:'Please try again later.',e_pending:'Your sign-up is waiting for approval.',
  e_rejected:'Your sign-up was not approved. Please contact the training coordinator.',e_disabled:'This account is disabled. Please contact the training coordinator.',
  e_expired:'Your training period has ended. Contact the training coordinator to extend it.',e_not_started:'Your training period has not started yet.',
  e_staff_only:'Only verified INTEKPLUS accounts can enter.',e_id_not_found:'This ID does not exist.',e_net:'Connection failed. Please try again.',
  needLogin:'Please log in to continue.',chpwTitle:'Set a new password',chpwSub:'You logged in with a temporary password. Please set a new one to continue.',
  curPw:'Current (temporary) password',newPw:'New password',save:'Save',close:'Close',forgot:'Forgot your password? Ask the training coordinator to reset it.'},
'zh-CN':{login:'登录',logout:'退出登录',signup:'注册',admin:'管理员页面',approvals:'注册审批',roleAdmin:'管理员',roleStaff:'员工',roleExt:'学员',
  loginTitle:'登录 BU2 培训中心',loginSub:'登录后可使用预学习、笔试评估和培训资料。',tabExt:'外部学员',tabStaff:'INTEKPLUS 员工',
  email:'邮箱',pw:'密码',pw2:'确认密码',name:'姓名',org:'所属公司',stay:'在此设备上保持登录',staffId:'账号',
  doLogin:'登录',noAcct:'还没有账号？',haveAcct:'已有账号？',toSignup:'注册',toLogin:'登录',
  signupTitle:'学员注册',signupSub:'INTEKPLUS 培训负责人审核后批准。批准后可在培训期间查看资料。',
  pwHint:'至少8位，包含字母、数字和特殊字符',doSignup:'提交注册',
  signupDone:'已收到注册申请。批准后即可使用此邮箱和密码登录。',
  staffHint:'请使用培训中心员工账号登录。',staffSignup:'创建员工账号',
  e_name_required:'请输入姓名。',e_email_invalid:'请检查邮箱地址。',e_org_required:'请输入所属公司。',
  e_pw_rule:'密码至少8位，需包含字母、数字和特殊字符。',e_pw_mismatch:'两次输入的密码不一致。',
  e_use_staff_login:'INTEKPLUS 员工请在"INTEKPLUS 员工"标签登录。',e_email_taken:'该邮箱已注册，请登录。',
  e_bad_credentials:'邮箱或密码不正确。',e_locked:'登录失败次数过多，已锁定15分钟。',
  e_too_many:'请稍后再试。',e_pending:'注册正在等待审批。',
  e_rejected:'注册未获批准，请联系培训负责人。',e_disabled:'该账号已停用，请联系培训负责人。',
  e_expired:'培训期间已结束。如需延长请联系培训负责人。',e_not_started:'培训期间尚未开始。',
  e_staff_only:'仅限已验证的 INTEKPLUS 账号。',e_id_not_found:'账号不存在。',e_net:'连接失败，请稍后再试。',
  needLogin:'请先登录。',chpwTitle:'设置新密码',chpwSub:'您使用了临时密码登录，请设置新密码。',
  curPw:'当前（临时）密码',newPw:'新密码',save:'保存',close:'关闭',forgot:'忘记密码？请联系培训负责人重置。'},
'zh-TW':{login:'登入',logout:'登出',signup:'註冊',admin:'管理員頁面',approvals:'註冊審核',roleAdmin:'管理員',roleStaff:'員工',roleExt:'學員',
  loginTitle:'登入 BU2 培訓中心',loginSub:'登入後可使用事前學習、筆試評估與教育資料。',tabExt:'外部學員',tabStaff:'INTEKPLUS 員工',
  email:'電子郵件',pw:'密碼',pw2:'確認密碼',name:'姓名',org:'所屬公司',stay:'在此裝置保持登入',staffId:'帳號',
  doLogin:'登入',noAcct:'還沒有帳號？',haveAcct:'已有帳號？',toSignup:'註冊',toLogin:'登入',
  signupTitle:'學員註冊',signupSub:'INTEKPLUS 教育負責人審核後核准。核准後可在教育期間查看資料。',
  pwHint:'至少8碼，包含英文、數字與特殊字元',doSignup:'送出註冊',
  signupDone:'已收到註冊申請。核准後即可使用此電子郵件與密碼登入。',
  staffHint:'請使用培訓中心員工帳號登入。',staffSignup:'建立員工帳號',
  e_name_required:'請輸入姓名。',e_email_invalid:'請確認電子郵件地址。',e_org_required:'請輸入所屬公司。',
  e_pw_rule:'密碼至少8碼，需包含英文、數字與特殊字元。',e_pw_mismatch:'兩次輸入的密碼不一致。',
  e_use_staff_login:'INTEKPLUS 員工請在「INTEKPLUS 員工」分頁登入。',e_email_taken:'此電子郵件已註冊，請登入。',
  e_bad_credentials:'電子郵件或密碼不正確。',e_locked:'登入失敗次數過多，已鎖定15分鐘。',
  e_too_many:'請稍後再試。',e_pending:'註冊正在等待審核。',
  e_rejected:'註冊未獲核准，請聯絡教育負責人。',e_disabled:'此帳號已停用，請聯絡教育負責人。',
  e_expired:'教育期間已結束。如需延長請聯絡教育負責人。',e_not_started:'教育期間尚未開始。',
  e_staff_only:'僅限已驗證的 INTEKPLUS 帳號。',e_id_not_found:'帳號不存在。',e_net:'連線失敗，請稍後再試。',
  needLogin:'請先登入。',chpwTitle:'設定新密碼',chpwSub:'您使用臨時密碼登入，請設定新密碼。',
  curPw:'目前（臨時）密碼',newPw:'新密碼',save:'儲存',close:'關閉',forgot:'忘記密碼？請聯絡教育負責人重設。'},
ja:{login:'ログイン',logout:'ログアウト',signup:'会員登録',admin:'管理者画面',approvals:'登録承認',roleAdmin:'管理者',roleStaff:'社員',roleExt:'受講者',
  loginTitle:'BU2 教育センターにログイン',loginSub:'ログインすると事前学習、筆記試験、教育資料を利用できます。',tabExt:'社外の受講者',tabStaff:'INTEKPLUS 社員',
  email:'メールアドレス',pw:'パスワード',pw2:'パスワード（確認）',name:'氏名',org:'所属（会社名）',stay:'この端末でログインを保持',staffId:'ID',
  doLogin:'ログイン',noAcct:'アカウントをお持ちでない方',haveAcct:'アカウントをお持ちの方',toSignup:'会員登録',toLogin:'ログイン',
  signupTitle:'受講者の会員登録',signupSub:'INTEKPLUS の教育担当者が確認して承認します。承認後、教育期間中に資料を閲覧できます。',
  pwHint:'英字・数字・記号を含む8文字以上',doSignup:'登録を申請',
  signupDone:'登録申請を受け付けました。承認後、このメールアドレスとパスワードでログインできます。',
  staffHint:'教育センターの社員IDでログインします。',staffSignup:'社員アカウントを作成',
  e_name_required:'氏名を入力してください。',e_email_invalid:'メールアドレスを確認してください。',e_org_required:'所属を入力してください。',
  e_pw_rule:'パスワードは英字・数字・記号を含む8文字以上にしてください。',e_pw_mismatch:'パスワードが一致しません。',
  e_use_staff_login:'INTEKPLUS 社員は「INTEKPLUS 社員」タブからログインしてください。',e_email_taken:'登録済みのメールアドレスです。ログインしてください。',
  e_bad_credentials:'メールアドレスまたはパスワードが違います。',e_locked:'ログインに何度も失敗したため15分間ロックされました。',
  e_too_many:'しばらくしてから再度お試しください。',e_pending:'登録の承認待ちです。',
  e_rejected:'登録は承認されませんでした。教育担当者にお問い合わせください。',e_disabled:'このアカウントは停止されています。教育担当者にお問い合わせください。',
  e_expired:'教育期間が終了しました。延長は教育担当者にお問い合わせください。',e_not_started:'教育期間はまだ始まっていません。',
  e_staff_only:'認証済みの INTEKPLUS アカウントのみ利用できます。',e_id_not_found:'存在しないIDです。',e_net:'接続に失敗しました。しばらくしてから再度お試しください。',
  needLogin:'ログインが必要です。',chpwTitle:'新しいパスワードの設定',chpwSub:'仮パスワードでログインしました。続けるには新しいパスワードを設定してください。',
  curPw:'現在（仮）のパスワード',newPw:'新しいパスワード',save:'保存',close:'閉じる',forgot:'パスワードを忘れた場合は教育担当者にリセットを依頼してください。'},
vi:{login:'Đăng nhập',logout:'Đăng xuất',signup:'Đăng ký',admin:'Trang quản trị',approvals:'Duyệt đăng ký',roleAdmin:'Quản trị',roleStaff:'Nhân viên',roleExt:'Học viên',
  loginTitle:'Đăng nhập Trung tâm đào tạo BU2',loginSub:'Đăng nhập để dùng học trước, thi viết và tài liệu đào tạo.',tabExt:'Học viên bên ngoài',tabStaff:'Nhân viên INTEKPLUS',
  email:'Email',pw:'Mật khẩu',pw2:'Xác nhận mật khẩu',name:'Họ tên',org:'Đơn vị (tên công ty)',stay:'Duy trì đăng nhập trên thiết bị này',staffId:'ID',
  doLogin:'Đăng nhập',noAcct:'Chưa có tài khoản?',haveAcct:'Đã có tài khoản?',toSignup:'Đăng ký',toLogin:'Đăng nhập',
  signupTitle:'Đăng ký học viên',signupSub:'Người phụ trách đào tạo của INTEKPLUS sẽ xem xét và phê duyệt. Sau khi được duyệt, bạn có thể xem tài liệu trong thời gian đào tạo.',
  pwHint:'Ít nhất 8 ký tự, gồm chữ, số và ký tự đặc biệt',doSignup:'Gửi đăng ký',
  signupDone:'Đã nhận yêu cầu đăng ký. Sau khi được duyệt, bạn có thể đăng nhập bằng email và mật khẩu này.',
  staffHint:'Đăng nhập bằng ID nhân viên của Trung tâm đào tạo.',staffSignup:'Tạo tài khoản nhân viên',
  e_name_required:'Vui lòng nhập họ tên.',e_email_invalid:'Vui lòng kiểm tra địa chỉ email.',e_org_required:'Vui lòng nhập đơn vị.',
  e_pw_rule:'Mật khẩu cần ít nhất 8 ký tự, gồm chữ, số và ký tự đặc biệt.',e_pw_mismatch:'Mật khẩu không khớp.',
  e_use_staff_login:'Nhân viên INTEKPLUS vui lòng đăng nhập ở thẻ "Nhân viên INTEKPLUS".',e_email_taken:'Email này đã được đăng ký. Vui lòng đăng nhập.',
  e_bad_credentials:'Email hoặc mật khẩu không đúng.',e_locked:'Đăng nhập sai quá nhiều lần, tạm khóa 15 phút.',
  e_too_many:'Vui lòng thử lại sau.',e_pending:'Đăng ký của bạn đang chờ phê duyệt.',
  e_rejected:'Đăng ký không được phê duyệt. Vui lòng liên hệ người phụ trách đào tạo.',e_disabled:'Tài khoản đã bị tạm dừng. Vui lòng liên hệ người phụ trách đào tạo.',
  e_expired:'Thời gian đào tạo đã kết thúc. Liên hệ người phụ trách đào tạo để gia hạn.',e_not_started:'Thời gian đào tạo chưa bắt đầu.',
  e_staff_only:'Chỉ tài khoản INTEKPLUS đã xác minh mới được vào.',e_id_not_found:'ID không tồn tại.',e_net:'Kết nối thất bại. Vui lòng thử lại.',
  needLogin:'Vui lòng đăng nhập để tiếp tục.',chpwTitle:'Đặt mật khẩu mới',chpwSub:'Bạn đã đăng nhập bằng mật khẩu tạm. Vui lòng đặt mật khẩu mới để tiếp tục.',
  curPw:'Mật khẩu hiện tại (tạm)',newPw:'Mật khẩu mới',save:'Lưu',close:'Đóng',forgot:'Quên mật khẩu? Hãy nhờ người phụ trách đào tạo đặt lại.'}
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
    if(EDU.user&&EDU.user.must_change_pw)eduChangePw();
    var w=EDU._waiters;EDU._waiters=[];w.forEach(function(fn){try{fn(EDU.user);}catch(e){console.error(e);}});
    try{if(typeof window.onEduAuth==='function')window.onEduAuth(EDU.user);}catch(e){console.error(e);}
  });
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
    if(u.admin)html+='<a class="e-btn sm" href="manage.html">'+eesc(et('approvals'))+'</a><a class="e-btn sm" href="admin.html">'+eesc(et('admin'))+'</a>';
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
    var fb=(typeof firebase!=='undefined'&&firebase.apps&&firebase.apps.length)?firebase.auth().signOut().catch(function(){}):Promise.resolve();
    return fb;
  }).then(function(){
    try{localStorage.removeItem('edu_data_cache');}catch(e){}
    if(typeof firebase==='undefined')location.href='index.html?logout=1';
    else location.href='index.html';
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

function eduOpenLogin(tab,msg,msgKind){
  tab=tab||'ext';
  var staffOk=typeof firebase!=='undefined';
  var body;
  if(tab==='ext'){
    body='<div class="e-field"><label for="el_email">'+eesc(et('email'))+'</label><input class="e-in" id="el_email" type="email" autocomplete="username"></div>'
      +'<div class="e-field"><label for="el_pw">'+eesc(et('pw'))+'</label><input class="e-in" id="el_pw" type="password" autocomplete="current-password" onkeydown="if(event.key===\'Enter\')eduDoLogin(this)"></div>'
      +'<label class="e-check" style="margin:-4px 0 16px"><input type="checkbox" id="el_stay"> '+eesc(et('stay'))+'</label>'
      +'<button class="e-btn pri lg block" onclick="eduDoLogin(this)">'+eesc(et('doLogin'))+'</button>'
      +'<p style="font-size:12px;color:var(--e-tx3);margin:12px 0 0;text-align:center">'+eesc(et('forgot'))+'</p>'
      +'<div class="e-modal-ft">'+eesc(et('noAcct'))+' <button class="e-link" onclick="eduOpenSignup()">'+eesc(et('toSignup'))+'</button></div>';
  }else{
    body='<p class="sub" style="margin-top:-6px">'+eesc(et('staffHint'))+'</p>'
      +'<div class="e-field"><label for="es_id">'+eesc(et('staffId'))+'</label><input class="e-in" id="es_id" autocomplete="username"></div>'
      +'<div class="e-field"><label for="es_pw">'+eesc(et('pw'))+'</label><input class="e-in" id="es_pw" type="password" autocomplete="current-password" onkeydown="if(event.key===\'Enter\')eduDoStaff(this)"></div>'
      +'<label class="e-check" style="margin:-4px 0 16px"><input type="checkbox" id="es_stay"> '+eesc(et('stay'))+'</label>'
      +'<button class="e-btn pri lg block" onclick="eduDoStaff(this)">'+eesc(et('doLogin'))+'</button>'
      +'<div class="e-modal-ft"><button class="e-link" onclick="eduOpenStaffSignup()">'+eesc(et('staffSignup'))+'</button></div>';
    if(!staffOk){location.href='index.html?login=staff'+(EDU_NEXT?'&next='+encodeURIComponent(EDU_NEXT):'');return;}
  }
  eduModal(eduHead()+'<div class="e-modal-bd"><h2>'+eesc(et('loginTitle'))+'</h2><p class="sub">'+eesc(et('loginSub'))+'</p>'
    +'<div class="e-seg" role="tablist"><button class="'+(tab==='ext'?'on':'')+'" onclick="eduOpenLogin(\'ext\')">'+eesc(et('tabExt'))+'</button>'
    +'<button class="'+(tab==='staff'?'on':'')+'" onclick="eduOpenLogin(\'staff\')">'+eesc(et('tabStaff'))+'</button></div>'
    +'<div id="eduMsgBox">'+eduMsg(msgKind||'err',msg)+'</div>'+body+'</div>');
}
function eduShowMsg(kind,text){var b=document.getElementById('eduMsgBox');if(b)b.innerHTML=eduMsg(kind,text);}

function eduDoLogin(btn){
  var email=eduV('el_email').trim(),pw=eduV('el_pw');
  if(!email||!pw){eduShowMsg('err',et('e_bad_credentials'));return;}
  eduBusy(btn,true);
  eduApi('/api/auth/login',{email:email,password:pw,stay:!!(document.getElementById('el_stay')||{}).checked})
    .then(eduAfterLogin,function(e){eduBusy(btn,false);eduShowMsg(e.code==='pending'?'info':'err',eduErr(e.code));});
}

/* 직원: 아이디 → 이메일(기존 계정 디렉터리) → Firebase 로그인 → ID 토큰을 서버에 보내 세션 받기 */
function eduDoStaff(btn){
  var id=eduV('es_id').trim(),pw=eduV('es_pw');
  var stay=!!(document.getElementById('es_stay')||{}).checked;
  if(!id||!pw){eduShowMsg('err',et('e_bad_credentials'));return;}
  eduBusy(btn,true);
  fetch(SITE_APPLY_API+'?action=lookupEmail&id='+encodeURIComponent(id)).then(function(r){return r.json();})
    .then(function(d){
      if(!d.email){var e=new Error('id');e.code='id_not_found';throw e;}
      return firebase.auth().setPersistence(stay?firebase.auth.Auth.Persistence.LOCAL:firebase.auth.Auth.Persistence.SESSION)
        .then(function(){return firebase.auth().signInWithEmailAndPassword(d.email,pw);});
    })
    .then(function(cred){
      if(!cred.user.emailVerified){
        cred.user.sendEmailVerification().catch(function(){});
        var e=new Error('v');e.code='staff_only';throw e;
      }
      return cred.user.getIdToken();
    })
    .then(function(tok){return eduApi('/api/auth/firebase',{idToken:tok,stay:stay});})
    .then(eduAfterLogin)
    .catch(function(e){
      eduBusy(btn,false);
      var code=e.code||'';
      if(/^auth\//.test(code))code='bad_credentials';
      eduShowMsg('err',eduErr(code));
    });
}

/* 직원 계정 만들기 — 기존 관리자 화면(auth.js)의 가입 절차를 그대로 따른다:
   아이디 중복 확인 → Firebase 계정 생성 → 회사 메일 인증 발송 → 계정 디렉터리 등록 → 로그아웃 */
var EDU_STAFF_SU={busy:false};
function eduOpenStaffSignup(msg,kind){
  eduModal(eduHead()+'<div class="e-modal-bd"><h2>'+eesc(et('staffSignup'))+'</h2><p class="sub">'+eesc(et('staffSuSub'))+'</p>'
    +'<div id="eduMsgBox">'+eduMsg(kind||'err',msg)+'</div>'
    +'<div class="e-field"><label for="ss_name">'+eesc(et('name'))+'</label><input class="e-in" id="ss_name" maxlength="60"></div>'
    +'<div class="e-field"><label for="ss_id">'+eesc(et('staffId'))+'</label><input class="e-in" id="ss_id" maxlength="20"><span class="hint">'+eesc(et('staffIdHint'))+'</span></div>'
    +'<div class="e-field"><label for="ss_email">'+eesc(et('email'))+' (@intekplus.com)</label><input class="e-in" id="ss_email" type="email" placeholder="name@intekplus.com"></div>'
    +'<div class="e-field"><label for="ss_phone">'+eesc(et('phone'))+'</label><input class="e-in" id="ss_phone" type="tel"></div>'
    +'<div class="e-field"><label for="ss_pw">'+eesc(et('pw'))+'</label><input class="e-in" id="ss_pw" type="password" autocomplete="new-password"><span class="hint">'+eesc(et('pwHint'))+'</span></div>'
    +'<div class="e-field"><label for="ss_pw2">'+eesc(et('pw2'))+'</label><input class="e-in" id="ss_pw2" type="password" autocomplete="new-password"></div>'
    +'<button class="e-btn pri lg block" onclick="eduDoStaffSignup(this)">'+eesc(et('doSignup'))+'</button>'
    +'<div class="e-modal-ft"><button class="e-link" onclick="eduOpenLogin(\'staff\')">'+eesc(et('toLogin'))+'</button></div></div>');
}
function eduDoStaffSignup(btn){
  var name=eduV('ss_name').trim(),id=eduV('ss_id').trim(),email=eduV('ss_email').trim().toLowerCase(),phone=eduV('ss_phone').trim(),pw=eduV('ss_pw');
  if(!name)return eduShowMsg('err',et('e_name_required'));
  if(!/^[a-zA-Z0-9_]{4,20}$/.test(id))return eduShowMsg('err',et('staffIdHint'));
  if(!/@intekplus\.com$/.test(email))return eduShowMsg('err',et('e_staff_only'));
  if(!phone)return eduShowMsg('err',et('phone'));
  if(!/^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/.test(pw))return eduShowMsg('err',et('e_pw_rule'));
  if(pw!==eduV('ss_pw2'))return eduShowMsg('err',et('e_pw_mismatch'));
  eduBusy(btn,true);
  var created=null;
  fetch(SITE_APPLY_API+'?action=checkId&id='+encodeURIComponent(id)).then(function(r){return r.json();})
    .then(function(d){if(!d.available){var e=new Error('t');e.msg=et('staffIdTaken');throw e;}
      return firebase.auth().createUserWithEmailAndPassword(email,pw);})
    .then(function(c){created=c.user;return c.user.sendEmailVerification();})
    .then(function(){return fetch(SITE_APPLY_API,{method:'POST',headers:{'Content-Type':'text/plain'},
      body:JSON.stringify({action:'registerAccount',account:{id:id,email:email,name:name,phone:phone}})}).then(function(r){return r.json();});})
    .then(function(d){if(d.error){var e=new Error('r');e.msg=d.error==='id_taken'?et('staffIdTaken'):et('e_net');throw e;}
      return firebase.auth().signOut();})
    .then(function(){eduOpenLogin('staff',et('staffSuDone').split('{email}').join(email),'ok');})
    .catch(function(e){
      var clean=created?created.delete().catch(function(){}):Promise.resolve();
      clean.then(function(){eduBusy(btn,false);eduShowMsg('err',e.msg||(e.code==='auth/email-already-in-use'?et('e_email_taken'):eduErr('net')));});
    });
}

function eduOpenSignup(msg){
  eduModal(eduHead()+'<div class="e-modal-bd"><h2>'+eesc(et('signupTitle'))+'</h2><p class="sub">'+eesc(et('signupSub'))+'</p>'
    +'<div id="eduMsgBox">'+eduMsg('err',msg)+'</div>'
    +'<div class="e-field"><label for="eg_name">'+eesc(et('name'))+' *</label><input class="e-in" id="eg_name" autocomplete="name" maxlength="60"></div>'
    +'<div class="e-field"><label for="eg_email">'+eesc(et('email'))+' *</label><input class="e-in" id="eg_email" type="email" autocomplete="email"></div>'
    +'<div class="e-field"><label for="eg_org">'+eesc(et('org'))+' *</label><input class="e-in" id="eg_org" autocomplete="organization" maxlength="100"></div>'
    +'<div class="e-field"><label for="eg_pw">'+eesc(et('pw'))+' *</label><input class="e-in" id="eg_pw" type="password" autocomplete="new-password"><span class="hint">'+eesc(et('pwHint'))+'</span></div>'
    +'<div class="e-field"><label for="eg_pw2">'+eesc(et('pw2'))+' *</label><input class="e-in" id="eg_pw2" type="password" autocomplete="new-password" onkeydown="if(event.key===\'Enter\')eduDoSignup(this)"></div>'
    +'<button class="e-btn pri lg block" onclick="eduDoSignup(this)">'+eesc(et('doSignup'))+'</button>'
    +'<div class="e-modal-ft">'+eesc(et('haveAcct'))+' <button class="e-link" onclick="eduOpenLogin(\'ext\')">'+eesc(et('toLogin'))+'</button></div></div>');
}
function eduDoSignup(btn){
  var b={name:eduV('eg_name').trim(),email:eduV('eg_email').trim(),org:eduV('eg_org').trim(),password:eduV('eg_pw')};
  if(!b.name)return eduShowMsg('err',et('e_name_required'));
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(b.email))return eduShowMsg('err',et('e_email_invalid'));
  if(!b.org)return eduShowMsg('err',et('e_org_required'));
  if(!/^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/.test(b.password))return eduShowMsg('err',et('e_pw_rule'));
  if(b.password!==eduV('eg_pw2'))return eduShowMsg('err',et('e_pw_mismatch'));
  eduBusy(btn,true);
  eduApi('/api/auth/signup',b).then(function(){
    eduOpenLogin('ext',et('signupDone'),'ok');
    var e=document.getElementById('el_email');if(e)e.value=b.email;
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
  var fbReady=Promise.resolve();
  if(typeof firebase!=='undefined'&&typeof FIREBASE_CONFIG!=='undefined'){
    try{if(!firebase.apps.length)firebase.initializeApp(FIREBASE_CONFIG);}catch(e){}
    if(qs.get('logout')){fbReady=firebase.auth().signOut().catch(function(){});}
    else{
      /* 직원이 "로그인 유지"로 Firebase 에 남아 있으면 서버 세션을 자동으로 다시 받는다 */
      fbReady=new Promise(function(res){
        var off=firebase.auth().onAuthStateChanged(function(user){
          off();
          if(!user||!user.emailVerified)return res();
          eduApi('/api/me').then(function(d){
            if(d.user)return;
            return user.getIdToken().then(function(tok){return eduApi('/api/auth/firebase',{idToken:tok,stay:true});});
          }).catch(function(){}).then(res);
        });
        setTimeout(res,4000);
      });
    }
  }
  fbReady.then(function(){return EDU.refresh();}).then(function(){
    var lg=qs.get('login');
    if(lg&&!EDU.ok()){
      eduOpenLogin(lg==='staff'?'staff':'ext',EDU_NEXT?et('needLogin'):null,'info');
    }
    if(qs.get('login')||qs.get('logout')){
      qs.delete('logout');
      if(EDU.ok())history.replaceState(null,'',location.pathname+location.hash);
      else{qs.delete('logout');history.replaceState(null,'',location.pathname+(qs.toString()?'?'+qs.toString():'')+location.hash);}
    }
  });
});
