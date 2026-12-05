/* =================== SAFE STORAGE & STATE =================== */
function safeGet(key, fallback) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
  catch(e) { return fallback; }
}
function safeSet(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch(e) {}
}
function escapeHTML(s) {
  return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}


/* =================== HELPERS, SETTINGS & NAVIGATION =================== */
const $ = id => document.getElementById(id);
const IN_PAGES = location.pathname.replace(/\\/g, "/").includes("/pages/");
const ROOT = IN_PAGES ? "../" : "";
const PAGE_FILES = {
  student:{overview:"student-dashboard.html", lessons:"student-lessons.html", practice:"student-quiz.html", maps:"student-map.html", layers:"student-layers.html", submissions:"student-submission.html", ai:"student-ai.html", notifications:"notifications.html", settings:"settings.html", profile:"profile.html"},
  teacher:{overview:"teacher-dashboard.html", lessons:"teacher-lesson-build.html", classes:"teacher-classes.html", regions:"teacher-region-manage.html", mapbuild:"teacher-map-build.html", questions:"teacher-questions.html", reports:"teacher-assignment.html", ai:"teacher-ai.html", notifications:"notifications.html", settings:"settings.html", profile:"profile.html"},
  admin:{overview:"admin-dashboard.html", users:"admin-user-management.html", lessons:"admin-lessons.html", system:"admin-config.html", security:"admin-security.html", notifications:"notifications.html", settings:"settings.html", profile:"profile.html"},
  guest:{overview:"visitor-preview.html", lessons:"visitor-lessons.html", maps:"visitor-map.html", profile:"profile.html"}
};
const ROLE_HOME = {
  student: PAGE_FILES.student.overview,
  teacher: PAGE_FILES.teacher.overview,
  admin: PAGE_FILES.admin.overview,
  guest: PAGE_FILES.guest.overview
};
function pageUrl(file){ return (IN_PAGES ? "" : "pages/") + file; }
function go(file){ location.href = pageUrl(file); }
function fileHref(role, page){ return pageUrl(PAGE_FILES[role][page]); }
function homeHref(){ return ROOT + "index.html"; }
function setSession(name){ safeSet("geoatlas_session", name); }
function getSession(){ return safeGet("geoatlas_session", null); }
function clearSession(){ setSession(null); }
function flash(msg){ safeSet("geoatlas_flash", msg); }
function emptyHTML(msg){ return `<div class="state-box"><div class="state-icon">🧭</div><p>${msg}</p></div>`; }

function getSettings(){
  return Object.assign({theme:"light", fontSize:"normal", notify:true}, safeGet("geoatlas_settings", {}));
}
function applySettings(){
  const s = getSettings();
  document.documentElement.setAttribute("data-theme", s.theme === "dark" ? "dark" : "light");
  document.documentElement.setAttribute("data-font", s.fontSize === "large" ? "large" : "normal");
}
applySettings();

/* Lưu trạng thái do giáo viên tạo (bài giảng, lớp, câu hỏi) để không mất khi chuyển trang */
let BASE_LESSON_COUNT = null;
function persistState(){
  if(typeof lessons === "undefined" || BASE_LESSON_COUNT === null) return;
  safeSet("geoatlas_extra_lessons", lessons.slice(BASE_LESSON_COUNT));
  safeSet("geoatlas_classes", classes);
  safeSet("geoatlas_teacherQuestions", teacherQuestions);
}
function loadState(){
  BASE_LESSON_COUNT = lessons.length;
  safeGet("geoatlas_extra_lessons", []).forEach(l => lessons.push(l));
  classes = safeGet("geoatlas_classes", classes);
  teacherQuestions = safeGet("geoatlas_teacherQuestions", teacherQuestions);
}

function saveUsers(){ safeSet("geoatlas_users", users); }
function toast(msg){
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => t.classList.remove("show"), 3000);
}
function openLogin(){ document.getElementById("loginModal").classList.add("show"); }
function openRegister(){ document.getElementById("registerModal").classList.add("show"); }
function closeModal(id){ document.getElementById(id).classList.remove("show"); }
function toggleSidebar(){ document.getElementById("sidebar").classList.toggle("open"); }

function quickLogin(u, p){
  document.getElementById("loginUser").value = u;
  document.getElementById("loginPass").value = p;
  login();
}
function loginGuest(){
  currentUser = {username:"guest", name:"Khách thám hiểm", role:"guest"};
  flash("Chào mừng bạn khám phá GeoAtlas với tư cách Khách!");
  enterApp();
}
function login(){
  const u = document.getElementById("loginUser").value.trim();
  const p = document.getElementById("loginPass").value;
  const user = users.find(x => x.username === u && x.password === p);
  if(!user){ toast("Tên tài khoản hoặc mật khẩu không đúng."); return; }
  if(user.active === false){ toast("Tài khoản đã bị vô hiệu hóa."); return; }
  currentUser = user;
  closeModal("loginModal");
  flash("Chào mừng " + user.name + " trở lại hải trình!");
  enterApp();
}
function register(){
  const name = document.getElementById("regName").value.trim();
  const username = document.getElementById("regUser").value.trim();
  const password = document.getElementById("regPass").value;
  const role = document.getElementById("regRole").value;
  if(!name || !username || password.length < 6){
    toast("Vui lòng nhập đủ thông tin, mật khẩu từ 6 ký tự.");
    return;
  }
  if(users.some(x => x.username === username)){
    toast("Tên tài khoản đã tồn tại.");
    return;
  }
  const user = {name, username, password, role};
  users.push(user); saveUsers(); currentUser = user;
  closeModal("registerModal");
  flash("Đăng ký thành công! Bắt đầu hải trình thôi.");
  enterApp();
}
function enterApp(){
  setSession(currentUser.username);
  location.href = fileHref(currentUser.role, "overview");
}
function logout(){
  setSession(null);
  flash("Bạn đã rời tàu (đăng xuất).");
  location.href = homeHref();
}
function buildSidebar(activeKey){
  const key = activeKey || currentPage;
  const links = roles[currentUser.role].links;
  const unread = getUnreadNotiCount();
  document.getElementById("sidebarLinks").innerHTML = links.map(([id, icon, label]) => {
    const badge = id === "notifications" && unread > 0 ? `<span class="nav-badge">${unread}</span>` : "";
    return `<button class="side-link ${id === key ? "active" : ""}" data-page="${id}" onclick="navigate('${id}')"><span>${icon}</span><span style="flex:1">${label}</span>${badge}</button>`;
  }).join("");
}
function getUnreadNotiCount(){
  try {
    if(!getSettings().notify || !currentUser) return 0;
    const list = typeof API !== "undefined"
      ? API.listSync("notifications")
      : (safeGet("geoatlas_db_notifications", null) || (typeof SEED !== "undefined" && SEED.notifications) || []);
    const read = safeGet("geoatlas_read_" + currentUser.username, []);
    return list.filter(n => n.status === "active" && (n.audience === "all" || n.audience === currentUser.role) && !read.includes(n.id)).length;
  } catch(e){ return 0; }
}
function navigate(page){
  const allowed = roles[currentUser.role].links.map(x => x[0]);
  if(!allowed.includes(page)){ toast("Bạn không có quyền truy cập mục này."); return; }
  persistState();
  location.href = fileHref(currentUser.role, page);
}
/* khởi động một trang sau đăng nhập: opts.role giới hạn vai trò, opts.tab chọn tab bản đồ */
function initAppPage(page, opts){
  opts = opts || {};
  applySettings();
  const name = getSession();
  currentUser = name === "guest" ? {username:"guest", name:"Khách thám hiểm", role:"guest"} : users.find(u => u.username === name && u.active !== false) || null;
  if(!currentUser){ flash("Vui lòng đăng nhập để tiếp tục."); location.href = homeHref(); return; }
  const allowed = roles[currentUser.role].links.some(l => l[0] === page);
  if(!allowed || (opts.role && currentUser.role !== opts.role)){
    flash("Bạn không có quyền truy cập mục này.");
    location.href = fileHref(currentUser.role, "overview");
    return;
  }
  loadState();
  currentPage = page;
  if(opts.tab) activeMapTab = opts.tab;
  const fileNow = location.pathname.replace(/\\/g, "/").split("/").pop();
  const activeKey = fileNow === "student-layers.html" ? "layers" : page;
  document.getElementById("app").classList.remove("hidden");
  document.getElementById("userName").textContent = currentUser.name;
  document.getElementById("userRole").textContent = roles[currentUser.role].label;
  document.getElementById("userAvatar").textContent = roles[currentUser.role].short;
  buildSidebar(activeKey);
  renderPage();
  const f = safeGet("geoatlas_flash", null);
  if(f){ safeSet("geoatlas_flash", null); toast(f); }
}

