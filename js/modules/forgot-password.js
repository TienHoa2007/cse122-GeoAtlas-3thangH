/* C-02 Quên mật khẩu (mô phỏng, không gửi email thật) */
function doForgot(e){
  e.preventDefault();
  const v = $("fpEmail").value.trim(); const err = $("fpErr"); err.textContent = "";
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) && !users.some(u => u.username === v)){ err.textContent = "Nhập email hoặc tên tài khoản hợp lệ."; return; }
  $("fpBox").innerHTML = `<div class="state-box"><div class="state-icon">✅</div><h2>Đã ghi nhận yêu cầu</h2>
    <p>Đây là bản mô phỏng, hệ thống không gửi email thật. Hãy liên hệ quản trị viên để được đặt lại mật khẩu.</p><a class="btn" href="login.html">Về trang đăng nhập</a></div>`;
}
GeoPage.init({
  file:"forgot-password.html", public:true, title:"Quên mật khẩu",
  render: async () => `<div class="auth-wrap"><div class="panel" id="fpBox"><h1 style="color:var(--wood);margin-bottom:6px">🔑 Quên mật khẩu</h1>
    <p style="color:var(--muted);margin-bottom:16px">Nhập email hoặc tên tài khoản để yêu cầu đặt lại.</p>
    <form onsubmit="doForgot(event)" novalidate><label class="form-label" for="fpEmail">Email hoặc tên tài khoản</label><input class="form-control" id="fpEmail">
    <small class="field-error" id="fpErr" role="alert"></small><button class="btn" style="width:100%">Gửi yêu cầu</button></form>
    <p style="margin-top:14px;text-align:center"><a href="login.html" style="color:var(--crimson);font-weight:700">← Quay lại đăng nhập</a></p></div></div>`
});
