/* C-01 Đăng nhập */
function doLogin(e){
  if(e) e.preventDefault();
  const u = $("loginUser").value.trim(), p = $("loginPass").value;
  $("loginUserErr").textContent = ""; $("loginPassErr").textContent = ""; $("loginErr").textContent = "";
  let ok = true;
  if(!u){ $("loginUserErr").textContent = "Vui lòng nhập tên tài khoản."; ok = false; }
  if(!p){ $("loginPassErr").textContent = "Vui lòng nhập mật khẩu."; ok = false; }
  if(!ok) return;
  const user = users.find(x => x.username === u && x.password === p);
  if(!user){ $("loginErr").textContent = "Tên tài khoản hoặc mật khẩu không đúng."; return; }
  if(user.active === false){ $("loginErr").textContent = "Tài khoản đã bị vô hiệu hóa. Vui lòng liên hệ quản trị viên."; return; }
  setSession(user.username);
  const next = new URLSearchParams(location.search).get("next");
  const allowed = (NAV[user.role] || []).map(x => x[0]).concat(["profile.html", "settings.html", "notifications.html"]);
  go(next && allowed.includes(next) ? next : ROLE_HOME[user.role]);
}
function quickLogin(u, p){ $("loginUser").value = u; $("loginPass").value = p; doLogin(); }
GeoPage.init({
  file:"login.html", public:true, title:"Đăng nhập",
  render: async () => `<div class="auth-wrap"><div class="panel">
    <h1 style="color:var(--wood);margin-bottom:6px">🧭 Đăng nhập</h1><p style="color:var(--muted);margin-bottom:16px">Tiếp tục hành trình chinh phục Địa lí.</p>
    <form onsubmit="doLogin(event)" novalidate>
      <label class="form-label" for="loginUser">Tên tài khoản</label><input class="form-control" id="loginUser" autocomplete="username"><small class="field-error" id="loginUserErr" role="alert"></small>
      <label class="form-label" for="loginPass">Mật khẩu</label><input class="form-control" id="loginPass" type="password" autocomplete="current-password"><small class="field-error" id="loginPassErr" role="alert"></small>
      <small class="field-error" id="loginErr" role="alert"></small>
      <button class="btn" style="width:100%">Vào hải trình →</button></form>
    <p style="margin:14px 0;text-align:center"><a href="forgot-password.html" style="color:var(--crimson);font-weight:700">Quên mật khẩu?</a> · <a href="register.html" style="color:var(--crimson);font-weight:700">Đăng ký</a></p>
    <details class="notice"><summary style="cursor:pointer;font-weight:700">Tài khoản dùng thử nhanh</summary><div class="chip-group" style="margin-top:8px">
      <button type="button" class="btn btn-outline btn-small" onclick="quickLogin('student','123456')">Học sinh</button>
      <button type="button" class="btn btn-outline btn-small" onclick="quickLogin('teacher','123456')">Giáo viên</button>
      <button type="button" class="btn btn-outline btn-small" onclick="quickLogin('admin','123456')">Admin</button></div></details>
  </div></div>`
});