/* =================== GEOPAGE SHELL (tương thích các trang module mới) =================== */
const GeoPage = {
  async init(cfg){
    applySettings();
    if(cfg.title) document.title = cfg.title + " | GeoAtlas";
    if(cfg.public){
      const host = $("pageContent");
      if(!host) return;
      host.innerHTML = `<div class="auth-wrap"><div class="panel state-box"><div class="state-icon">🧭</div><p>Đang tải hải đồ...</p></div></div>`;
      try {
        host.innerHTML = await cfg.render();
        if(cfg.after) cfg.after();
      } catch(err){
        host.innerHTML = `<div class="auth-wrap"><div class="panel state-box"><div class="state-icon">⚠️</div><p>${escapeHTML(err.message || "Không thể tải trang.")}</p></div></div>`;
      }
      return;
    }

    const name = getSession();
    currentUser = name === "guest" ? {username:"guest", name:"Khách thám hiểm", role:"guest"} : users.find(u => u.username === name && u.active !== false) || null;
    if(!currentUser){
      flash("Vui lòng đăng nhập để tiếp tục.");
      go("login.html?next=" + encodeURIComponent(cfg.file || ""));
      return;
    }
    if(cfg.roles && !cfg.roles.includes(currentUser.role)){
      go("403.html");
      return;
    }
    if(typeof loadState === "function") loadState();

    const app = $("app");
    if(app && !$("appContent")){
      app.classList.remove("hidden");
      app.innerHTML = `
        <aside class="sidebar" id="sidebar">
          <div class="logo"><span class="logo-icon">🧭</span> GeoAtlas</div>
          <div class="sidebar-label">HẢI TRÌNH KHÁM PHÁ</div>
          <div id="sidebarLinks"></div>
          <div class="side-bottom">
            <button class="side-link" onclick="logout()">⚓ Rời tàu (Đăng xuất)</button>
          </div>
        </aside>
        <main class="main">
          <header class="topbar">
            <div class="topbar-left">
              <button class="mobile-menu" onclick="toggleSidebar()">☰</button>
              <input id="searchBox" class="search" placeholder="Tìm kiếm trên trang..." oninput="searchContent(this.value)">
            </div>
            <div class="user-chip">
              <div class="avatar" id="userAvatar"></div>
              <div><strong id="userName"></strong><br><small id="userRole" style="color:var(--muted)"></small></div>
            </div>
          </header>
          <div class="content" id="appContent"></div>
        </main>`;
    }
    if(!$("actionModal")){
      document.body.insertAdjacentHTML("beforeend", `
        <div class="modal" id="actionModal">
          <div class="modal-box" id="actionModalBox">
            <button class="modal-close" onclick="closeModal('actionModal')">✕</button>
            <div id="actionModalBody"></div>
          </div>
        </div>`);
    }

    $("userName").textContent = currentUser.name;
    $("userRole").textContent = roles[currentUser.role].label;
    $("userAvatar").textContent = roles[currentUser.role].short;

    const roleFiles = PAGE_FILES[currentUser.role] || {};
    const matchedKey = Object.keys(roleFiles).find(k => roleFiles[k] === cfg.file) || "";
    buildSidebar(matchedKey);

    window.renderPage = async function(){
      const content = $("appContent");
      content.innerHTML = `<div class="panel state-box"><div class="state-icon">🧭</div><p>Đang tải dữ liệu...</p></div>`;
      try {
        content.innerHTML = await cfg.render();
        if(cfg.after) cfg.after();
        buildSidebar(matchedKey);
      } catch(err){
        content.innerHTML = `<div class="panel state-box"><div class="state-icon">⚠️</div><h2>Đã xảy ra lỗi</h2><p>${escapeHTML(err.message || "Không thể tải dữ liệu.")}</p>
          <button class="btn btn-outline" style="margin-top:12px" onclick="renderPage()">Thử lại</button></div>`;
      }
    };
    await window.renderPage();

    const f = safeGet("geoatlas_flash", null);
    if(f){ safeSet("geoatlas_flash", null); toast(f); }
  }
};

/* =================== UI HELPERS =================== */
/* =================== UI HELPERS =================== */
function stat(label, value, note){
  return `<div class="stat"><div class="stat-label">${label}</div><div class="stat-value">${value}</div><div class="stat-note">${note}</div></div>`;
}
function panel(title, body, extra=""){
  return `<div class="panel"><div class="panel-head"><h2>${title}</h2>${extra}</div>${body}</div>`;
}
function lessonList(items){
  if(!items.length) return `<div class="panel"><p style="color:var(--muted)">Không tìm thấy bài học phù hợp.</p></div>`;
  return `<div class="grid">${items.map(l => {
    const idx = lessons.indexOf(l);
    return `<div class="card lesson-card" data-search="${escapeHTML(l.title + ' ' + l.topic + ' lớp ' + l.grade)}">
      <div class="lesson-cover cover-${l.grade}">${l.icon}</div>
      <div class="lesson-content">
        <span class="tag">${l.stage || ('LỚP ' + l.grade)} • LỚP ${l.grade}</span>
        <h3>${escapeHTML(l.title)}</h3>
        <p>${escapeHTML(l.desc)}</p>
        <button class="btn btn-small" onclick="openLesson(${idx})">Khám phá chặng →</button>
      </div>
    </div>`;
  }).join("")}</div>`;
}

