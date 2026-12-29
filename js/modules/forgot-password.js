/* C-02 Quên mật khẩu (mô phỏng, không gửi email thật) */
function doForgot(e){
  e.preventDefault();
  const el = $("fpEmail"), v = el.value.trim(), err = $("fpErr");
  err.textContent = ""; el.setAttribute("aria-invalid", "false");
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) && !users.some(u => u.username === v)){
    err.textContent = "Nhập email hoặc tên tài khoản hợp lệ đã đăng ký.";
    el.setAttribute("aria-invalid", "true");
    return;
  }
  $("fpBox").innerHTML = `
    <div class="state-box">
      <div class="state-icon">✅</div>
      <h2 class="state-title">Đã ghi nhận yêu cầu</h2>
      <p>Đây là bản mô phỏng hoạt động trên trình duyệt nên không gửi email thật. Hãy liên hệ quản trị viên để được cấp lại mật khẩu cho <b>${escapeHTML(v)}</b>.</p>
      <div class="chip-group state-actions">
        <a class="btn" href="login.html">Về trang đăng nhập</a>
      </div>
    </div>`;
}

GeoPage.init({
  file:"forgot-password.html", public:true, title:"Quên mật khẩu",
  render: async () => `
    <div class="auth-shell">
      <div class="auth-split">
        <aside class="auth-aside">
          <div>
            <span class="tag tag-gold">HỖ TRỢ TÀI KHOẢN</span>
            <h2>Khôi phục quyền truy cập Hải đồ</h2>
            <p>Đừng lo lắng nếu bạn quên mật khẩu. Gửi yêu cầu xác minh hoặc dùng tài khoản mẫu để tiếp tục trải nghiệm.</p>
          </div>
          <p>🛡️ An toàn &amp; bảo mật phiên cục bộ</p>
        </aside>
        <section class="auth-form-pane" id="fpBox">
          <h1>🔑 Quên mật khẩu</h1>
          <p class="auth-sub">Nhập email hoặc tên tài khoản để gửi yêu cầu đặt lại mật khẩu.</p>
          <form onsubmit="doForgot(event)" novalidate>
            <label class="form-label" for="fpEmail">Email hoặc tên tài khoản</label>
            <input class="form-control" id="fpEmail" placeholder="Ví dụ: student hoặc email@geoatlas.edu.vn">
            <small class="field-error" id="fpErr" role="alert"></small>
            <button class="btn btn-block">Gửi yêu cầu khôi phục</button>
          </form>
          <p class="auth-switch"><a href="login.html" class="auth-link">← Quay lại đăng nhập</a></p>
        </section>
      </div>
    </div>`
});
