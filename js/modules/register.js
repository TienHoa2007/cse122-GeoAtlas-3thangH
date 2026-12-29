/* K-03 Đăng ký */
function doRegister(e){
  e.preventDefault();
  const v = id => $(id).value.trim(); const errs = {};
  const name = v("regName"), username = v("regUser"), email = v("regEmail"), pass = $("regPass").value, pass2 = $("regPass2").value, role = $("regRole").value, cls = v("regClass");
  if(name.length < 2) errs.regName = "Vui lòng nhập họ tên (ít nhất 2 ký tự).";
  if(!/^[a-zA-Z0-9_]{4,20}$/.test(username)) errs.regUser = "Tên tài khoản 4–20 ký tự, chỉ gồm chữ, số, dấu gạch dưới.";
  else if(users.some(x => x.username === username)) errs.regUser = "Tên tài khoản đã tồn tại.";
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.regEmail = "Email chưa đúng định dạng.";
  if(pass.length < 6) errs.regPass = "Mật khẩu cần ít nhất 6 ký tự.";
  else if(pass.length > 64) errs.regPass = "Mật khẩu không quá 64 ký tự.";
  if(!pass2) errs.regPass2 = "Vui lòng nhập lại mật khẩu.";
  else if(pass2 !== pass) errs.regPass2 = "Mật khẩu nhập lại chưa khớp.";
  if(!role) errs.regRole = "Vui lòng chọn vai trò.";
  ["regName", "regUser", "regEmail", "regPass", "regPass2", "regRole"].forEach(id => {
    $(id + "Err").textContent = errs[id] || "";
    $(id).setAttribute("aria-invalid", errs[id] ? "true" : "false");
  });
  if(Object.keys(errs).length){ toast("Vui lòng kiểm tra lại các ô báo lỗi."); return; }
  const user = {name, username, email, password:pass, role, className:role === "student" ? cls : "", active:true};
  users.push(user); saveUsers(); setSession(username);
  toast("Đăng ký thành công! Chào mừng lên tàu.");
  setTimeout(() => go(ROLE_HOME[role]), 550);
}

GeoPage.init({
  file:"register.html", public:true, title:"Đăng ký",
  render: async () => `
    <div class="auth-shell">
      <div class="auth-split">
        <aside class="auth-aside">
          <div>
            <span class="tag tag-gold">GHI DANH THÁM HIỂM</span>
            <h2>Khởi đầu Hải trình Địa lí của riêng bạn</h2>
            <p>Tạo tài khoản Học sinh hoặc Giáo viên để mở khóa đầy đủ công cụ tương tác trên GeoAtlas.</p>
            <ul class="auth-perks">
              <li><span>✍️</span><span>Sổ tay ghi chú cá nhân tự động lưu theo từng bài học</span></li>
              <li><span>🧩</span><span>Bản đồ nhiều lớp chồng &amp; công cụ dựng bản đồ giảng dạy</span></li>
              <li><span>🔔</span><span>Nhận thông báo học tập và theo dõi điểm số trực quan</span></li>
            </ul>
          </div>
          <p>⚓ Miễn phí trải nghiệm • Lưu trữ cục bộ an toàn</p>
        </aside>
        <section class="auth-form-pane">
          <h1>⛵ Đăng ký tài khoản</h1>
          <p class="auth-sub">Điền thông tin cơ bản bên dưới. Các trường có dấu * là bắt buộc.</p>
          <form onsubmit="doRegister(event)" novalidate>
            <label class="form-label" for="regName">Họ và tên *</label>
            <input class="form-control" id="regName" placeholder="Ví dụ: Nguyễn Minh Anh">
            <small class="field-error" id="regNameErr" role="alert"></small>

            <div class="grid-2">
              <div>
                <label class="form-label" for="regUser">Tên tài khoản *</label>
                <input class="form-control" id="regUser" placeholder="minhanh_12a1" autocomplete="username">
                <small class="field-error" id="regUserErr" role="alert"></small>
              </div>
              <div>
                <label class="form-label" for="regEmail">Email *</label>
                <input class="form-control" id="regEmail" type="email" placeholder="email@school.edu.vn">
                <small class="field-error" id="regEmailErr" role="alert"></small>
              </div>
            </div>

            <div class="grid-2">
              <div>
                <label class="form-label" for="regRole">Vai trò *</label>
                <select class="form-control" id="regRole">
                  <option value="student">Học sinh</option>
                  <option value="teacher">Giáo viên</option>
                </select>
                <small class="field-error" id="regRoleErr" role="alert"></small>
              </div>
              <div>
                <label class="form-label" for="regClass">Lớp (nếu là học sinh)</label>
                <input class="form-control" id="regClass" placeholder="Ví dụ: 12A1">
              </div>
            </div>

            <div class="grid-2">
              <div>
                <label class="form-label" for="regPass">Mật khẩu *</label>
                <div class="pw-wrap">
                  <input class="form-control" id="regPass" type="password" placeholder="Tối thiểu 6 ký tự" autocomplete="new-password">
                  <button type="button" class="pw-toggle" onclick="togglePassword('regPass', this)" aria-label="Hiện hoặc ẩn mật khẩu">👁️</button>
                </div>
                <small class="field-error" id="regPassErr" role="alert"></small>
              </div>
              <div>
                <label class="form-label" for="regPass2">Nhập lại mật khẩu *</label>
                <div class="pw-wrap">
                  <input class="form-control" id="regPass2" type="password" placeholder="Nhập lại mật khẩu" autocomplete="new-password">
                  <button type="button" class="pw-toggle" onclick="togglePassword('regPass2', this)" aria-label="Hiện hoặc ẩn mật khẩu">👁️</button>
                </div>
                <small class="field-error" id="regPass2Err" role="alert"></small>
              </div>
            </div>

            <button class="btn btn-block mt-sm">Tạo tài khoản &amp; Ra khơi →</button>
          </form>
          <p class="auth-switch">Đã có tài khoản? <a href="login.html" class="auth-link">Đăng nhập ngay</a></p>
        </section>
      </div>
    </div>`
});