/* =================== RENDER PAGES =================== */
function renderPage(){
  const content = document.getElementById("appContent");
  const role = currentUser.role;
  let html = "";

  if(currentPage === "overview"){
    if(role === "student"){
      const notesCount = Object.keys(safeGet("geoatlas_notes", {})).length;
      html = `<div class="welcome">
        <div><h1>Xin chào nhà thám hiểm, ${escapeHTML(currentUser.name)} 🧭</h1><p>Hải trình hôm nay đang chờ bạn giải mã các vùng đất mới.</p></div>
        <div style="display:flex;gap:10px;flex-wrap:wrap">
          <button class="btn btn-ocean" onclick="navigate('maps')">🗺️ Mở Hải đồ &amp; Quả cầu</button>
          <button class="btn" onclick="navigate('lessons')">📜 Tiếp tục chặng học →</button>
        </div>
      </div>
      <div class="stats">
        ${stat("Chặng đã mở","21 chặng","Chuẩn GDPT 2018 & TT 17/2025")}
        ${stat("Điểm trung bình","8.6","↑ 0.5 so với chặng trước")}
        ${stat("Ghi chú hải trình", notesCount + " bài","Lưu trong sổ tay cá nhân")}
        ${stat("Kho báu câu hỏi", questions.length + " câu","Giải thích chi tiết tức thì")}
      </div>
      <div class="dashboard-grid">
        <div>
          ${panel("Tiến độ chinh phục 3 khối lớp", `
            <div class="progress-row"><div class="progress-info"><span>Chặng 1 • Địa lí 10 (Đại cương)</span><b>80%</b></div><div class="progress"><span style="width:80%"></span></div></div>
            <div class="progress-row"><div class="progress-info"><span>Chặng 2 • Địa lí 11 (Thế giới)</span><b>60%</b></div><div class="progress"><span style="width:60%"></span></div></div>
            <div class="progress-row"><div class="progress-info"><span>Chặng 3 • Địa lí 12 (Việt Nam 2025)</span><b>45%</b></div><div class="progress"><span style="width:45%"></span></div></div>
          `)}
          ${panel("Chặng khám phá đề xuất", lessonList([lessons[15], lessons[0], lessons[8]]))}
        </div>
        <div>
          ${panel("Nhật ký hải trình", `
            <div class="activity"><div class="activity-icon">🗺️</div><div><p>Khám phá <b>34 tỉnh/thành sau sáp nhập 2025</b></p><small>Cập nhật Nghị quyết 202/2025/QH15</small></div></div>
            <div class="activity"><div class="activity-icon">🪙</div><div><p>Hoàn thành chặng trắc nghiệm đạt <b>9/10 xu vàng</b></p><small>Hôm qua • 20:15</small></div></div>
            <div class="activity"><div class="activity-icon">⛵</div><div><p>Thông báo: Ôn tập Địa lí Việt Nam</p><small>Hải trình cuối kỳ</small></div></div>
          `)}
          ${panel("La bàn nhiệm vụ sắp tới", `
            <p>🧭 Khám phá Quần đảo Hoàng Sa &amp; Trường Sa trên Hải đồ Việt Nam</p>
            <hr class="route-divider">
            <p>🌍 Xoay quả cầu 3D và phóng to vào Châu Á &amp; EU</p>
          `)}
        </div>
      </div>`;
    } else if(role === "teacher"){
      const totalStudents = classes.reduce((s,c) => s + c.count, 0);
      html = `<div class="welcome">
        <div><h1>Thuyền trưởng ${escapeHTML(currentUser.name)} ☸️</h1><p>Điều phối hải trình giảng dạy, lớp học và tiến độ từng buổi.</p></div>
        <button class="btn" onclick="openCreateLessonModal()">+ Tạo bài giảng mới</button>
      </div>
      <div class="stats">
        ${stat("Lớp đang phụ trách", classes.length + " lớp","Khối 10, 11 và 12")}
        ${stat("Tổng học sinh", totalStudents, "Đang theo học tích cực")}
        ${stat("Bài giảng chuẩn", lessons.length + " bài","Theo TT 17/2025/TT-BGDĐT")}
        ${stat("Điểm TB các lớp","8.1","↑ 0.4 học kỳ này")}
      </div>
      <div class="dashboard-grid">
        <div>
          ${panel("Tiến độ giảng dạy các lớp", classes.map(c => `
            <div class="progress-row">
              <div class="progress-info"><span>Lớp ${c.name} • ${escapeHTML(c.todayLesson)}</span><b>${c.progressPct}%</b></div>
              <div class="progress"><span style="width:${c.progressPct}%"></span></div>
            </div>
          `).join(""))}
          ${panel("Thao tác nhanh", `
            <div style="display:flex;gap:10px;flex-wrap:wrap">
              <button class="btn btn-small" onclick="navigate('classes')">👥 Xem danh sách học sinh từng lớp</button>
              <button class="btn btn-gold btn-small" onclick="navigate('reports')">📊 Cập nhật tiến độ buổi dạy</button>
              <button class="btn btn-outline btn-small" onclick="navigate('questions')">📝 Ngân hàng câu hỏi</button>
            </div>
          `)}
        </div>
        <div>
          ${panel("Lịch hải trình chuyên môn", `
            <div class="activity"><div class="activity-icon">📢</div><div><p>Họp tổ chuyên môn Địa lí (cập nhật 34 tỉnh/thành)</p><small>Thứ Sáu • 14:00</small></div></div>
            <div class="activity"><div class="activity-icon">📝</div><div><p>Chốt ma trận đề kiểm tra cuối kỳ GDPT 2018</p><small>Cuối tuần này</small></div></div>
          `)}
        </div>
      </div>`;
    } else if(role === "admin"){
      html = `<div class="welcome">
        <div><h1>Trung tâm quản trị GeoAtlas 🛡️</h1><p>Quản lý thuyền viên, kho báu nội dung và bảo mật hệ thống.</p></div>
        <button class="btn" onclick="navigate('users')">Quản lý tài khoản</button>
      </div>
      <div class="stats">
        ${stat("Tổng tài khoản", users.length, "Lưu trên localStorage")}
        ${stat("Bài học chuẩn", lessons.length, "Lớp 10, 11, 12")}
        ${stat("Lớp học hoạt động", classes.length, "Đang giảng dạy")}
        ${stat("Trạng thái hệ thống", "Ổn định", "Hoạt động bình thường")}
      </div>
      <div class="dashboard-grid">
        <div>
          ${panel("Nhật ký hệ thống", `
            <div class="activity"><div class="activity-icon">👥</div><div><p>Hiện có <b>${users.length}</b> tài khoản đang hoạt động</p><small>Thống kê thời gian thực</small></div></div>
            <div class="activity"><div class="activity-icon">📜</div><div><p>Kho bài học đã đồng bộ theo Thông tư 17/2025/TT-BGDĐT</p><small>21 chuyên đề THPT</small></div></div>
          `)}
        </div>
        <div>
          ${panel("Điều hướng nhanh", `
            <div style="display:flex;gap:10px;flex-wrap:wrap">
              <button class="btn btn-small" onclick="navigate('users')">Quản lý người dùng</button>
              <button class="btn btn-outline btn-small" onclick="navigate('system')">Cấu hình &amp; Thông báo</button>
            </div>
          `)}
        </div>
      </div>`;
    } else {
      html = `<div class="welcome">
        <div><h1>Chào mừng đến Hải trình GeoAtlas ⛵</h1><p>Trải nghiệm các bài học công khai và bản đồ kho báu tương tác.</p></div>
        <button class="btn" onclick="openRegister()">Đăng ký học ngay →</button>
      </div>
      ${lessonList([lessons[0], lessons[8], lessons[15]])}`;
    }
  }
  else if(currentPage === "lessons"){
    html = `<div class="welcome">
      <div>
        <h1>${role === "teacher" ? "Bài giảng Địa lí THPT" : "Kho bài học Địa lí (GDPT 2018)"}</h1>
        <p>Cập nhật đầy đủ chương trình Lớp 10, 11, 12 theo Thông tư 17/2025/TT-BGDĐT.</p>
      </div>
      ${role === "teacher" ? '<button class="btn" onclick="openCreateLessonModal()">+ Tạo bài giảng</button>' : ''}
    </div>
    <div class="panel">
      <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
        <span class="form-label" style="margin:0">Lọc chặng theo khối:</span>
        <button class="chip-btn active" onclick="filterLessons('all', this)">Tất cả (${lessons.length})</button>
        <button class="chip-btn" onclick="filterLessons('10', this)">Lớp 10 (${lessons.filter(l=>l.grade===10).length})</button>
        <button class="chip-btn" onclick="filterLessons('11', this)">Lớp 11 (${lessons.filter(l=>l.grade===11).length})</button>
        <button class="chip-btn" onclick="filterLessons('12', this)">Lớp 12 (${lessons.filter(l=>l.grade===12).length})</button>
      </div>
    </div>
    <div id="lessonList">${lessonList(lessons)}</div>`;
  }
  else if(currentPage === "practice"){
    const filteredQ = getFilteredQuestions();
    html = `<div class="welcome">
      <div><h1>Luyện tập chinh phục Kho báu 🪙</h1><p>Chọn đáp án để xem ngay giải thích chi tiết đúng/sai bên dưới mỗi câu hỏi.</p></div>
    </div>
    <div class="panel">
      <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
        <span class="form-label" style="margin:0">Chọn chặng luyện tập:</span>
        <button class="chip-btn ${quizGradeFilter==='all'?'active':''}" onclick="setQuizGrade('all')">Tất cả (${questions.length} câu)</button>
        <button class="chip-btn ${quizGradeFilter==='10'?'active':''}" onclick="setQuizGrade('10')">Lớp 10 (6 câu)</button>
        <button class="chip-btn ${quizGradeFilter==='11'?'active':''}" onclick="setQuizGrade('11')">Lớp 11 (6 câu)</button>
        <button class="chip-btn ${quizGradeFilter==='12'?'active':''}" onclick="setQuizGrade('12')">Lớp 12 (6 câu)</button>
      </div>
    </div>
    ${panel("Thử thách trắc nghiệm", quizSubmitted ? quizResult(filteredQ) : quizView(filteredQ))}`;
  }
  else if(currentPage === "maps"){
    html = `<div class="welcome">
      <div><h1>Hải đồ &amp; Quả cầu Địa lí 🗺️</h1><p>Khám phá 34 tỉnh/thành Việt Nam (2025), các quần đảo và Quả cầu Thế giới 3D xoay 360°.</p></div>
    </div>
    <div class="grid" style="margin-bottom:20px">
      <div class="card" style="border-color:${activeMapTab==='vn'?'var(--crimson)':'var(--border)'}">
        <div class="card-icon">🇻🇳</div>
        <h3>Bản đồ Việt Nam (2025)</h3>
        <p>Đầy đủ 34 đơn vị hành chính mới (28 tỉnh, 6 TP TW) và 8 đảo/quần đảo tiêu biểu.</p>
        <button class="btn btn-small ${activeMapTab==='vn'?'':'btn-outline'}" onclick="switchMapTab('vn')">Khám phá</button>
      </div>
      <div class="card" style="border-color:${activeMapTab==='world'?'var(--crimson)':'var(--border)'}">
        <div class="card-icon">🌍</div>
        <h3>Quả cầu Thế giới 3D</h3>
        <p>Kéo để xoay 360°, bấm vào 5 đại dương hoặc 7 châu lục để phóng to xem các quốc gia.</p>
        <button class="btn btn-small ${activeMapTab==='world'?'':'btn-outline'}" onclick="switchMapTab('world')">Khám phá</button>
      </div>
      <div class="card" style="border-color:${activeMapTab==='thematic'?'var(--crimson)':'var(--border)'}">
        <div class="card-icon">🧭</div>
        <h3>Bản đồ Chuyên đề</h3>
        <p>Hải đồ chuyên đề Khí hậu, Dân cư và 7 Vùng kinh tế - xã hội Việt Nam.</p>
        <button class="btn btn-small ${activeMapTab==='thematic'?'':'btn-outline'}" onclick="switchMapTab('thematic')">Khám phá</button>
      </div>
    </div>
    <div id="mapWorkspace"></div>`;
  }
  else if(currentPage === "ai"){
    html = `<div class="welcome"><div><h1>AI Trợ giảng Hải trình 🤖</h1><p>Giải đáp kiến thức Địa lí THPT và hướng dẫn kỹ năng Atlat, biểu đồ.</p></div></div>
    ${panel("Hỏi đáp cùng Trợ giảng AI", `
      <div class="notice">AI demo chạy trực tiếp trên trình duyệt với dữ liệu kiến thức Địa lí THPT (đã cập nhật 34 tỉnh/thành 2025).</div>
      <div id="chatMessages" style="min-height:150px;margin-bottom:16px">
        <div class="activity"><div class="activity-icon">🤖</div><p>Xin chào nhà thám hiểm! Bạn muốn hỏi về <b>34 tỉnh thành mới</b>, <b>khí hậu nhiệt đới</b>, hay <b>cách nhận xét biểu đồ</b>?</p></div>
      </div>
      <form onsubmit="askAI(event)" style="display:flex;gap:10px">
        <input class="form-control" id="aiQuestion" placeholder="Ví dụ: Vì sao Việt Nam có khí hậu nhiệt đới ẩm gió mùa?" style="margin:0">
        <button class="btn">Gửi câu hỏi</button>
      </form>
    `)}`;
  }
  else if(currentPage === "profile"){
    html = `<div class="welcome"><div><h1>Hồ sơ Thám hiểm 👤</h1><p>Quản lý thông tin tài khoản cá nhân.</p></div></div>
    ${panel("Thông tin tài khoản", `
      <label class="form-label">Họ và tên</label>
      <input class="form-control" id="profileName" value="${escapeHTML(currentUser.name)}">
      <label class="form-label">Tên tài khoản</label>
      <input class="form-control" value="${escapeHTML(currentUser.username)}" disabled>
      <label class="form-label">Vai trò</label>
      <input class="form-control" value="${roles[currentUser.role].label}" disabled>
      <button class="btn" onclick="saveProfile()">Lưu thay đổi</button>
    `)}`;
  }
  else if(currentPage === "classes"){
    html = `<div class="welcome">
      <div><h1>Quản lý Lớp học 👥</h1><p>Bấm "Xem lớp" để theo dõi danh sách học sinh, tiến độ học bài và điểm số.</p></div>
      <button class="btn" onclick="openCreateClassModal()">+ Tạo lớp học</button>
    </div>
    <div id="classList">${classTable()}</div>`;
  }
  else if(currentPage === "questions"){
    html = `<div class="welcome">
      <div><h1>Ngân hàng Câu hỏi 📝</h1><p>Quản lý câu hỏi trắc nghiệm và tự luận theo chương trình mới.</p></div>
      <button class="btn" onclick="openCreateQuestionModal()">+ Tạo câu hỏi</button>
    </div>
    ${panel("Danh sách câu hỏi giảng dạy", teacherQuestions.map((q, i) => `
      <div class="activity">
        <div class="activity-icon">${i+1}</div>
        <div style="flex:1"><p><b>${escapeHTML(q.q)}</b></p><small><span class="status">${escapeHTML(q.type)}</span></small></div>
      </div>
    `).join(""))}`;
  }
  else if(currentPage === "reports"){
    html = `<div class="welcome">
      <div><h1>Chấm điểm &amp; Tiến độ Giảng dạy 📊</h1><p>Theo dõi bài đã dạy hôm nay, bài tiếp theo và cập nhật tiến độ từng lớp.</p></div>
      <button class="btn btn-gold" onclick="toast('Đã xuất báo cáo tiến độ giảng dạy các lớp.')">📥 Xuất báo cáo</button>
    </div>
    ${panel("Tiến độ giảng dạy từng lớp", `
      <div class="table-wrap">
        <table>
          <tr>
            <th>Lớp</th>
            <th>Sĩ số</th>
            <th>Điểm TB</th>
            <th>Tiến độ giảng dạy (Hôm nay &amp; Buổi tiếp theo)</th>
            <th>Hoàn thành</th>
            <th>Cập nhật</th>
          </tr>
          ${classes.map((c, i) => `
            <tr>
              <td><b>${escapeHTML(c.name)}</b><br><small style="color:var(--muted)">Khối ${c.grade}</small></td>
              <td>${c.count} HS</td>
              <td><b style="color:var(--ocean)">${c.avg}</b></td>
              <td style="min-width:290px">
                <div style="margin-bottom:6px"><span class="status">Hôm nay:</span> ${escapeHTML(c.todayLesson)}</div>
                <div><span class="status status-warn">Tiếp theo:</span> ${escapeHTML(c.nextLesson)}</div>
              </td>
              <td style="min-width:130px">
                <div style="font-weight:700;margin-bottom:5px">${c.progressPct}%</div>
                <div class="progress"><span style="width:${c.progressPct}%"></span></div>
              </td>
              <td>
                <button class="btn btn-small btn-ocean" onclick="advanceClassLesson(${i})">✓ Sang buổi tiếp</button>
              </td>
            </tr>
          `).join("")}
        </table>
      </div>
    `)}`;
  }
  else if(currentPage === "users"){
    html = `<div class="welcome">
      <div><h1>Quản lý Người dùng 👥</h1><p>Danh sách tài khoản và phân quyền hệ thống.</p></div>
      <button class="btn" onclick="openCreateUserModal()">+ Thêm tài khoản</button>
    </div>
    <div id="userTable">${userTable()}</div>`;
  }
  else if(currentPage === "system"){
    const savedAnn = safeGet("geoatlas_announcement", "");
    html = `<div class="welcome"><div><h1>Quản lý Hệ thống ⚙️</h1><p>Cấu hình chung và gửi thông báo toàn hải trình.</p></div></div>
    ${panel("Thông báo toàn hệ thống", `
      <textarea class="form-control" id="announcement" placeholder="Nhập thông báo cho giáo viên và học sinh...">${escapeHTML(savedAnn)}</textarea>
      <button class="btn" onclick="sendAnnouncement()">Phát thông báo</button>
    `)}
    ${panel("Thống kê nhanh", `<p>Tổng tài khoản: <b>${users.length}</b></p><p style="margin-top:8px">Tổng bài học GDPT 2018/2025: <b>${lessons.length}</b></p>`)}`;
  }
  else if(currentPage === "security"){
    html = `<div class="welcome"><div><h1>Bảo mật &amp; Phân quyền 🔒</h1><p>Kiểm soát vai trò truy cập (RBAC) trên nền tảng.</p></div></div>
    ${panel("Ma trận vai trò hệ thống", `
      <p>🧭 <b>Student (Học sinh):</b> Kho bài học, luyện tập giải thích tức thì, bản đồ 34 tỉnh &amp; quả cầu 3D, AI trợ giảng.</p>
      <hr class="route-divider">
      <p>☸️ <b>Teacher (Giáo viên):</b> Soạn bài giảng, quản lý lớp &amp; xem chi tiết học sinh, tiến độ giảng dạy từng buổi.</p>
      <hr class="route-divider">
      <p>🛡️ <b>Admin (Quản trị viên):</b> Quản lý người dùng, phân quyền, nội dung và thông báo hệ thống.</p>
      <hr class="route-divider">
      <p>⛵ <b>Guest (Khách):</b> Trải nghiệm bài học mẫu và bản đồ tương tác.</p>
    `)}
    ${panel("Nhật ký phiên làm việc", `<p>Phiên đăng nhập hiện tại: <b>${new Date().toLocaleString("vi-VN")}</b></p>`)}`;
  }

  content.innerHTML = html;
  if(currentPage === "maps") renderMapWorkspace();
}
const __renderPageOriginal = renderPage;
renderPage = function(){ __renderPageOriginal(); persistState(); };

