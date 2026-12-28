/* K-03 Đăng ký */
function doRegister(e){
  e.preventDefault();
  const v = id => $(id).value.trim(); const errs = {};
  const name = v("regName"), username = v("regUser"), email = v("regEmail"), pass = $("regPass").value, pass2 = $("regPass2").value, role = $("regRole").value, cls = v("regClass");
  if(name.length < 2) errs.regName = "Vui lòng nhập họ tên.";
  else if(name.length > 60) errs.regName = "Họ tên không quá 60 ký tự.";
  else if(!/^[\p{L}\s'-]+$/u.test(name)) errs.regName = "Họ tên chỉ gồm chữ cái, khoảng trắng, dấu gạch ngang.";
  if(!/^[a-zA-Z0-9_]{4,20}$/.test(username)) errs.regUser = "Tên tài khoản 4-20 ký tự, chỉ gồm chữ, số, dấu gạch dưới.";
  else if(users.some(x => x.username.toLowerCase() === username.toLowerCase())) errs.regUser = "Tên tài khoản đã tồn tại.";
  if(email.length > 254) errs.regEmail = "Email không quá 254 ký tự.";
  else if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.regEmail = "Email chưa đúng định dạng.";
  else if(users.some(x => x.email && x.email.toLowerCase() === email.toLowerCase())) errs.regEmail = "Email đã được sử dụng.";
  if(pass.length < 6) errs.regPass = "Mật khẩu cần ít nhất 6 ký tự.";
  else if(pass.length > 64) errs.regPass = "Mật khẩu không quá 64 ký tự.";
  if(!pass2) errs.regPass2 = "Vui lòng nhập lại mật khẩu.";
  else if(pass2 !== pass) errs.regPass2 = "Mật khẩu nhập lại chưa khớp.";
  if(!role) errs.regRole = "Vui lòng chọn vai trò.";
  else if(!["student", "teacher"].includes(role)) errs.regRole = "Vai trò không hợp lệ.";
  if(role === "student"){
    if(!cls) errs.regClass = "Vui lòng nhập lớp.";
    else if(cls.length > 20) errs.regClass = "Lớp không quá 20 ký tự.";
    else if(!/^[A-Za-z0-9À-ỹ\s-]+$/u.test(cls)) errs.regClass = "Lớp chỉ gồm chữ, số, khoảng trắng.";
  }
  ["regName", "regUser", "regEmail", "regPass", "regPass2", "regRole", "regClass"].forEach(id => { const el = $(id + "Err"); if(el) el.textContent = errs[id] || ""; });
  if(Object.keys(errs).length){ toast("Vui lòng kiểm tra lại các ô báo lỗi."); return; }
  const user = {name, username, email, password:pass, role, className:role === "student" ? cls : "", active:true};
  users.push(user); saveUsers();
  currentUser = user;
  setSession(user.username);
  flash("Đăng ký thành công! Chào mừng " + user.name + " đến GeoAtlas.");
  go(ROLE_HOME[role]);
}
GeoPage.init({
  file:"register.html", public:true, title:"Đăng ký",
  render: async () => `<div class="auth-wrap"><div class="panel">
    <h1 style="color:var(--wood);margin-bottom:6px">⛵ Đăng ký tài khoản</h1><p style="color:var(--muted);margin-bottom:16px">Tạo tài khoản học sinh hoặc giáo viên.</p>
    <form onsubmit="doRegister(event)" novalidate autocomplete="on">
      <label class="form-label" for="regName">Họ và tên *</label><input class="form-control" id="regName" type="text" autocomplete="name" placeholder="Ví dụ: Nguyễn Văn A"><small class="field-error" id="regNameErr" role="alert"></small>
      <label class="form-label" for="regUser">Tên tài khoản *</label><input class="form-control" id="regUser" type="text" autocomplete="username" placeholder="4-20 ký tự"><small class="field-error" id="regUserErr" role="alert"></small>
      <label class="form-label" for="regEmail">Email *</label><input class="form-control" id="regEmail" type="email" autocomplete="email" placeholder="you@example.com"><small class="field-error" id="regEmailErr" role="alert"></small>
      <label class="form-label" for="regPass">Mật khẩu *</label><input class="form-control" id="regPass" type="password" autocomplete="new-password" placeholder="Ít nhất 6 ký tự"><small class="field-error" id="regPassErr" role="alert"></small>
      <label class="form-label" for="regPass2">Nhập lại mật khẩu *</label><input class="form-control" id="regPass2" type="password" autocomplete="new-password" placeholder="Nhập lại mật khẩu"><small class="field-error" id="regPass2Err" role="alert"></small>
      <label class="form-label" for="regRole">Vai trò *</label><select class="form-control" id="regRole"><option value="student">Học sinh</option><option value="teacher">Giáo viên</option></select><small class="field-error" id="regRoleErr" role="alert"></small>
      <label class="form-label" for="regClass">Lớp (nếu là học sinh)</label><input class="form-control" id="regClass" type="text" autocomplete="off" placeholder="Ví dụ: 12A3"><small class="field-error" id="regClassErr" role="alert"></small>
      <button class="btn" style="width:100%">Tạo tài khoản</button></form>
    <p style="margin-top:14px;text-align:center">Đã có tài khoản? <a href="login.html" style="color:var(--crimson);font-weight:700">Đăng nhập</a></p></div></div>`
});
