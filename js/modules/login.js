/* C-01 Đăng nhập (Split-screen Cartographic Auth) */
function doLogin(e){
  if(e) e.preventDefault();
  const u = $("loginUser").value.trim(), p = $("loginPass").value;
  $("loginUserErr").textContent = ""; $("loginPassErr").textContent = ""; $("loginErr").textContent = "";
  let ok = true;
  if(!u){ $("loginUserErr").textContent = "Vui lòng nhập tên tài khoản."; $("loginUser").setAttribute("aria-invalid","true"); ok = false; }
  else $("loginUser").setAttribute("aria-invalid","false");
  if(!p){ $("loginPassErr").textContent = "Vui lòng nhập mật khẩu."; $("loginPass").setAttribute("aria-invalid","true"); ok = false; }
  else $("loginPass").setAttribute("aria-invalid","false");
  if(!ok){ nudge($("loginForm")); return; }
  const user = users.find(x => x.username === u && x.password === p);
  if(!user){ $("loginErr").textContent = "Tên tài khoản hoặc mật khẩu không đúng."; nudge($("loginForm")); return; }
  if(user.active === false){ $("loginErr").textContent = "Tài khoản đã bị vô hiệu hóa. Vui lòng liên hệ quản trị viên."; nudge($("loginForm")); return; }
  setSession(user.username);
  flash("Chào mừng " + user.name + " trở lại hải trình!");
  const next = new URLSearchParams(location.search).get("next");
  const allowed = (NAV[user.role] || []).map(x => x[0]).concat(["profile.html", "settings.html", "notifications.html"]);
  go(next && allowed.includes(next) ? next : ROLE_HOME[user.role]);
}
function quickLogin(u, p){ $("loginUser").value = u; $("loginPass").value = p; doLogin(); }

GeoPage.init({
  file:"login.html", public:true, title:"Đăng nhập",
  render: async () => `
    <div class="auth-shell">
      <div class="auth-split">
        <aside class="auth-aside">
          <div>
            <span class="tag tag-gold">HẢI ĐỒ ĐỊA LÍ THPT</span>
            <h2>Mở khóa Hải trình Tri thức GeoAtlas</h2>
            <p>Khám phá 34 tỉnh/thành Việt Nam sau sáp nhập 2025, Quả cầu 3D và hệ thống học liệu chuẩn GDPT 2018.</p>
            <ul class="auth-perks">
              <li><span>🗺️</span><span>Bản đồ đa giác 34 tỉnh/thành &amp; 4 lớp chồng tương tác</span></li>
              <li><span>🪙</span><span>Quiz có giải thích tức thì và tích lũy xu tri thức</span></li>
              <li><span>☸️</span><span>Giao bài, nộp bài và chấm điểm hỗ trợ AI minh bạch</span></li>
            </ul>
          </div>
          <p>🧭 Đổi nhanh giữa 4 vai trò bất cứ lúc nào sau khi đăng nhập</p>
        </aside>
        <section class="auth-form-pane">
          <h1>🧭 Đăng nhập</h1>
          <p class="auth-sub">Nhập tài khoản của bạn hoặc chọn nhanh tài khoản trải nghiệm bên dưới.</p>
          <form id="loginForm" onsubmit="doLogin(event)" novalidate>
            <label class="form-label" for="loginUser">Tên tài khoản *</label>
            <input class="form-control" id="loginUser" placeholder="Ví dụ: student, teacher, admin" autocomplete="username">
            <small class="field-error" id="loginUserErr" role="alert"></small>

            <label class="form-label" for="loginPass">Mật khẩu *</label>
            <div class="pw-wrap">
              <input class="form-control" id="loginPass" type="password" placeholder="Nhập mật khẩu" autocomplete="current-password">
              <button type="button" class="pw-toggle" onclick="togglePassword('loginPass', this)" aria-label="Hiện hoặc ẩn mật khẩu">👁️</button>
            </div>
            <small class="field-error" id="loginPassErr" role="alert"></small>
            <small class="field-error" id="loginErr" role="alert"></small>

            <button type="submit" class="btn btn-ocean btn-block mt-sm">Vào hải trình →</button>
          </form>

          <p class="auth-switch">
            <a href="forgot-password.html" class="auth-link">Quên mật khẩu?</a>
            · Chưa có tài khoản? <a href="register.html" class="auth-link">Đăng ký</a>
          </p>

          <details class="demo-accounts" open>
            <summary>⚡ Tài khoản dùng thử 1-click (mật khẩu: 123456)</summary>
            <div class="demo-accounts-list">
              <button type="button" class="btn btn-outline btn-small" onclick="quickLogin('student','123456')">🧭 Học sinh</button>
              <button type="button" class="btn btn-outline btn-small" onclick="quickLogin('teacher','123456')">☸️ Giáo viên</button>
              <button type="button" class="btn btn-outline btn-small" onclick="quickLogin('admin','123456')">🛡️ Quản trị viên</button>
              <button type="button" class="btn btn-gold btn-small" onclick="loginGuest()">⛵ Khách</button>
            </div>
          </details>
        </section>
      </div>
    </div>`
});