/* =================== LESSONS & NOTES =================== */
function openLesson(index){
  const l = lessons[index];
  const notes = safeGet("geoatlas_notes", {});
  const savedNote = notes[l.title] || "";
  document.getElementById("appContent").innerHTML = `
    <button class="btn btn-outline btn-small" onclick="navigate('lessons')">← Quay lại kho bài học</button>
    <div class="panel" style="margin-top:18px">
      <span class="tag">${l.stage || ('LỚP ' + l.grade)} • LỚP ${l.grade}</span>
      <h1 style="margin:14px 0 8px;color:var(--wood);font-size:28px">${escapeHTML(l.title)}</h1>
      <p style="color:var(--muted);margin-bottom:18px">${escapeHTML(l.desc)}</p>
      <div style="font-size:64px;margin:14px 0">${l.icon}</div>
      <h2>📜 Kiến thức trọng tâm chuẩn THPT</h2>
      <div style="background:var(--parchment-deep);padding:16px 20px;border-radius:12px;border-left:5px solid var(--gold);line-height:1.85;white-space:pre-line;margin:14px 0 22px">
        ${escapeHTML(l.summary || "Bài học giúp học sinh nắm vững bản chất địa lí và vận dụng giải thích thực tiễn.")}
      </div>
      <div class="notice">✍️ Sổ tay ghi chú cá nhân (tự động lưu vào trình duyệt)</div>
      <textarea class="form-control" id="lessonNote" rows="4" placeholder="Ghi lại từ khóa, số liệu hoặc ý chính của bài học...">${escapeHTML(savedNote)}</textarea>
      <div style="display:flex;gap:10px;flex-wrap:wrap">
        <button class="btn" onclick="saveNote('${escapeHTML(l.title).replace(/'/g,"\\'")}')">💾 Lưu ghi chú</button>
        <button class="btn btn-gold" onclick="toast('Đã đánh dấu chặng học yêu thích!')">⭐ Yêu thích</button>
      </div>
    </div>`;
}
function saveNote(title){
  const notes = safeGet("geoatlas_notes", {});
  notes[title] = document.getElementById("lessonNote").value;
  safeSet("geoatlas_notes", notes);
  toast("Đã lưu ghi chú vào sổ tay hải trình!");
}
function filterLessons(grade, btn){
  document.querySelectorAll(".chip-btn").forEach(b => b.classList.remove("active"));
  if(btn) btn.classList.add("active");
  const filtered = grade === "all" ? lessons : lessons.filter(l => String(l.grade) === grade);
  document.getElementById("lessonList").innerHTML = lessonList(filtered);
}
function searchContent(value){
  const q = value.toLowerCase();
  document.querySelectorAll("[data-search]").forEach(el => {
    el.style.display = el.dataset.search.toLowerCase().includes(q) ? "" : "none";
  });
}

/* =================== QUIZ WITH INSTANT EXPLANATION =================== */
function getFilteredQuestions(){
  return quizGradeFilter === "all" ? questions : questions.filter(q => String(q.grade) === quizGradeFilter);
}
function setQuizGrade(g){
  quizGradeFilter = g;
  quizIndex = 0;
  quizAnswers = {};
  quizSubmitted = false;
  renderPage();
}
function quizView(list){
  if(!list.length) return "<p>Chưa có câu hỏi.</p>";
  const q = list[quizIndex];
  const chosen = quizAnswers[quizIndex];
  const hasAnswered = chosen !== undefined;
  const isCorrect = hasAnswered && chosen === q.answer;

  return `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px">
      <span class="tag">Câu ${quizIndex+1} / ${list.length} • Lớp ${q.grade}</span>
      <span style="font-size:13px;color:var(--muted)">Đã trả lời: ${Object.keys(quizAnswers).length}/${list.length}</span>
    </div>
    <h3 style="margin:12px 0 18px;font-size:19px;line-height:1.5">${escapeHTML(q.q)}</h3>
    ${q.options.map((o, i) => {
      let cls = "quiz-option";
      if(hasAnswered){
        if(i === q.answer) cls += " correct";
        else if(i === chosen) cls += " wrong";
      }
      return `<button class="${cls}" onclick="selectAnswer(${i})" ${hasAnswered ? "disabled" : ""}>
        <b>${String.fromCharCode(65+i)}.</b> ${escapeHTML(o)}
        ${hasAnswered && i === q.answer ? ' <span style="float:right">✅ Đáp án đúng</span>' : ''}
        ${hasAnswered && i === chosen && i !== q.answer ? ' <span style="float:right">❌ Bạn chọn</span>' : ''}
      </button>`;
    }).join("")}
    ${hasAnswered ? `
      <div class="quiz-explain ${isCorrect ? 'is-correct' : 'is-wrong'}">
        <div style="font-weight:800;margin-bottom:6px;color:${isCorrect?'var(--emerald)':'var(--crimson)'}">
          ${isCorrect ? '🎉 Chính xác! Bạn đã mở được manh mối kho báu.' : '🧭 Chưa chính xác! Đáp án đúng là ' + String.fromCharCode(65 + q.answer) + '.'}
        </div>
        <div><b>Giải thích chi tiết:</b> ${escapeHTML(q.explain)}</div>
      </div>
    ` : `<p style="font-size:13px;color:var(--muted);margin-top:10px">💡 Chọn một đáp án để xem giải thích chi tiết ngay lập tức.</p>`}
    <div style="display:flex;justify-content:space-between;margin-top:20px;gap:10px">
      <button class="btn btn-outline" onclick="quizPrev()" ${quizIndex === 0 ? "disabled" : ""}>← Câu trước</button>
      <button class="btn" onclick="quizNext()" ${!hasAnswered ? "disabled" : ""}>${quizIndex === list.length - 1 ? "Xem tổng kết kho báu 🪙" : "Câu tiếp theo →"}</button>
    </div>`;
}
function selectAnswer(i){
  if(quizAnswers[quizIndex] !== undefined) return;
  quizAnswers[quizIndex] = i;
  renderPage();
}
function quizPrev(){ if(quizIndex > 0) quizIndex--; renderPage(); }
function quizNext(){
  const list = getFilteredQuestions();
  if(quizIndex < list.length - 1){ quizIndex++; renderPage(); }
  else { quizSubmitted = true; renderPage(); }
}
function quizResult(list){
  let score = 0;
  list.forEach((q, i) => { if(quizAnswers[i] === q.answer) score++; });
  return `
    <div style="text-align:center;padding:12px 0 20px">
      <div style="font-size:46px">🪙</div>
      <h2 style="color:var(--crimson);margin:8px 0">Hoàn thành chặng luyện tập: ${score}/${list.length} câu đúng</h2>
      <p style="color:var(--muted)">Tỉ lệ chính xác: <b>${Math.round(score/list.length*100)}%</b></p>
    </div>
    ${list.map((q, i) => `
      <div class="activity">
        <div class="activity-icon">${quizAnswers[i] === q.answer ? "✅" : "❌"}</div>
        <div>
          <p><b>Câu ${i+1}: ${escapeHTML(q.q)}</b></p>
          <p style="color:var(--emerald)">Đáp án đúng: ${String.fromCharCode(65+q.answer)}. ${escapeHTML(q.options[q.answer])}</p>
          <small>${escapeHTML(q.explain)}</small>
        </div>
      </div>
    `).join("")}
    <button class="btn" style="margin-top:16px" onclick="quizIndex=0;quizAnswers={};quizSubmitted=false;renderPage()">🔄 Luyện tập lại</button>`;
}
/* =================== AI TRỢ GIẢNG =================== */
function askAI(e){
  e.preventDefault();
  const input = document.getElementById("aiQuestion");
  const question = input.value.trim(); if(!question) return;
  const box = document.getElementById("chatMessages");
  box.innerHTML += `<div class="activity"><div class="activity-icon">👤</div><p>${escapeHTML(question)}</p></div>`;
  const qLower = question.toLowerCase();
  let answer = "Để giải tốt câu hỏi Địa lí, bạn hãy xác định từ khóa trọng tâm, liên hệ quy luật tự nhiên hoặc kinh tế - xã hội, sau đó kết hợp dẫn chứng từ Atlat hoặc số liệu thực tế.";
  if(qLower.includes("khí hậu")) answer = "Việt Nam có khí hậu nhiệt đới ẩm gió mùa do nằm trong vùng nội chí tuyến Bắc bán cầu, tiếp giáp Biển Đông rộng lớn và chịu tác động luân phiên của gió mùa Đông Bắc - gió mùa Tây Nam.";
  else if(qLower.includes("biểu đồ")) answer = "Mẹo nhận xét biểu đồ: (1) Nêu xu hướng chung cả giai đoạn; (2) Tính mức tăng/giảm tuyệt đối và tương đối (gấp mấy lần / %); (3) Chỉ ra cơ cấu hoặc sự chênh lệch nổi bật kèm số liệu cụ thể.";
  else if(qLower.includes("34") || qLower.includes("sáp nhập") || qLower.includes("tỉnh")) answer = "Theo Nghị quyết 202/2025/QH15 có hiệu lực từ 2025, Việt Nam có 34 đơn vị hành chính cấp tỉnh (28 tỉnh và 6 thành phố trực thuộc TW: Hà Nội, Hải Phòng, Huế, Đà Nẵng, TP.HCM, Cần Thơ). Bạn có thể bấm vào tab 'Bản đồ & Quả cầu 3D' để xem chi tiết từng tỉnh!";
  box.innerHTML += `<div class="activity"><div class="activity-icon">🤖</div><p>${answer}<br><small>Gợi ý học tập từ AI trợ giảng GeoAtlas.</small></p></div>`;
  input.value = "";
}

/* =================== PROFILE & TEACHER & ADMIN =================== */
function saveProfile(){
  const name = document.getElementById("profileName").value.trim();
  if(!name){ toast("Tên không được để trống."); return; }
  currentUser.name = name; saveUsers();
  document.getElementById("userName").textContent = name;
  toast("Đã cập nhật hồ sơ thành công.");
}

function classTable(){
  return `<div class="panel"><div class="table-wrap"><table>
    <tr><th>Tên lớp</th><th>Mã lớp</th><th>Khối</th><th>Sĩ số</th><th>Thao tác</th></tr>
    ${classes.map((c, i) => `
      <tr>
        <td><b>${escapeHTML(c.name)}</b></td>
        <td><span class="tag">${escapeHTML(c.code)}</span></td>
        <td>Lớp ${c.grade}</td>
        <td>${c.count} học sinh</td>
        <td>
          <button class="btn btn-ocean btn-small" onclick="openClassStudentsModal(${i})">👁️ Xem lớp</button>
          <button class="btn btn-outline btn-small" onclick="confirmDeleteClass(${i})">Xóa</button>
        </td>
      </tr>
    `).join("")}
  </table></div></div>`;
}

let activeClassIdx = 0;
let studentSearchQuery = "";
function openClassStudentsModal(idx){
  activeClassIdx = idx;
  studentSearchQuery = "";
  const box = document.getElementById("actionModalBox");
  box.classList.add("modal-wide");
  renderClassStudentsModalBody();
  document.getElementById("actionModal").classList.add("show");
}
function renderClassStudentsModalBody(){
  const c = classes[activeClassIdx];
  const filtered = c.students.filter(s =>
    s.name.toLowerCase().includes(studentSearchQuery.toLowerCase()) ||
    s.email.toLowerCase().includes(studentSearchQuery.toLowerCase())
  );
  document.getElementById("actionModalBody").innerHTML = `
    <h2>👥 Danh sách học sinh lớp ${escapeHTML(c.name)}</h2>
    <p>Mã lớp: <b>${escapeHTML(c.code)}</b> • Hiển thị ${filtered.length}/${c.students.length} hồ sơ tiêu biểu (Tổng sĩ số: ${c.count})</p>
    <input class="form-control" placeholder="🔍 Tìm kiếm học sinh theo họ tên hoặc email..." value="${escapeHTML(studentSearchQuery)}" oninput="studentSearchQuery=this.value;renderClassStudentsModalBody()">
    <div class="table-wrap">
      <table>
        <tr><th>Họ tên</th><th>Email</th><th>Tiến độ học bài</th><th>Điểm làm bài</th></tr>
        ${filtered.length ? filtered.map(s => `
          <tr>
            <td><b>${escapeHTML(s.name)}</b></td>
            <td style="color:var(--muted)">${escapeHTML(s.email)}</td>
            <td style="min-width:150px">
              <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:700;margin-bottom:4px">
                <span>${s.progress}%</span>
              </div>
              <div class="progress"><span style="width:${s.progress}%"></span></div>
            </td>
            <td><span class="status">${s.score.toFixed(1)}</span></td>
          </tr>
        `).join("") : `<tr><td colspan="4" style="text-align:center;color:var(--muted)">Không tìm thấy học sinh phù hợp.</td></tr>`}
      </table>
    </div>`;
}

function advanceClassLesson(i){
  const c = classes[i];
  const gradeLessons = lessons.filter(l => l.grade === c.grade);
  const nextIdx = gradeLessons.findIndex(l => c.nextLesson.includes(l.title));
  c.todayLesson = c.nextLesson;
  if(nextIdx >= 0 && nextIdx + 1 < gradeLessons.length){
    c.nextLesson = "Bài " + (lessons.indexOf(gradeLessons[nextIdx + 1]) + 1) + ": " + gradeLessons[nextIdx + 1].title;
  } else {
    c.nextLesson = "Ôn tập tổng hợp & Kiểm tra cuối chặng";
  }
  c.progressPct = Math.min(100, c.progressPct + 12);
  renderPage();
  toast(`Đã cập nhật tiến độ giảng dạy lớp ${c.name} sang buổi tiếp theo!`);
}

/* ---- IN-PAGE MODALS (NO PROMPT / CONFIRM / ALERT) ---- */
function openActionModal(html, wide=false){
  const box = document.getElementById("actionModalBox");
  box.classList.toggle("modal-wide", wide);
  document.getElementById("actionModalBody").innerHTML = html;
  document.getElementById("actionModal").classList.add("show");
}
function openCreateClassModal(){
  openActionModal(`
    <h2>+ Tạo lớp học mới</h2><p>Thêm lớp vào danh sách quản lý giảng dạy.</p>
    <label class="form-label">Tên lớp</label><input class="form-control" id="newClassName" placeholder="Ví dụ: 12A2">
    <label class="form-label">Khối lớp</label>
    <select class="form-control" id="newClassGrade"><option value="10">Lớp 10</option><option value="11">Lớp 11</option><option value="12">Lớp 12</option></select>
    <button class="btn" style="width:100%" onclick="submitCreateClass()">Tạo lớp</button>
  `);
}
function submitCreateClass(){
  const name = document.getElementById("newClassName").value.trim();
  const grade = Number(document.getElementById("newClassGrade").value);
  if(!name){ toast("Vui lòng nhập tên lớp."); return; }
  const code = "GEO" + Math.floor(100 + Math.random()*900);
  classes.push({name, code, grade, count:30, avg:8.0, todayLesson:"Buổi 1: Mở đầu chặng học", nextLesson:"Buổi 2: Chuyên đề trọng tâm", progressPct:10, students:[{name:"Học sinh mẫu", email:"hs@" + name.toLowerCase() + ".edu.vn", progress:50, score:8.0}]});
  closeModal("actionModal"); renderPage(); toast("Đã tạo lớp " + name);
}
function confirmDeleteClass(i){
  openActionModal(`
    <h2>Xác nhận xóa lớp</h2><p>Bạn có chắc muốn xóa lớp <b>${escapeHTML(classes[i].name)}</b> khỏi danh sách?</p>
    <div style="display:flex;gap:10px;justify-content:flex-end">
      <button class="btn btn-outline" onclick="closeModal('actionModal')">Hủy</button>
      <button class="btn" onclick="classes.splice(${i},1);closeModal('actionModal');renderPage();toast('Đã xóa lớp học.')">Xóa lớp</button>
    </div>
  `);
}

function openCreateLessonModal(){
  openActionModal(`
    <h2>+ Tạo bài giảng mới</h2><p>Thêm bài giảng vào kho học liệu THPT.</p>
    <label class="form-label">Tên bài giảng</label><input class="form-control" id="newLessonTitle" placeholder="Nhập tiêu đề bài giảng...">
    <label class="form-label">Khối lớp</label>
    <select class="form-control" id="newLessonGrade"><option value="10">Lớp 10</option><option value="11">Lớp 11</option><option value="12">Lớp 12</option></select>
    <label class="form-label">Tóm tắt ngắn</label><textarea class="form-control" id="newLessonDesc" placeholder="Mô tả nội dung chính..."></textarea>
    <button class="btn" style="width:100%" onclick="submitCreateLesson()">Lưu bài giảng</button>
  `);
}
function submitCreateLesson(){
  const title = document.getElementById("newLessonTitle").value.trim();
  const grade = Number(document.getElementById("newLessonGrade").value);
  const desc = document.getElementById("newLessonDesc").value.trim() || "Bài giảng do giáo viên biên soạn.";
  if(!title){ toast("Vui lòng nhập tên bài giảng."); return; }
  lessons.unshift({grade, stage:"Bài mới", title, topic:"Bài giảng giáo viên", icon:"📜", desc, summary:desc});
  closeModal("actionModal"); navigate("lessons"); toast("Đã tạo bài giảng mới!");
}

function openCreateQuestionModal(){
  openActionModal(`
    <h2>+ Thêm câu hỏi vào ngân hàng</h2><p>Soạn câu hỏi trắc nghiệm hoặc tự luận mới.</p>
    <label class="form-label">Nội dung câu hỏi</label><textarea class="form-control" id="newQuestionText" placeholder="Nhập câu hỏi..."></textarea>
    <label class="form-label">Loại câu hỏi</label>
    <select class="form-control" id="newQuestionType"><option value="Trắc nghiệm">Trắc nghiệm</option><option value="Tự luận">Tự luận</option></select>
    <button class="btn" style="width:100%" onclick="submitCreateQuestion()">Thêm câu hỏi</button>
  `);
}
function submitCreateQuestion(){
  const q = document.getElementById("newQuestionText").value.trim();
  const type = document.getElementById("newQuestionType").value;
  if(!q){ toast("Vui lòng nhập nội dung câu hỏi."); return; }
  teacherQuestions.unshift({q, type});
  closeModal("actionModal"); renderPage(); toast("Đã thêm câu hỏi mới!");
}

function userTable(){
  return `<div class="panel"><div class="table-wrap"><table>
    <tr><th>Họ tên</th><th>Tài khoản</th><th>Vai trò</th><th>Thao tác</th></tr>
    ${users.map((u, i) => `
      <tr>
        <td><b>${escapeHTML(u.name)}</b></td>
        <td>${escapeHTML(u.username)}</td>
        <td><span class="tag">${roles[u.role].label}</span></td>
        <td>
          <button class="btn btn-outline btn-small" onclick="openChangeRoleModal(${i})">Đổi quyền</button>
          <button class="btn btn-small" onclick="confirmDeleteUser(${i})">Xóa</button>
        </td>
      </tr>
    `).join("")}
  </table></div></div>`;
}
function openCreateUserModal(){
  openActionModal(`
    <h2>+ Thêm tài khoản mới</h2><p>Mật khẩu mặc định là 123456.</p>
    <label class="form-label">Họ và tên</label><input class="form-control" id="newUName" placeholder="Nguyễn Văn B">
    <label class="form-label">Tên tài khoản</label><input class="form-control" id="newUUser" placeholder="nguyenvanb">
    <label class="form-label">Vai trò</label>
    <select class="form-control" id="newURole"><option value="student">Học sinh</option><option value="teacher">Giáo viên</option><option value="admin">Quản trị viên</option></select>
    <button class="btn" style="width:100%" onclick="submitCreateUser()">Tạo tài khoản</button>
  `);
}
function submitCreateUser(){
  const name = document.getElementById("newUName").value.trim();
  const username = document.getElementById("newUUser").value.trim();
  const role = document.getElementById("newURole").value;
  if(!name || !username){ toast("Vui lòng nhập đủ thông tin."); return; }
  if(users.some(u => u.username === username)){ toast("Tài khoản đã tồn tại."); return; }
  users.push({name, username, password:"123456", role});
  saveUsers(); closeModal("actionModal"); renderPage(); toast("Đã tạo tài khoản mới.");
}
function openChangeRoleModal(i){
  if(users[i].username === currentUser.username){ toast("Không thể tự đổi quyền của tài khoản đang đăng nhập."); return; }
  openActionModal(`
    <h2>Đổi quyền tài khoản</h2><p>Chọn vai trò mới cho <b>${escapeHTML(users[i].name)}</b>.</p>
    <select class="form-control" id="editURole">
      <option value="student" ${users[i].role==='student'?'selected':''}>Học sinh</option>
      <option value="teacher" ${users[i].role==='teacher'?'selected':''}>Giáo viên</option>
      <option value="admin" ${users[i].role==='admin'?'selected':''}>Quản trị viên</option>
    </select>
    <button class="btn" style="width:100%" onclick="users[${i}].role=document.getElementById('editURole').value;saveUsers();closeModal('actionModal');renderPage();toast('Đã cập nhật phân quyền.')">Lưu phân quyền</button>
  `);
}
function confirmDeleteUser(i){
  if(users[i].username === currentUser.username){ toast("Không thể xóa tài khoản đang đăng nhập."); return; }
  openActionModal(`
    <h2>Xác nhận xóa tài khoản</h2><p>Bạn có chắc muốn xóa tài khoản <b>${escapeHTML(users[i].username)}</b>?</p>
    <div style="display:flex;gap:10px;justify-content:flex-end">
      <button class="btn btn-outline" onclick="closeModal('actionModal')">Hủy</button>
      <button class="btn" onclick="users.splice(${i},1);saveUsers();closeModal('actionModal');renderPage();toast('Đã xóa tài khoản.')">Xóa</button>
    </div>
  `);
}
function sendAnnouncement(){
  const value = document.getElementById("announcement").value.trim();
  if(!value){ toast("Vui lòng nhập nội dung thông báo."); return; }
  safeSet("geoatlas_announcement", value);
  toast("Đã lưu & phát thông báo toàn hệ thống!");
}
