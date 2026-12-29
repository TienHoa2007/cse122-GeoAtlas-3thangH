/* =========================================================================
   GEOATLAS CORE ENGINE — Unified App Shell, Gamification, UI Helpers & Views
   ========================================================================= */

/* =================== SAFE STORAGE & TEXT UTILITIES =================== */
function safeGet(key, fallback) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
  catch(e) { return fallback; }
}
function safeSet(key, val) {
  try {
    if (val === null || val === undefined) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(val));
  } catch(e) {}
}
function escapeHTML(s) {
  return String(s === null || s === undefined ? "" : s).replace(/[&<>"']/g, c => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  }[c]));
}
function normSearch(s) {
  return String(s || "")
    .trim().toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/\s+/g, " ");
}

/* =================== NAVIGATION & SETTINGS =================== */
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

function getSettings(){
  return Object.assign({theme:"light", fontSize:"normal", notify:true, reducedMotion:false}, safeGet("geoatlas_settings", {}));
}
function applySettings(){
  const s = getSettings();
  document.documentElement.setAttribute("data-theme", s.theme === "dark" ? "dark" : "light");
  document.documentElement.setAttribute("data-font", s.fontSize === "large" ? "large" : "normal");
  document.documentElement.setAttribute("data-motion", s.reducedMotion ? "reduced" : "normal");
  document.querySelectorAll("[data-theme-toggle]").forEach(btn => {
    btn.innerHTML = geoIcon(s.theme === "dark" ? "sun" : "moon");
    btn.setAttribute("aria-pressed", String(s.theme === "dark"));
    btn.title = s.theme === "dark" ? "Chuyển sang Chế độ Sáng" : "Chuyển sang Hải đồ Đêm (Tối)";
  });
  document.querySelectorAll("[data-motion-toggle]").forEach(btn => {
    btn.setAttribute("aria-pressed", String(!!s.reducedMotion));
    btn.title = s.reducedMotion ? "Bật lại chuyển động" : "Giảm chuyển động";
    btn.style.opacity = s.reducedMotion ? "0.65" : "1";
  });
}
function toggleTheme(){
  const s = getSettings();
  s.theme = s.theme === "dark" ? "light" : "dark";
  safeSet("geoatlas_settings", s);
  applySettings();
  toast(s.theme === "dark" ? "Đã bật chế độ Hải đồ Đêm." : "Đã chuyển sang Nhật ký Ban ngày.", "info");
}
function toggleMotion(){
  const s = getSettings();
  s.reducedMotion = !s.reducedMotion;
  safeSet("geoatlas_settings", s);
  applySettings();
  toast(s.reducedMotion ? "Đã bật chế độ giảm chuyển động." : "Đã bật lại hiệu ứng chuyển động.", "info");
}
function togglePassword(inputId, btn){
  const el = $(inputId);
  if(!el) return;
  const show = el.type === "password";
  el.type = show ? "text" : "password";
  if(btn) btn.textContent = show ? "🙈" : "👁️";
}
applySettings();

/* =================== THIN-STROKE SVG ICON SET =================== */
const GEO_ICONS = {
  compass:'<circle cx="12" cy="12" r="9"/><polygon points="16.2 7.8 14.1 14.1 7.8 16.2 9.9 9.9 16.2 7.8"/>',
  map:'<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14M15 6v14"/>',
  layers:'<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 12 9 5 9-5"/><path d="m3 16 9 5 9-5"/>',
  book:'<path d="M4 4h5a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H4z"/><path d="M20 4h-5a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h6z"/>',
  coins:'<circle cx="9" cy="9" r="6"/><path d="M15 9.3a6 6 0 1 1-5.7 5.7"/>',
  clipboard:'<rect x="5" y="4" width="14" height="18" rx="2"/><path d="M9 4a3 3 0 0 1 6 0M9 12h6M9 16h4"/>',
  sparkles:'<path d="m12 3 1.8 4.4 4.4 1.8-4.4 1.8L12 15.4 10.2 11 5.8 9.2l4.4-1.8z"/><path d="M18 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
  bell:'<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>',
  settings:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06-2.2 2.2-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21h-3v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06-2.2-2.2.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3v-3h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06 2.2-2.2.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3h3v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06 2.2 2.2-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21v3h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
  user:'<circle cx="12" cy="7" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16.5 5.5a3 3 0 0 1 0 5.8"/><path d="M18 14.5a5.5 5.5 0 0 1 3.5 5.5"/>',
  pin:'<path d="M12 21s-6-5.5-6-10a6 6 0 1 1 12 0c0 4.5-6 10-6 10z"/><circle cx="12" cy="11" r="2.2"/>',
  chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  shield:'<path d="M12 3 4 6v6c0 5 3.4 8.5 8 10 4.6-1.5 8-5 8-10V6l-8-3z"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon:'<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"/>',
  logout:'<path d="M9 4H5v16h4"/><path d="m15 8 4 4-4 4"/><path d="M19 12H9"/>',
  menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
  flame:'<path d="M12 21c3.9 0 6.5-2.6 6.5-6.1 0-2.5-1.4-4.6-3.1-6.3-.4 1.6-1.4 2.6-2.6 3.1.2-2.7-1-5.2-3.3-7.2.1 3.1-1.2 4.6-2.6 6.1-1.1 1.2-1.9 2.5-1.9 4.3C5.5 18.4 8.1 21 12 21z"/>',
  motion:'<path d="M2 12c2.5-4 5.5-4 8 0s5.5 4 8 0"/><path d="M2 17c2.5-4 5.5-4 8 0s5.5 4 8 0" opacity=".45"/>'
};
function geoIcon(name, cls = ""){
  const d = GEO_ICONS[name];
  if(!d) return "";
  return `<svg class="geo-ico ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
}

const LINK_ICON_MAP = {
  overview:"compass", lessons:"book", practice:"coins", maps:"map", layers:"layers",
  submissions:"clipboard", ai:"sparkles", notifications:"bell", settings:"settings",
  profile:"user", classes:"users", regions:"pin", mapbuild:"layers", questions:"clipboard",
  reports:"chart", users:"users", system:"settings", security:"shield"
};

/* =================== PERSISTENCE, FEEDBACK & FX =================== */
let BASE_LESSON_COUNT = null;
function persistState(){
  if(typeof lessons === "undefined" || BASE_LESSON_COUNT === null) return;
  safeSet("geoatlas_extra_lessons", lessons.slice(BASE_LESSON_COUNT));
  safeSet("geoatlas_classes", classes);
  safeSet("geoatlas_teacherQuestions", teacherQuestions);
}
function loadState(){
  if(typeof lessons === "undefined") return;
  if(BASE_LESSON_COUNT === null){
    BASE_LESSON_COUNT = lessons.length;
    safeGet("geoatlas_extra_lessons", []).forEach(l => lessons.push(l));
    classes = safeGet("geoatlas_classes", classes);
    teacherQuestions = safeGet("geoatlas_teacherQuestions", teacherQuestions);
  }
}
function saveUsers(){ safeSet("geoatlas_users", users); }

function inferToastTone(msg){
  const s = String(msg || "");
  if(/^Đã|thành công|hoàn thành|chính xác|chào mừng/i.test(s)) return "success";
  if(/không|chưa|lỗi|sai|thiếu|vui lòng|vô hiệu|trùng|cần ít nhất/i.test(s)) return "error";
  return "info";
}
function toast(msg, tone){
  let t = $("toast");
  if(!t){
    document.body.insertAdjacentHTML("beforeend", '<div class="toast" id="toast" role="status" aria-live="polite"></div>');
    t = $("toast");
  }
  t.dataset.tone = tone || inferToastTone(msg);
  t.innerHTML = `<span class="toast-dot" aria-hidden="true"></span><span>${escapeHTML(msg)}</span>`;
  t.classList.add("show");
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => t.classList.remove("show"), 3600);
}
function nudge(el){
  if(!el) return;
  el.classList.remove("nudge");
  void el.offsetWidth;
  el.classList.add("nudge");
}
function celebrate(count = 16){
  if(getSettings().reducedMotion) return;
  let layer = $("geo-fx-layer");
  if(!layer){
    layer = document.createElement("div");
    layer.id = "geo-fx-layer";
    layer.setAttribute("aria-hidden", "true");
    document.body.appendChild(layer);
  }
  const cx = window.innerWidth / 2, cy = window.innerHeight * 0.42;
  for(let i = 0; i < count; i++){
    const bit = document.createElement("i");
    bit.className = "fx-bit";
    bit.style.left = cx + "px";
    bit.style.top = cy + "px";
    bit.style.width = bit.style.height = (6 + Math.random() * 6) + "px";
    bit.style.setProperty("--dx", Math.round((Math.random() - 0.5) * 280) + "px");
    bit.style.setProperty("--dy", Math.round(-60 - Math.random() * 170) + "px");
    bit.style.setProperty("--rot", Math.round((Math.random() - 0.5) * 540) + "px");
    layer.appendChild(bit);
    setTimeout(() => bit.remove(), 1050);
  }
}

function emptyHTML(msg, actionHtml = ""){
  return `<div class="state-box">
    <div class="state-icon">🧭</div>
    <p>${msg}</p>
    ${actionHtml ? `<div class="chip-group state-actions">${actionHtml}</div>` : ""}
  </div>`;
}

/* =================== MODAL & SIDEBAR DRAWER CONTROLS =================== */
function openLogin(){ const m = $("loginModal"); if(m) m.classList.add("show"); }
function openRegister(){ const m = $("registerModal"); if(m) m.classList.add("show"); }
function closeModal(id){ const m = $(id); if(m) m.classList.remove("show"); }
function toggleSidebar(force){
  const sb = $("sidebar");
  const bd = $("sidebarBackdrop");
  if(!sb) return;
  const open = typeof force === "boolean" ? force : !sb.classList.contains("open");
  sb.classList.toggle("open", open);
  if(bd) bd.classList.toggle("show", open);
}
document.addEventListener("keydown", e => {
  if(e.key === "Escape"){
    document.querySelectorAll(".modal.show").forEach(m => m.classList.remove("show"));
    toggleSidebar(false);
  }
  if(e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName)){
    const s = $("searchBox");
    if(s){ e.preventDefault(); s.focus(); }
  }
});
document.addEventListener("click", e => {
  if(e.target && e.target.classList && e.target.classList.contains("modal")){
    e.target.classList.remove("show");
  }
});

/* =================== AUTH ACTIONS & DEMO ROLE SWITCHER =================== */
function quickLogin(u, p){
  if($("loginUser")) $("loginUser").value = u;
  if($("loginPass")) $("loginPass").value = p;
  login();
}
function loginGuest(){
  currentUser = {username:"guest", name:"Khách thám hiểm", role:"guest"};
  flash("Chào mừng bạn khám phá GeoAtlas với tư cách Khách!");
  enterApp();
}
function login(){
  const u = ($("loginUser") ? $("loginUser").value : "").trim();
  const p = $("loginPass") ? $("loginPass").value : "";
  const user = users.find(x => x.username === u && x.password === p);
  if(!user){ toast("Tên tài khoản hoặc mật khẩu không đúng.", "error"); nudge($("loginModal")); return; }
  if(user.active === false){ toast("Tài khoản đã bị vô hiệu hóa.", "error"); return; }
  currentUser = user;
  closeModal("loginModal");
  flash("Chào mừng " + user.name + " trở lại hải trình!");
  enterApp();
}
function register(){
  const name = $("regName").value.trim();
  const username = $("regUser").value.trim();
  const password = $("regPass").value;
  const role = $("regRole").value;
  if(!name || !username || password.length < 6){
    toast("Vui lòng nhập đủ thông tin, mật khẩu từ 6 ký tự.", "error");
    nudge($("registerModal"));
    return;
  }
  if(users.some(x => x.username === username)){
    toast("Tên tài khoản đã tồn tại.", "error");
    return;
  }
  const user = {name, username, password, role, email:username + "@geoatlas.edu.vn", active:true};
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
function switchDemoRole(username){
  if(!username) return;
  if(username === "guest"){
    setSession("guest");
    flash("Đã chuyển sang góc nhìn Khách thám hiểm.");
    location.href = fileHref("guest", "overview");
    return;
  }
  const u = users.find(x => x.username === username && x.active !== false);
  if(!u) return;
  setSession(u.username);
  flash("Đã chuyển vai trò sang " + u.name + " (" + roles[u.role].label + ").");
  location.href = fileHref(u.role, "overview");
}

/* =================== GAMIFICATION & 7-DAY CHART =================== */
function computeGeoGamification(){
  const notesCount = Object.keys(safeGet("geoatlas_notes", {})).length;
  const quizBest = Number(safeGet("geoatlas_quiz_best", 0)) || 0;
  const subs = (typeof API !== "undefined" ? API.listSync("submissions") : safeGet("geoatlas_db_submissions", [])) || [];
  const mySubs = currentUser ? subs.filter(s => s.username === currentUser.username).length : 0;
  const xp = 120 + notesCount * 25 + quizBest * 15 + mySubs * 40;
  const level = Math.floor(xp / 100) + 1;
  const pct = xp % 100;
  const ranks = ["Thủy thủ Tập sự", "Hoa tiêu Hải đồ", "Nhà Thám hiểm", "Thuyền trưởng Địa lí", "Đô đốc Tri thức"];
  const rank = ranks[Math.min(ranks.length - 1, level - 1)];
  return {streak: 5 + Math.min(9, notesCount + mySubs), xp, level, pct, rank, notesCount};
}

function renderActivityChart(items, unit = "phút"){
  const max = Math.max(10, ...items.map(x => x.val));
  return `<div class="chart-7d" role="img" aria-label="Biểu đồ hoạt động 7 ngày gần nhất">
    ${items.map(d => {
      const h = Math.max(8, Math.round((d.val / max) * 100));
      return `<div class="chart-col">
        <span class="chart-val">${d.val}${unit === "phút" ? "′" : ""}</span>
        <div class="chart-bar-track"><div class="chart-bar" style="height:${h}%"></div></div>
        <small>${escapeHTML(d.label)}</small>
      </div>`;
    }).join("")}
  </div>`;
}

/* =================== UNIFIED APP SHELL BUILDER =================== */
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

function getGroupedLinks(role){
  const all = (roles[role] && roles[role].links) || [];
  const byId = Object.fromEntries(all.map(x => [x[0], x]));
  const pick = ids => ids.map(id => byId[id]).filter(Boolean);
  if(role === "student"){
    return [
      {title:"Hải trình Học tập", items: pick(["overview","lessons","maps","layers"])},
      {title:"Luyện tập & Trợ giảng", items: pick(["practice","submissions","ai"])},
      {title:"Cá nhân", items: pick(["notifications","settings","profile"])}
    ];
  }
  if(role === "teacher"){
    return [
      {title:"Giảng dạy & Lớp học", items: pick(["overview","classes","reports"])},
      {title:"Dựng Học liệu Địa lí", items: pick(["lessons","regions","mapbuild","questions"])},
      {title:"Trợ lý & Cá nhân", items: pick(["ai","notifications","settings","profile"])}
    ];
  }
  if(role === "admin"){
    return [
      {title:"Quản trị Hệ thống", items: pick(["overview","users","lessons"])},
      {title:"Cấu hình & Bảo mật", items: pick(["system","security"])},
      {title:"Cá nhân", items: pick(["notifications","settings","profile"])}
    ];
  }
  return [{title:"Trải nghiệm Khách", items: all}];
}

function buildSidebar(activeKey){
  const key = activeKey || currentPage;
  const groups = getGroupedLinks(currentUser.role);
  const unread = getUnreadNotiCount();
  const host = $("sidebarLinks");
  if(!host) return;
  host.innerHTML = groups.map(g => `
    <div class="nav-group">
      <div class="nav-group-label">${escapeHTML(g.title)}</div>
      ${g.items.map(([id, emoji, label]) => {
        const badge = id === "notifications" && unread > 0 ? `<span class="nav-badge">${unread}</span>` : "";
        const ico = geoIcon(LINK_ICON_MAP[id] || "compass");
        return `<button type="button" class="side-link ${id === key ? "active" : ""}" data-page="${id}" onclick="navigate('${id}')">
          ${ico}
          <span class="side-link-text">${escapeHTML(label)}</span>
          ${badge}
        </button>`;
      }).join("")}
    </div>
  `).join("");
}

function openCaptainTip(){
  const tips = [
    {tag:"MẸO HẢI ĐỒ 2025", title:"Cách nhớ nhanh 6 Thành phố trực thuộc TW từ 2025", body:"Hãy nhớ theo trục Bắc → Nam dọc duyên hải: <b>Hà Nội – Hải Phòng</b> (ĐB sông Hồng) → <b>Huế – Đà Nẵng</b> (Miền Trung) → <b>TP. Hồ Chí Minh</b> (Đông Nam Bộ) → <b>Cần Thơ</b> (ĐB sông Cửu Long)."},
    {tag:"MẸO LỚP CHỒNG GIS", title:"Đọc quan hệ Địa hình – Khí hậu – Dân cư", body:"Mở mục <b>Lớp chồng bản đồ</b>, bật đồng thời 2 lớp <i>Độ cao địa hình</i> và <i>Mật độ dân số</i> rồi giảm độ trong suốt về ~55%: bạn sẽ thấy dân cư tập trung dày đặc ở đồng bằng thấp và thưa dần ở vùng núi cao."},
    {tag:"MẸO THI THPT", title:"Bí kíp nhận xét biểu đồ không sót ý", body:"Luôn kiểm tra đủ 3 bước: (1) Xu hướng chung cả giai đoạn, (2) Tính tốc độ tăng/giảm (gấp mấy lần hoặc cộng/trừ %), (3) Chỉ ra vùng/ngành dẫn đầu kèm số liệu gốc."}
  ];
  const pick = tips[Math.floor(Math.random() * tips.length)];
  openActionModal(`
    <span class="tag tag-gold mb-sm">✨ ${pick.tag}</span>
    <h2>🐦 Mẹo của Thuyền trưởng Atlas</h2>
    <p class="modal-sub">${pick.title}</p>
    <div class="notice">${pick.body}</div>
    <div class="modal-footer">
      <button type="button" class="btn btn-outline" onclick="openCaptainTip()">🎲 Xem mẹo khác</button>
      <button type="button" class="btn" onclick="closeModal('actionModal')">Đã hiểu!</button>
    </div>`);
}

function mountUnifiedShell(activeKey, pageTitle){
  const app = $("app");
  if(!app) return;
  app.classList.remove("hidden");
  const g = computeGeoGamification();
  const unread = getUnreadNotiCount();
  const s = getSettings();
  const roleLabel = roles[currentUser.role].label;
  const firstName = (currentUser.name || roleLabel).split(" ").filter(Boolean).slice(-1)[0];
  const initials = (currentUser.name || roles[currentUser.role].short)
    .split(" ").filter(Boolean).slice(-2).map(w => w[0]).join("").toUpperCase();
  const hasNoti = Boolean(PAGE_FILES[currentUser.role] && PAGE_FILES[currentUser.role].notifications);
  const logoSrc = ROOT + "assets/images/brand/logo-mark.svg";

  app.innerHTML = `
    <a class="skip-link" href="#appContent">Đến nội dung chính</a>
    <aside class="sidebar" id="sidebar" aria-label="Điều hướng chính">
      <div class="sidebar-head">
        <a href="${homeHref()}" class="logo">
          <img class="logo-img" src="${logoSrc}" alt="" width="34" height="34" />
          <span>GeoAtlas</span>
        </a>
        <button type="button" class="sidebar-close" onclick="toggleSidebar(false)" aria-label="Đóng menu">✕</button>
      </div>
      <nav class="sidebar-nav" id="sidebarLinks"></nav>
      <div class="side-bottom">
        <div class="side-goal-box">
          <div class="side-goal-row">
            <span>Mục tiêu hôm nay</span>
            <span class="tabular" style="color:var(--primary)">${g.pct}/100 XP</span>
          </div>
          <div class="side-goal-bar"><span style="width:${g.pct}%"></span></div>
          <small class="muted" style="display:block;margin-top:5px">${escapeHTML(g.rank)} · Lv.${g.level}</small>
        </div>
        <button type="button" class="side-link" onclick="logout()">
          ${geoIcon("logout")}
          <span class="side-link-text">Đăng xuất</span>
        </button>
      </div>
    </aside>
    <div class="sidebar-backdrop" id="sidebarBackdrop" onclick="toggleSidebar(false)"></div>

    <div class="main">
      <header class="topbar">
        <div class="topbar-left">
          <button type="button" class="mobile-menu" onclick="toggleSidebar()" aria-label="Mở menu điều hướng">${geoIcon("menu")}</button>
          <span class="topbar-title">${escapeHTML(pageTitle || "GeoAtlas")}</span>
          <div class="search-wrap">
            <input id="searchBox" class="search" type="search" placeholder="Tìm bài học, tỉnh thành..." oninput="searchContent(this.value)" aria-label="Tìm kiếm trên trang">
            <span class="search-kbd">/</span>
          </div>
        </div>

        <div class="topbar-right">
          ${currentUser.role === "student" ? `
            <div class="gamify-chips" title="Thành tích hải trình cá nhân">
              <span class="g-chip g-chip-gold tabular">🪙 ${g.xp} xu</span>
              <span class="g-chip g-chip-streak tabular">🔥 ${g.streak} ngày</span>
              <span class="g-chip g-chip-xp tabular">⭐ ${g.xp} XP</span>
              <span class="g-chip g-chip-lv tabular">Lv.${g.level}</span>
            </div>` : ""}

          <select class="role-switcher" aria-label="Đổi vai trò nhanh" onchange="switchDemoRole(this.value)">
            <option value="">Đổi vai trò…</option>
            <option value="student" ${currentUser.username==='student'?'selected':''}>🧭 Học sinh</option>
            <option value="teacher" ${currentUser.username==='teacher'?'selected':''}>☸️ Giáo viên</option>
            <option value="admin" ${currentUser.username==='admin'?'selected':''}>🛡️ Quản trị viên</option>
            <option value="guest" ${currentUser.role==='guest'?'selected':''}>⛵ Khách</option>
          </select>

          ${hasNoti ? `
            <button type="button" class="btn-icon" onclick="navigate('notifications')" title="Thông báo" aria-label="Thông báo" style="position:relative">
              ${geoIcon("bell")}
              ${unread > 0 ? `<span class="nav-badge" style="position:absolute;top:-4px;right:-4px">${unread}</span>` : ""}
            </button>` : ""}

          <button type="button" class="btn-icon" data-motion-toggle onclick="toggleMotion()" title="Giảm chuyển động" aria-label="Giảm chuyển động">
            ${geoIcon("motion")}
          </button>
          <button type="button" class="btn-icon" data-theme-toggle onclick="toggleTheme()" title="Đổi chế độ Sáng / Tối" aria-label="Đổi chế độ Sáng / Tối">
            ${geoIcon(s.theme === "dark" ? "sun" : "moon")}
          </button>

          <button type="button" class="user-chip" onclick="navigate('profile')" title="${escapeHTML(currentUser.name)} · ${escapeHTML(roleLabel)}">
            <span class="avatar" id="userAvatar">${escapeHTML(initials)}</span>
            <div style="text-align:left">
              <strong id="userName">Chào ${escapeHTML(firstName)}</strong>
            </div>
          </button>
        </div>
      </header>

      <div class="content" id="appContent"></div>

      <footer class="demo-bar" role="contentinfo">
        <span>🧭 <b>GeoAtlas Mock API</b> · Dữ liệu lưu trực tiếp trên trình duyệt này</span>
        <div class="demo-bar-actions">
          <button type="button" class="btn btn-outline btn-small" onclick="simulatePageError()">Thử trạng thái lỗi</button>
          <button type="button" class="btn btn-outline btn-small" onclick="confirmResetDemoData()">Khôi phục dữ liệu mẫu</button>
        </div>
      </footer>
    </div>`;

  if(!$("actionModal")){
    document.body.insertAdjacentHTML("beforeend", `
      <div class="modal" id="actionModal">
        <div class="modal-box" id="actionModalBox">
          <button type="button" class="modal-close" onclick="closeModal('actionModal')" aria-label="Đóng">✕</button>
          <div id="actionModalBody"></div>
        </div>
      </div>`);
  }

  buildSidebar(activeKey);
  applySettings();
}

function simulatePageError(){
  const host = $("appContent");
  if(!host) return;
  host.innerHTML = `
    <div class="state-box state-error">
      <div class="state-icon">⛈️</div>
      <h2 class="state-title">Hải đồ tạm thời gián đoạn kết nối</h2>
      <p>Đây là trạng thái lỗi mô phỏng để kiểm thử khả năng phục hồi giao diện. Dữ liệu cục bộ của bạn vẫn an toàn.</p>
      <div class="chip-group state-actions">
        <button type="button" class="btn btn-ocean" onclick="renderPage()">🔄 Tải lại trang</button>
        <button type="button" class="btn btn-outline" onclick="confirmResetDemoData()">↺ Khôi phục dữ liệu mẫu</button>
      </div>
    </div>`;
  toast("Đang hiển thị trạng thái lỗi mô phỏng.", "error");
}

function confirmResetDemoData(){
  openActionModal(`
    <h2>Khôi phục dữ liệu mẫu?</h2>
    <p class="modal-sub">Tất cả bài giảng tạo thêm, ghi chú, bài nộp, điểm chấm và thay đổi tài khoản trên trình duyệt này sẽ quay về trạng thái ban đầu.</p>
    <div class="modal-footer">
      <button type="button" class="btn btn-outline" onclick="closeModal('actionModal')">Hủy</button>
      <button type="button" class="btn" onclick="resetAllDemoData()">↺ Khôi phục ngay</button>
    </div>`);
}
function resetAllDemoData(){
  ["geoatlas_users","geoatlas_extra_lessons","geoatlas_classes","geoatlas_teacherQuestions",
   "geoatlas_notes","geoatlas_announcement","geoatlas_quiz_best"].forEach(k => safeSet(k, null));
  if(typeof API !== "undefined") API.resetAll();
  try {
    Object.keys(localStorage).filter(k => k.startsWith("geoatlas_db_") || k.startsWith("geoatlas_read_"))
      .forEach(k => localStorage.removeItem(k));
  } catch(e){}
  closeModal("actionModal");
  flash("Đã khôi phục toàn bộ dữ liệu mẫu GeoAtlas.");
  location.reload();
}

/* =================== ROUTING & PAGE INIT =================== */
function navigate(page){
  const allowed = roles[currentUser.role].links.map(x => x[0]);
  if(!allowed.includes(page)){ toast("Bạn không có quyền truy cập mục này.", "error"); return; }
  persistState();
  location.href = fileHref(currentUser.role, page);
}

function initAppPage(page, opts){
  opts = opts || {};
  applySettings();
  const name = getSession();
  currentUser = name === "guest"
    ? {username:"guest", name:"Khách thám hiểm", role:"guest"}
    : users.find(u => u.username === name && u.active !== false) || null;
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
  const linkMeta = roles[currentUser.role].links.find(l => l[0] === activeKey);
  mountUnifiedShell(activeKey, linkMeta ? linkMeta[2] : "GeoAtlas");
  renderPage();
  const f = safeGet("geoatlas_flash", null);
  if(f){ safeSet("geoatlas_flash", null); toast(f); }
}

const GeoPage = {
  async init(cfg){
    applySettings();
    if(cfg.title) document.title = cfg.title + " | GeoAtlas";
    if(cfg.public){
      const host = $("pageContent");
      if(!host) return;
      host.innerHTML = `<div class="auth-wrap"><div class="state-box"><div class="state-icon">🧭</div><p>Đang mở hải đồ...</p></div></div>`;
      try {
        host.innerHTML = await cfg.render();
        if(cfg.after) cfg.after();
        applySettings();
      } catch(err){
        host.innerHTML = `<div class="auth-wrap"><div class="state-box state-error"><div class="state-icon">⚠️</div><p>${escapeHTML(err.message || "Không thể tải trang.")}</p></div></div>`;
      }
      return;
    }

    const name = getSession();
    currentUser = name === "guest"
      ? {username:"guest", name:"Khách thám hiểm", role:"guest"}
      : users.find(u => u.username === name && u.active !== false) || null;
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

    const roleFiles = PAGE_FILES[currentUser.role] || {};
    const matchedKey = Object.keys(roleFiles).find(k => roleFiles[k] === cfg.file) || "";
    mountUnifiedShell(matchedKey, cfg.title || "GeoAtlas");

    window.renderPage = async function(){
      const content = $("appContent");
      content.innerHTML = `<div class="state-box"><div class="state-icon">🧭</div><p>Đang tải dữ liệu hải trình...</p></div>`;
      try {
        content.innerHTML = await cfg.render();
        if(cfg.after) cfg.after();
        buildSidebar(matchedKey);
      } catch(err){
        content.innerHTML = `<div class="state-box state-error"><div class="state-icon">⚠️</div><h2 class="state-title">Đã xảy ra lỗi</h2><p>${escapeHTML(err.message || "Không thể tải dữ liệu.")}</p>
          <div class="chip-group state-actions"><button type="button" class="btn btn-ocean" onclick="renderPage()">Thử lại</button></div></div>`;
      }
    };
    await window.renderPage();

    const f = safeGet("geoatlas_flash", null);
    if(f){ safeSet("geoatlas_flash", null); toast(f); }
  }
};

/* =================== UI CARD HELPERS =================== */
function stat(label, value, note){
  return `<div class="stat"><div class="stat-label">${label}</div><div class="stat-value">${value}</div><div class="stat-note">${note}</div></div>`;
}
function panel(title, body, extra = ""){
  return `<section class="panel"><div class="panel-head"><h2>${title}</h2>${extra}</div>${body}</section>`;
}
function lessonList(items){
  if(!items.length){
    return emptyHTML("Không tìm thấy chuyên đề nào khớp với bộ lọc hiện tại.",
      `<button type="button" class="btn btn-outline btn-small" onclick="filterLessons('all');if($('searchBox')){$('searchBox').value='';searchContent('');}">Xóa bộ lọc</button>`);
  }
  const notes = safeGet("geoatlas_notes", {});
  return `<div class="grid">${items.map(l => {
    const idx = lessons.indexOf(l);
    const hasNote = Boolean(notes[l.title] && notes[l.title].trim());
    return `<article class="card lesson-card" data-search="${escapeHTML(normSearch(l.title + ' ' + l.topic + ' lop ' + l.grade))}">
      <div class="lesson-cover cover-${l.grade}">
        <span>${l.icon}</span>
        ${hasNote ? `<span class="lesson-note-dot">✍️ Có ghi chú</span>` : ""}
      </div>
      <div class="lesson-content">
        <span class="tag ${l.grade===12?'tag-gold':''}">${escapeHTML(l.stage || ('Lớp ' + l.grade))} • LỚP ${l.grade}</span>
        <h3>${escapeHTML(l.title)}</h3>
        <p>${escapeHTML(l.desc)}</p>
        <button type="button" class="btn btn-ocean btn-small" onclick="openLesson(${idx})">Khám phá chặng →</button>
      </div>
    </article>`;
  }).join("")}</div>`;
}

/* =================== TEACHER GRADING & ASSIGNMENTS DATA HELPERS =================== */
function getApiRows(entity){
  if(typeof API !== "undefined") return API.listSync(entity);
  const raw = safeGet("geoatlas_db_" + entity, null);
  if(raw !== null) return raw;
  const seed = (typeof SEED !== "undefined" && SEED[entity]) ? JSON.parse(JSON.stringify(SEED[entity])) : [];
  safeSet("geoatlas_db_" + entity, seed);
  return seed;
}
function saveApiRows(entity, rows){
  safeSet("geoatlas_db_" + entity, rows);
}

let teacherReportsTab = "grading"; // 'grading' | 'progress'
let selectedSubId = null;
let aiGradeDraft = null;

function generateAIGradeSuggestion(sub, asg){
  const text = (sub.content || "").trim();
  const words = text.split(/\s+/).filter(Boolean).length;
  const norm = normSearch(text);
  const keyGroups = [
    {label:"Nhắc đúng 34 đơn vị / Nghị quyết 202/2025", hit:/34|202\/2025|sap nhap|6 thanh pho/.test(norm)},
    {label:"Có dẫn chứng địa danh / vùng cụ thể", hit:/ha noi|hai phong|hue|da nang|ho chi minh|tp\.?hcm|can tho|bach ma|dong bac|tay nam/.test(norm)},
    {label:"Có phân tích nguyên nhân / ý nghĩa", hit:/y nghia|vi|do|giup|tac dong|phan hoa|lien ket/.test(norm)}
  ];
  const hitCount = keyGroups.filter(k => k.hit).length;
  let score = 5.5 + hitCount * 1.1 + (words >= 45 ? 1.0 : words >= 25 ? 0.5 : 0);
  score = Math.min(9.5, Math.max(4.5, Math.round(score * 2) / 2));
  const reasons = [
    `Độ dài bài làm: ${words} từ (${words >= 40 ? "đạt yêu cầu lập luận" : "còn ngắn, nên bổ sung dẫn chứng"}).`,
    ...keyGroups.map(k => (k.hit ? "✅ " : "⚠️ Thiếu: ") + k.label)
  ];
  const feedback = hitCount >= 2
    ? `Bài làm nắm chắc kiến thức trọng tâm về "${asg ? asg.title : "chủ đề"}", có dẫn chứng địa lí cụ thể. Khuyến khích bổ sung thêm số liệu so sánh để đạt điểm tối đa.`
    : `Bài làm đã nêu ý cơ bản nhưng cần bổ sung thêm dẫn chứng địa danh, số liệu cập nhật 2025 và phân tích sâu hơn ý nghĩa địa lí.`;
  return {score, feedback, reasons};
}

function renderTeacherGradingSection(){
  const assignments = getApiRows("assignments").filter(a => a.status !== "archived");
  const submissions = getApiRows("submissions");
  if(!selectedSubId && submissions.length) selectedSubId = submissions[0].id;
  const activeSub = submissions.find(s => s.id === selectedSubId) || submissions[0] || null;
  const activeAsg = activeSub ? assignments.find(a => a.id === activeSub.assignmentId) : null;

  const listHTML = submissions.length ? submissions.map(s => {
    const a = assignments.find(x => x.id === s.assignmentId);
    const badge = s.status === "graded"
      ? `<span class="status">Đã chấm: ${s.score}/10</span>`
      : s.status === "returned"
        ? `<span class="status status-danger">Đã trả lại</span>`
        : `<span class="status status-warn">Chờ chấm</span>`;
    return `<button type="button" class="master-item ${activeSub && activeSub.id === s.id ? 'active' : ''}" onclick="selectedSubId=${s.id};aiGradeDraft=null;renderPage()">
      <div class="flex-between">${badge}<small class="muted tabular">${escapeHTML((s.submittedAt || "").slice(0, 10))}</small></div>
      <h4>${escapeHTML(s.studentName || s.username)}</h4>
      <p>${escapeHTML(a ? a.title : ("Bài tập #" + s.assignmentId))}</p>
    </button>`;
  }).join("") : emptyHTML("Chưa có bài nộp nào của học sinh.", `<button type="button" class="btn btn-ocean btn-small" onclick="openCreateAssignmentModal()">+ Giao bài tập đầu tiên</button>`);

  const detailHTML = activeSub ? `
    <div class="panel" style="margin:0">
      <div class="panel-head">
        <div>
          <span class="tag ${activeSub.status==='graded'?'tag-emerald':'tag-gold'}">${activeSub.status==='graded'?'Đã chấm & công bố':(activeSub.status==='returned'?'Yêu cầu làm lại':'Đang chờ giáo viên chấm')}</span>
          <h2 class="mt-sm">${escapeHTML(activeSub.studentName || activeSub.username)}</h2>
          <p class="muted">${escapeHTML(activeAsg ? activeAsg.title : "")} • Nộp lúc ${escapeHTML(activeSub.submittedAt || "—")}</p>
        </div>
        <button type="button" class="btn btn-gold btn-small" onclick="runAIGradeAssist(${activeSub.id})">✨ AI gợi ý chấm bài</button>
      </div>

      <div class="reader-summary" style="margin-top:8px">${escapeHTML(activeSub.content)}</div>

      ${aiGradeDraft && aiGradeDraft.subId === activeSub.id ? `
        <div class="ai-assist-box">
          <div class="flex-between">
            <h4>🤖 Gợi ý từ AI Trợ giảng (Minh bạch tiêu chí)</h4>
            <span class="tag tag-gold tabular">Đề xuất: ${aiGradeDraft.score}/10</span>
          </div>
          <p class="mb-sm"><b>Nhận xét đề xuất:</b> ${escapeHTML(aiGradeDraft.feedback)}</p>
          <details class="mb-sm">
            <summary style="cursor:pointer;font-weight:700;font-size:13px">Vì sao có kết quả này?</summary>
            <ul style="margin:8px 0 0 18px;font-size:13px;line-height:1.6">
              ${aiGradeDraft.reasons.map(r => `<li>${escapeHTML(r)}</li>`).join("")}
            </ul>
          </details>
          <div class="btn-group">
            <button type="button" class="btn btn-ocean btn-small" onclick="applyAIGradeDraft()">✓ Chấp nhận vào form chấm</button>
            <button type="button" class="btn btn-outline btn-small" onclick="aiGradeDraft=null;renderPage()">Bỏ qua</button>
          </div>
        </div>` : ""}

      <hr class="route-divider">
      <h3 class="mb-sm">📋 Chấm điểm &amp; Công bố phản hồi chính thức</h3>
      <div class="grid-2">
        <div>
          <label class="form-label" for="gradeScore">Điểm số (thang 10) *</label>
          <input class="form-control tabular" id="gradeScore" type="number" min="0" max="10" step="0.5" value="${activeSub.score !== null && activeSub.score !== undefined ? activeSub.score : ""}" placeholder="Ví dụ: 8.5">
        </div>
        <div>
          <label class="form-label" for="gradeStatus">Trạng thái xử lý</label>
          <select class="form-control" id="gradeStatus">
            <option value="graded" ${activeSub.status!=='returned'?'selected':''}>Công bố điểm &amp; phản hồi</option>
            <option value="returned" ${activeSub.status==='returned'?'selected':''}>Trả lại để học sinh sửa</option>
          </select>
        </div>
      </div>
      <label class="form-label" for="gradeFeedback">Nhận xét gửi học sinh *</label>
      <textarea class="form-control" id="gradeFeedback" rows="3" placeholder="Nhận xét điểm mạnh và nội dung cần bổ sung...">${escapeHTML(activeSub.feedback || "")}</textarea>
      <div class="btn-group">
        <button type="button" class="btn btn-ocean" onclick="submitTeacherGrade(${activeSub.id})">💾 Lưu &amp; Công bố kết quả</button>
      </div>
    </div>` : emptyHTML("Chọn một bài nộp bên trái để xem nội dung và chấm điểm.");

  return `
    <div class="panel">
      <div class="panel-head">
        <h2>📌 Danh sách bài tập đã giao (${assignments.length})</h2>
        <button type="button" class="btn btn-ocean btn-small" onclick="openCreateAssignmentModal()">+ Giao bài tập mới</button>
      </div>
      <div class="grid">
        ${assignments.map(a => {
          const count = submissions.filter(s => s.assignmentId === a.id).length;
          return `<div class="card">
            <div class="flex-between"><span class="tag tag-gold tabular">Hạn: ${escapeHTML(a.due)}</span><span class="status">${count} bài nộp</span></div>
            <h3>${escapeHTML(a.title)}</h3>
            <p>${escapeHTML(a.desc)}</p>
          </div>`;
        }).join("")}
      </div>
    </div>
    <div class="master-detail">
      <div class="master-col">${listHTML}</div>
      <div>${detailHTML}</div>
    </div>`;
}

function runAIGradeAssist(subId){
  const subs = getApiRows("submissions");
  const sub = subs.find(s => s.id === subId);
  if(!sub) return;
  const asg = getApiRows("assignments").find(a => a.id === sub.assignmentId);
  aiGradeDraft = Object.assign({subId}, generateAIGradeSuggestion(sub, asg));
  renderPage();
  toast("AI đã phân tích xong bài làm của học sinh.", "info");
}
function applyAIGradeDraft(){
  if(!aiGradeDraft) return;
  if($("gradeScore")) $("gradeScore").value = aiGradeDraft.score;
  if($("gradeFeedback")) $("gradeFeedback").value = aiGradeDraft.feedback;
  toast("Đã đưa điểm và nhận xét gợi ý vào biểu mẫu. Bạn có thể chỉnh sửa trước khi công bố.", "success");
}
function submitTeacherGrade(subId){
  const scoreVal = Number($("gradeScore").value);
  const status = $("gradeStatus").value;
  const feedback = $("gradeFeedback").value.trim();
  if(status === "graded" && (Number.isNaN(scoreVal) || scoreVal < 0 || scoreVal > 10)){
    toast("Vui lòng nhập điểm hợp lệ từ 0 đến 10.", "error");
    return;
  }
  if(!feedback){ toast("Vui lòng nhập nhận xét gửi học sinh.", "error"); return; }
  const subs = getApiRows("submissions");
  const idx = subs.findIndex(s => s.id === subId);
  if(idx >= 0){
    subs[idx] = Object.assign({}, subs[idx], {
      status,
      score: status === "graded" ? scoreVal : null,
      feedback,
      updatedAt: new Date().toISOString().slice(0, 19)
    });
    saveApiRows("submissions", subs);
  }
  aiGradeDraft = null;
  renderPage();
  toast(status === "graded" ? "Đã công bố điểm và phản hồi cho học sinh!" : "Đã trả bài để học sinh bổ sung.");
}
function openCreateAssignmentModal(){
  const nextWeek = new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10);
  openActionModal(`
    <h2>+ Giao bài tập Địa lí mới</h2>
    <p class="modal-sub">Bài tập sẽ hiển thị ngay trong mục Nộp bài &amp; Phản hồi của học sinh.</p>
    <label class="form-label" for="asgTitle">Tiêu đề bài tập *</label>
    <input class="form-control" id="asgTitle" placeholder="Ví dụ: Phân tích thế mạnh vùng Đông Nam Bộ sau 2025">
    <label class="form-label" for="asgDue">Hạn nộp *</label>
    <input class="form-control" id="asgDue" type="date" value="${nextWeek}">
    <label class="form-label" for="asgDesc">Yêu cầu chi tiết *</label>
    <textarea class="form-control" id="asgDesc" rows="3" placeholder="Nêu rõ tiêu chí, dẫn chứng địa danh hoặc số liệu cần trình bày..."></textarea>
    <div class="modal-footer">
      <button type="button" class="btn btn-outline" onclick="closeModal('actionModal')">Hủy</button>
      <button type="button" class="btn btn-ocean" onclick="submitCreateAssignment()">📌 Giao bài ngay</button>
    </div>`);
}
function submitCreateAssignment(){
  const title = $("asgTitle").value.trim();
  const due = $("asgDue").value;
  const desc = $("asgDesc").value.trim();
  if(!title || !due || !desc){ toast("Vui lòng điền đầy đủ tiêu đề, hạn nộp và yêu cầu.", "error"); return; }
  const rows = getApiRows("assignments");
  const id = rows.reduce((m, r) => Math.max(m, Number(r.id) || 0), 0) + 1;
  rows.unshift({id, title, due, desc, status:"active", createdAt:new Date().toISOString().slice(0, 19)});
  saveApiRows("assignments", rows);
  closeModal("actionModal");
  renderPage();
  toast("Đã giao bài tập mới cho lớp!");
}

/* =================== RENDER PAGES =================== */
function renderPage(){
  const content = $("appContent");
  if(!content) return;
  const role = currentUser.role;
  let html = "";

  if(currentPage === "overview"){
    const mascotSrc = ROOT + "assets/images/brand/mascot-captain.jpg";
    if(role === "student"){
      const g = computeGeoGamification();
      const subs = getApiRows("submissions").filter(s => s.username === currentUser.username);
      const graded = subs.filter(s => s.status === "graded");
      const avg = graded.length ? (graded.reduce((a, b) => a + Number(b.score), 0) / graded.length).toFixed(1) : "8.8";
      const weekData = [
        {label:"T2", val:20},{label:"T3", val:35},{label:"T4", val:15},
        {label:"T5", val:42},{label:"T6", val:28},{label:"T7", val:50},{label:"CN", val:30}
      ];
      html = `
        <div class="ga-dash-top">
          <section class="ga-hero-banner">
            <div class="ga-banner-copy">
              <span class="tag tag-lime">— Chào ${escapeHTML(currentUser.name)} · HẢI TRÌNH ĐỊA LÍ</span>
              <h1>Chinh phục Hải đồ 34 Tỉnh/Thành 2025</h1>
              <p>Lớp 12 · 15 phút · Bước 3/3 — Khám phá 6 TP trực thuộc Trung ương sau sáp nhập và tích lũy xu kho báu.</p>
              <div class="btn-group">
                <button type="button" class="btn btn-navy" onclick="navigate('maps')">Bắt đầu khám phá →</button>
                <button type="button" class="btn btn-outline" onclick="navigate('lessons')">Mở 21 chuyên đề</button>
              </div>
            </div>
            <div class="ga-banner-mascot">
              <img class="ga-mascot-img" src="${mascotSrc}" alt="Thuyền trưởng Hải Âu Atlas cầm la bàn vàng" />
              <button type="button" class="ga-tip-btn" onclick="openCaptainTip()">✨ Mẹo của Thuyền trưởng</button>
            </div>
          </section>

          <aside class="ga-goal-card">
            <div>
              <span class="muted tabular" style="font-size:13px;font-weight:700">15 phút · 100 Xu/ngày</span>
              <h3>Hải trình mỗi ngày</h3>
              <a href="javascript:void(0)" class="ga-goal-link" onclick="navigate('lessons')">Đã ghi chú ${g.notesCount}/21 chuyên đề →</a>
            </div>
            <div>
              <div class="flex-between mb-sm">
                <span class="muted" style="font-size:11.5px;font-weight:800;letter-spacing:.06em">MỤC TIÊU · ${g.xp} XU</span>
                <span class="tag tag-gold tabular">Lv.${g.level}</span>
              </div>
              <strong style="display:block;margin-bottom:8px">Rương Kho Báu Biển Đông</strong>
              <div class="progress"><span style="width:${g.pct}%"></span></div>
              <a href="javascript:void(0)" class="ga-goal-link mt-sm" onclick="navigate('practice')">Còn ${100 - g.pct} xu · Làm Quiz ngay →</a>
            </div>
          </aside>
        </div>

        <div class="ga-section-row">
          <h2>Bạn muốn khám phá gì hôm nay?</h2>
          <a href="javascript:void(0)" class="ga-goal-link" onclick="navigate('ai')">Hỏi AI Trợ giảng →</a>
        </div>

        <div class="ga-skill-grid">
          <button type="button" class="ga-skill-tile t-sky" onclick="navigate('maps')">
            <span class="ga-tile-ico">🗺️</span>
            <span><strong>Hải đồ 34 Tỉnh</strong><small>28 tỉnh · 6 TP TW · 8 đảo</small></span>
          </button>
          <button type="button" class="ga-skill-tile t-mint" onclick="navigate('layers')">
            <span class="ga-tile-ico">🧩</span>
            <span><strong>Lớp chồng GIS</strong><small>Bật/tắt 4 lớp dữ liệu</small></span>
          </button>
          <button type="button" class="ga-skill-tile t-violet" onclick="navigate('practice')">
            <span class="ga-tile-ico">🪙</span>
            <span><strong>Trắc nghiệm Kho báu</strong><small>${questions.length} câu · giải thích ngay</small></span>
          </button>
          <button type="button" class="ga-skill-tile t-gold" onclick="navigate('submissions')">
            <span class="ga-tile-ico">📝</span>
            <span><strong>Nộp bài &amp; Phản hồi</strong><small>Điểm TB hiện tại: ${avg}</small></span>
          </button>
        </div>

        <div class="ga-pill-strip">
          <button type="button" class="ga-pill" onclick="activeMapTab='world';navigate('maps')">🌍 Quả cầu 3D</button>
          <button type="button" class="ga-pill" onclick="navigate('lessons')">📜 21 Chuyên đề</button>
          <button type="button" class="ga-pill" onclick="navigate('ai')">🤖 AI Trợ giảng</button>
          <button type="button" class="ga-pill" onclick="navigate('notifications')">🔔 Thông báo</button>
          <button type="button" class="ga-pill" onclick="navigate('settings')">⚙️ Hải đồ Đêm</button>
          <button type="button" class="ga-pill" onclick="navigate('profile')">👤 Cấp bậc &amp; Hồ sơ</button>
        </div>

        <div class="dashboard-grid">
          <div>
            ${panel("🧭 Lộ trình chinh phục 3 khối lớp", `
              <div class="ga-voyage-rows">
                <div class="ga-voyage-row done">
                  <div class="ga-voyage-node">🌋</div>
                  <div class="ga-voyage-card">
                    <div style="flex:1;min-width:180px">
                      <span class="tag tag-emerald">Chặng 1 · Lớp 10 · 80%</span>
                      <h4 class="mt-sm">Địa lí Tự nhiên &amp; Đại cương</h4>
                      <div class="progress mt-sm"><span style="width:80%"></span></div>
                    </div>
                    <button type="button" class="btn btn-outline btn-small" onclick="openLesson(0)">Mở bài →</button>
                  </div>
                </div>
                <div class="ga-voyage-row current">
                  <div class="ga-voyage-node">⛵</div>
                  <div class="ga-voyage-card">
                    <div style="flex:1;min-width:180px">
                      <span class="tag">Chặng 2 · Lớp 11 · 60%</span>
                      <h4 class="mt-sm">Kinh tế - Xã hội Thế giới</h4>
                      <div class="progress mt-sm"><span style="width:60%"></span></div>
                    </div>
                    <button type="button" class="btn btn-small" onclick="openLesson(8)">Tiếp tục →</button>
                  </div>
                </div>
                <div class="ga-voyage-row">
                  <div class="ga-voyage-node">💎</div>
                  <div class="ga-voyage-card">
                    <div style="flex:1;min-width:180px">
                      <span class="tag tag-gold">Chặng 3 · Lớp 12 (2025) · 48%</span>
                      <h4 class="mt-sm">Địa lí Việt Nam 34 Tỉnh/Thành</h4>
                      <div class="progress mt-sm"><span style="width:48%"></span></div>
                    </div>
                    <button type="button" class="btn btn-gold btn-small" onclick="openLesson(15)">Khám phá →</button>
                  </div>
                </div>
              </div>
            `)}
          </div>
          <div>
            ${panel("📈 Nhịp học 7 ngày gần nhất", renderActivityChart(weekData, "phút"), '<span class="tag">220 phút</span>')}
            ${panel("📜 Nhật ký hải trình", `
              <div class="activity"><div class="activity-icon">🗺️</div><div class="activity-body"><p>Đồng bộ <b>34 tỉnh/thành sau sáp nhập 2025</b></p><small>Nghị quyết 202/2025/QH15</small></div></div>
              <div class="activity"><div class="activity-icon">📝</div><div class="activity-body"><p>Đã nộp <b>${subs.length} bài tập</b> · Điểm TB <b>${avg}/10</b></p><small>Bấm vào mục Nộp bài để xem nhận xét giáo viên</small></div></div>
            `)}
          </div>
        </div>`;
    } else if(role === "teacher"){
      const totalStudents = classes.reduce((s, c) => s + c.count, 0);
      const subs = getApiRows("submissions");
      const pendingSubs = subs.filter(s => s.status !== "graded").length;
      const gradedSubs = subs.filter(s => s.status === "graded");
      const avgSub = gradedSubs.length ? (gradedSubs.reduce((a, b) => a + Number(b.score), 0) / gradedSubs.length).toFixed(1) : "8.1";
      const classChart = classes.map(c => ({label:c.name, val:Math.round(c.avg * 10)}));
      html = `
        <section class="ga-hero-banner mb-md">
          <div class="ga-banner-copy">
            <span class="tag tag-lime">— Góc giáo viên · THUYỀN TRƯỞNG</span>
            <h1>Nhìn rõ tiến độ, hỗ trợ học sinh đúng lúc</h1>
            <p>Dựng bản đồ lớp chồng, giao bài theo hạn và chấm bài với trợ lý AI phân tích tiêu chí minh bạch.</p>
            <div class="btn-group">
              <button type="button" class="btn btn-outline" onclick="teacherReportsTab='grading';navigate('reports')">Chấm bài (${pendingSubs} chờ)</button>
              <button type="button" class="btn" onclick="openCreateAssignmentModal()">+ Giao bài mới</button>
              <button type="button" class="btn btn-gold" onclick="openCreateLessonModal()">+ Tạo bài giảng</button>
            </div>
          </div>
          <div class="ga-banner-mascot">
            <img class="ga-mascot-img" src="${mascotSrc}" alt="Thuyền trưởng Hải Âu Atlas" />
            <button type="button" class="ga-tip-btn" onclick="openCaptainTip()">✨ Mẹo của Thuyền trưởng</button>
          </div>
        </section>

        <div class="stats">
          ${stat("Học sinh phụ trách", totalStudents, "Trên " + classes.length + " lớp khối 10–12")}
          ${stat("Bài đã nộp", subs.length, pendingSubs + " bài đang chờ chấm")}
          ${stat("Điểm bài tập TB", avgSub, "Thang điểm 10")}
          ${stat("Kho bài giảng", lessons.length, "Chuẩn TT 17/2025/TT-BGDĐT")}
        </div>

        <div class="dashboard-grid">
          <div>
            ${panel("👥 Theo dõi tiến độ từng lớp", classes.map(c => `
              <div class="progress-row">
                <div class="progress-info">
                  <span><b>Lớp ${escapeHTML(c.name)}</b> · ${escapeHTML(c.todayLesson)}</span>
                  <b class="tabular">${c.progressPct}%</b>
                </div>
                <div class="progress"><span style="width:${c.progressPct}%"></span></div>
              </div>`).join(""), `<button type="button" class="btn btn-outline btn-small" onclick="teacherReportsTab='progress';navigate('reports')">Cập nhật buổi dạy →</button>`)}
            ${panel("⚡ Công cụ dựng học liệu nhanh", `
              <div class="ga-quick-grid">
                <button type="button" class="ga-quick-card" onclick="navigate('regions')"><strong>Vùng &amp; Địa danh <span>↗</span></strong><p>Thêm tọa độ, đặc điểm vùng miền hiển thị trên bản đồ HS.</p></button>
                <button type="button" class="ga-quick-card" onclick="navigate('mapbuild')"><strong>Dựng Lớp chồng <span>↗</span></strong><p>Tạo lớp Khí hậu, Địa hình, Kinh tế &amp; xem trước trực tiếp.</p></button>
                <button type="button" class="ga-quick-card" onclick="navigate('classes')"><strong>Sổ lớp học <span>↗</span></strong><p>Xem danh sách học sinh, tiến độ và điểm làm bài từng em.</p></button>
              </div>
            `)}
          </div>
          <div>
            ${panel("📈 Nhịp học &amp; Điểm TB các lớp (x10)", renderActivityChart(classChart, "điểm"))}
            ${panel("📅 Lịch chuyên môn", `
              <div class="activity"><div class="activity-icon">📢</div><div class="activity-body"><p>Họp tổ Địa lí cập nhật học liệu <b>34 tỉnh/thành 2025</b></p><small>Thứ Sáu · 14:00</small></div></div>
              <div class="activity"><div class="activity-icon">📝</div><div class="activity-body"><p>Chốt ma trận đề kiểm tra cuối kỳ GDPT 2018</p><small>Cuối tuần này</small></div></div>
            `)}
          </div>
        </div>`;
    } else if(role === "admin"){
      const subs = getApiRows("submissions");
      const regions = getApiRows("regions");
      const roleCounts = [
        {label:"Học sinh", val:users.filter(u => u.role === "student").length * 10},
        {label:"Giáo viên", val:users.filter(u => u.role === "teacher").length * 10},
        {label:"Admin", val:users.filter(u => u.role === "admin").length * 10},
        {label:"Lớp học", val:classes.length * 10},
        {label:"Vùng", val:regions.length * 5},
        {label:"Bài nộp", val:Math.max(10, subs.length * 10)},
        {label:"Bài học", val:lessons.length * 2}
      ];
      html = `
        <section class="ga-hero-banner mb-md">
          <div class="ga-banner-copy">
            <span class="tag tag-lime">— Quản trị · ĐIỀU HÀNH</span>
            <h1>Không gian vận hành GeoAtlas</h1>
            <p>Quản lý tài khoản đa vai trò, tổ chức kho chuyên đề GDPT 2018/2025 và giám sát bảo mật hệ thống.</p>
            <div class="btn-group">
              <button type="button" class="btn" onclick="navigate('users')">Quản lý tài khoản</button>
              <button type="button" class="btn btn-outline" onclick="navigate('system')">Cấu hình &amp; Thông báo</button>
            </div>
          </div>
          <div class="ga-banner-mascot">
            <img class="ga-mascot-img" src="${mascotSrc}" alt="Thuyền trưởng Hải Âu Atlas" />
            <button type="button" class="ga-tip-btn" onclick="openCaptainTip()">✨ Mẹo của Thuyền trưởng</button>
          </div>
        </section>

        ${panel("Truy cập nhanh", `
          <div class="ga-quick-grid">
            <button type="button" class="ga-quick-card" onclick="navigate('users')"><strong>Tài khoản &amp; Phân quyền <span>↗</span></strong><p>Tạo mới, đổi vai trò (HS/GV/Admin) hoặc vô hiệu hóa.</p></button>
            <button type="button" class="ga-quick-card" onclick="navigate('lessons')"><strong>Kho chuyên đề THPT <span>↗</span></strong><p>Theo dõi 21 bài học chuẩn GDPT 2018 &amp; 34 tỉnh 2025.</p></button>
            <button type="button" class="ga-quick-card" onclick="navigate('system')"><strong>Phát thông báo <span>↗</span></strong><p>Gửi thông báo tới toàn bộ giáo viên và học sinh.</p></button>
            <button type="button" class="ga-quick-card" onclick="navigate('security')"><strong>Bảo mật &amp; RBAC <span>↗</span></strong><p>Kiểm tra ma trận phân quyền và nhật ký phiên.</p></button>
            <button type="button" class="ga-quick-card" onclick="navigate('notifications')"><strong>Trung tâm Thông báo <span>↗</span></strong><p>Kiểm tra danh sách thông báo đang phát hành.</p></button>
            <button type="button" class="ga-quick-card" onclick="navigate('settings')"><strong>Cài đặt Giao diện <span>↗</span></strong><p>Tùy chỉnh Hải đồ Đêm, cỡ chữ và trợ năng.</p></button>
          </div>
        `, '<span class="tag">LocalStorage Mock API</span>')}

        <div class="stats">
          ${stat("Tài khoản", users.length, "Hoạt động: " + users.filter(u => u.active !== false).length)}
          ${stat("Chuyên đề THPT", lessons.length, "Lớp 10, 11 và 12")}
          ${stat("Vùng & Lớp học", regions.length + " / " + classes.length, "Vùng địa lí / Lớp")}
          ${stat("Bài đã nộp", subs.length, "Đồng bộ theo vai trò")}
        </div>

        ${panel("📊 Tổng quan phân bố thực thể", renderActivityChart(roleCounts, "chỉ số"))}`;
    } else {
      html = `
        <section class="ga-hero-banner mb-md">
          <div class="ga-banner-copy">
            <span class="tag tag-lime">— Trải nghiệm Khách · HẢI TRÌNH MẪU</span>
            <h1>Chào mừng lên tàu GeoAtlas!</h1>
            <p>Khám phá miễn phí Hải đồ 34 tỉnh/thành Việt Nam 2025, Quả cầu 3D xoay 360° và các chuyên đề Địa lí THPT.</p>
            <div class="btn-group">
              <a class="btn" href="register.html">Đăng ký miễn phí →</a>
              <button type="button" class="btn btn-outline" onclick="navigate('maps')">🗺️ Mở Hải đồ 34 tỉnh</button>
            </div>
          </div>
          <div class="ga-banner-mascot">
            <img class="ga-mascot-img" src="${mascotSrc}" alt="Thuyền trưởng Hải Âu Atlas" />
            <button type="button" class="ga-tip-btn" onclick="openCaptainTip()">✨ Mẹo của Thuyền trưởng</button>
          </div>
        </section>
        ${panel("📜 Chuyên đề công khai nổi bật", lessonList([lessons[15], lessons[0], lessons[8]]))}`;
    }
  }
  else if(currentPage === "lessons"){
    html = `
      <div class="welcome">
        <div>
          <h1>${role === "teacher" ? "Kho Bài giảng Địa lí THPT" : "Kho Bài học Địa lí (GDPT 2018/2025)"}</h1>
          <p>Đầy đủ 21 chuyên đề Lớp 10, 11, 12 chuẩn Thông tư 17/2025/TT-BGDĐT kèm Sổ tay ghi chú cá nhân.</p>
        </div>
        ${role === "teacher" ? '<button type="button" class="btn btn-ocean" onclick="openCreateLessonModal()">+ Tạo bài giảng mới</button>' : ''}
      </div>
      <div class="panel">
        <div class="toolbar" style="margin:0">
          <div class="chip-scroll">
            <button type="button" class="chip-btn active" onclick="filterLessons('all', this)">Tất cả (${lessons.length})</button>
            <button type="button" class="chip-btn" onclick="filterLessons('10', this)">🌋 Lớp 10 (${lessons.filter(l=>l.grade===10).length})</button>
            <button type="button" class="chip-btn" onclick="filterLessons('11', this)">⛵ Lớp 11 (${lessons.filter(l=>l.grade===11).length})</button>
            <button type="button" class="chip-btn" onclick="filterLessons('12', this)">💎 Lớp 12 (${lessons.filter(l=>l.grade===12).length})</button>
          </div>
          <span class="muted tabular">Gợi ý: bấm phím <b>/</b> để tìm nhanh</span>
        </div>
      </div>
      <div id="lessonList">${lessonList(lessons)}</div>`;
  }
  else if(currentPage === "practice"){
    const filteredQ = getFilteredQuestions();
    html = `
      <div class="welcome">
        <div>
          <h1>Luyện tập chinh phục Kho báu 🪙</h1>
          <p>Chọn đáp án để nhận giải thích tức thì và theo dõi tiến độ từng chặng câu hỏi.</p>
        </div>
        <div class="chip-scroll">
          <button type="button" class="chip-btn ${quizGradeFilter==='all'?'active':''}" onclick="setQuizGrade('all')">Tất cả (${questions.length})</button>
          <button type="button" class="chip-btn ${quizGradeFilter==='10'?'active':''}" onclick="setQuizGrade('10')">Lớp 10</button>
          <button type="button" class="chip-btn ${quizGradeFilter==='11'?'active':''}" onclick="setQuizGrade('11')">Lớp 11</button>
          <button type="button" class="chip-btn ${quizGradeFilter==='12'?'active':''}" onclick="setQuizGrade('12')">Lớp 12</button>
        </div>
      </div>
      ${panel("Thử thách trắc nghiệm có giải thích", quizSubmitted ? quizResult(filteredQ) : quizView(filteredQ))}`;
  }
  else if(currentPage === "maps"){
    html = `
      <div class="map-header-bar">
        <div>
          <h1>Hải đồ &amp; Quả cầu Địa lí 🗺️</h1>
          <p class="muted">34 tỉnh/thành Việt Nam (2025), Quả cầu 3D xoay 360° và Lớp chồng chuyên đề.</p>
        </div>
        <div class="segmented" role="tablist" aria-label="Chế độ bản đồ">
          <button type="button" role="tab" aria-selected="${activeMapTab==='vn'}" class="segmented-btn ${activeMapTab==='vn'?'active':''}" onclick="switchMapTab('vn')">🇻🇳 Việt Nam 34 tỉnh</button>
          <button type="button" role="tab" aria-selected="${activeMapTab==='world'}" class="segmented-btn ${activeMapTab==='world'?'active':''}" onclick="switchMapTab('world')">🌍 Quả cầu 3D</button>
          <button type="button" role="tab" aria-selected="${activeMapTab==='thematic'}" class="segmented-btn ${activeMapTab==='thematic'?'active':''}" onclick="switchMapTab('thematic')">🧩 Lớp chồng &amp; Chuyên đề</button>
        </div>
      </div>
      <div id="mapWorkspace"></div>`;
  }
  else if(currentPage === "ai"){
    const prompts = role === "teacher"
      ? ["Gợi ý hoạt động dạy 34 tỉnh thành 2025", "Cách hướng dẫn học sinh nhận xét biểu đồ", "Gợi ý câu hỏi thảo luận khí hậu Việt Nam"]
      : ["Việt Nam có bao nhiêu tỉnh thành từ 2025?", "Vì sao Việt Nam có khí hậu nhiệt đới ẩm gió mùa?", "Mẹo nhận xét biểu đồ Địa lí đạt điểm cao"];
    html = `
      <div class="welcome">
        <div>
          <h1>AI Trợ giảng Hải trình 🤖</h1>
          <p>Hỏi đáp nhanh kiến thức Địa lí THPT, sáp nhập hành chính 2025 và kỹ năng Atlat – biểu đồ.</p>
        </div>
      </div>
      ${panel("Hội thoại cùng Trợ giảng AI", `
        <div class="notice">✨ AI demo chạy tức thì trên trình duyệt với kho tri thức Địa lí THPT (đã cập nhật Nghị quyết 202/2025/QH15).</div>
        <div class="chat-shell">
          <div class="chip-scroll">
            ${prompts.map(p => `<button type="button" class="chip-btn" onclick="quickAskAI('${escapeHTML(p).replace(/'/g,"\\'")}')">💡 ${escapeHTML(p)}</button>`).join("")}
          </div>
          <div class="chat-messages" id="chatMessages" aria-live="polite">
            <div class="chat-row is-ai">
              <div class="activity-icon">🤖</div>
              <div class="chat-bubble">Xin chào <b>${escapeHTML(currentUser.name)}</b>! Bạn có thể chọn nhanh gợi ý bên trên hoặc đặt câu hỏi về <b>34 tỉnh thành mới 2025</b>, <b>khí hậu</b>, <b>các vùng kinh tế</b> hay <b>kỹ năng biểu đồ</b>.</div>
            </div>
          </div>
          <form class="chat-form" onsubmit="askAI(event)">
            <input class="form-control" id="aiQuestion" placeholder="Nhập câu hỏi Địa lí của bạn..." autocomplete="off">
            <button type="submit" class="btn btn-ocean">Gửi câu hỏi →</button>
          </form>
        </div>
      `)}`;
  }
  else if(currentPage === "profile"){
    const g = computeGeoGamification();
    html = `
      <div class="welcome"><div><h1>Hồ sơ Thám hiểm 👤</h1><p>Quản lý thông tin hiển thị và xem huy hiệu hải trình cá nhân.</p></div></div>
      <div class="dashboard-grid">
        ${panel("Thông tin tài khoản", `
          <label class="form-label" for="profileName">Họ và tên</label>
          <input class="form-control" id="profileName" value="${escapeHTML(currentUser.name)}">
          <label class="form-label">Tên tài khoản</label>
          <input class="form-control" value="${escapeHTML(currentUser.username)}" disabled>
          <label class="form-label">Vai trò</label>
          <input class="form-control" value="${escapeHTML(roles[currentUser.role].label)}" disabled>
          <button type="button" class="btn btn-ocean" onclick="saveProfile()">💾 Lưu thay đổi</button>
        `)}
        ${panel("Huy hiệu & Cấp bậc", `
          <div class="detail-head mb-md">
            <div class="detail-icon">⛵</div>
            <div>
              <h3>${escapeHTML(g.rank)}</h3>
              <span class="tag tag-gold tabular">Cấp ${g.level} • ${g.xp} Xu tri thức</span>
            </div>
          </div>
          <div class="progress-row">
            <div class="progress-info"><span>Tiến tới cấp tiếp theo</span><b class="tabular">${g.pct}%</b></div>
            <div class="progress"><span style="width:${g.pct}%"></span></div>
          </div>
          <p class="muted mt-sm">Mẹo: Lưu thêm ghi chú bài học, làm quiz và nộp bài tập để tăng cấp bậc Nhà thám hiểm.</p>
        `)}
      </div>`;
  }
  else if(currentPage === "classes"){
    html = `
      <div class="welcome">
        <div><h1>Quản lý Lớp học 👥</h1><p>Bấm "Xem lớp" để theo dõi danh sách học sinh, tiến độ bài học và điểm số từng em.</p></div>
        <button type="button" class="btn btn-ocean" onclick="openCreateClassModal()">+ Tạo lớp học</button>
      </div>
      <div id="classList">${classTable()}</div>`;
  }
  else if(currentPage === "questions"){
    html = `
      <div class="welcome">
        <div><h1>Ngân hàng Câu hỏi 📝</h1><p>Quản lý câu hỏi trắc nghiệm và tự luận bám sát chương trình GDPT 2018.</p></div>
        <button type="button" class="btn btn-ocean" onclick="openCreateQuestionModal()">+ Tạo câu hỏi</button>
      </div>
      ${panel("Danh sách câu hỏi giảng dạy (" + teacherQuestions.length + ")", teacherQuestions.map((q, i) => `
        <div class="activity" data-search="${escapeHTML(normSearch(q.q + ' ' + q.type))}">
          <div class="activity-icon tabular">${i+1}</div>
          <div class="activity-body">
            <p><b>${escapeHTML(q.q)}</b></p>
            <small><span class="status">${escapeHTML(q.type)}</span></small>
          </div>
        </div>`).join(""))}`;
  }
  else if(currentPage === "reports"){
    html = `
      <div class="welcome">
        <div>
          <h1>Giao bài, Chấm điểm &amp; Tiến độ 📊</h1>
          <p>Giao bài tập, chấm bài nộp với gợi ý AI minh bạch và theo dõi tiến độ từng lớp.</p>
        </div>
        <div class="segmented" role="tablist">
          <button type="button" class="segmented-btn ${teacherReportsTab==='grading'?'active':''}" onclick="teacherReportsTab='grading';renderPage()">📝 Giao &amp; Chấm bài</button>
          <button type="button" class="segmented-btn ${teacherReportsTab==='progress'?'active':''}" onclick="teacherReportsTab='progress';renderPage()">📊 Tiến độ lớp học</button>
        </div>
      </div>
      ${teacherReportsTab === "grading" ? renderTeacherGradingSection() : panel("Tiến độ giảng dạy từng lớp", `
        <div class="table-wrap">
          <table>
            <thead><tr>
              <th>Lớp</th><th>Sĩ số</th><th>Điểm TB</th>
              <th>Bài hôm nay &amp; Buổi tiếp theo</th><th>Hoàn thành</th><th>Thao tác</th>
            </tr></thead>
            <tbody>
            ${classes.map((c, i) => `
              <tr>
                <td><b>${escapeHTML(c.name)}</b><br><small class="muted">Khối ${c.grade}</small></td>
                <td class="tabular">${c.count} HS</td>
                <td class="tabular"><b style="color:var(--ocean-ink)">${c.avg}</b></td>
                <td style="min-width:260px">
                  <div class="mb-sm"><span class="status">Hôm nay</span> ${escapeHTML(c.todayLesson)}</div>
                  <div><span class="status status-warn">Tiếp theo</span> ${escapeHTML(c.nextLesson)}</div>
                </td>
                <td style="min-width:130px">
                  <div class="tabular" style="font-weight:700;margin-bottom:5px">${c.progressPct}%</div>
                  <div class="progress"><span style="width:${c.progressPct}%"></span></div>
                </td>
                <td><button type="button" class="btn btn-ocean btn-small" onclick="advanceClassLesson(${i})">✓ Sang buổi tiếp</button></td>
              </tr>`).join("")}
            </tbody>
          </table>
        </div>`, `<button type="button" class="btn btn-gold btn-small" onclick="toast('Đã xuất báo cáo tiến độ giảng dạy các lớp.')">📥 Xuất báo cáo</button>`)}`;
  }
  else if(currentPage === "users"){
    html = `
      <div class="welcome">
        <div><h1>Quản lý Tài khoản 👥</h1><p>Tạo tài khoản, phân quyền vai trò hoặc vô hiệu hóa khi cần thiết.</p></div>
        <button type="button" class="btn btn-ocean" onclick="openCreateUserModal()">+ Thêm tài khoản</button>
      </div>
      <div id="userTable">${userTable()}</div>`;
  }
  else if(currentPage === "system"){
    const savedAnn = safeGet("geoatlas_announcement", "");
    html = `
      <div class="welcome"><div><h1>Cấu hình &amp; Thông báo Hệ thống ⚙️</h1><p>Phát thông báo toàn hải trình và theo dõi tổng quan kho học liệu.</p></div></div>
      <div class="dashboard-grid">
        ${panel("📢 Phát thông báo toàn hệ thống", `
          <label class="form-label" for="annTitle">Tiêu đề thông báo</label>
          <input class="form-control" id="annTitle" placeholder="Ví dụ: Lịch ôn tập Địa lí 12 cuối kỳ">
          <label class="form-label" for="announcement">Nội dung chi tiết</label>
          <textarea class="form-control" id="announcement" rows="4" placeholder="Nhập thông báo gửi giáo viên và học sinh...">${escapeHTML(savedAnn)}</textarea>
          <button type="button" class="btn btn-ocean" onclick="sendAnnouncement()">📣 Phát thông báo</button>
        `)}
        ${panel("📊 Thông số cấu hình", `
          <p>Tổng tài khoản: <b class="tabular">${users.length}</b></p>
          <hr class="route-divider">
          <p>Tổng chuyên đề GDPT 2018/2025: <b class="tabular">${lessons.length}</b></p>
          <hr class="route-divider">
          <p>Đơn vị hành chính Việt Nam: <b class="tabular">34 tỉnh/thành (6 TP TW + 28 tỉnh)</b></p>
        `)}
      </div>`;
  }
  else if(currentPage === "security"){
    html = `
      <div class="welcome"><div><h1>Bảo mật &amp; Phân quyền RBAC 🔒</h1><p>Ma trận kiểm soát truy cập theo vai trò trên nền tảng GeoAtlas.</p></div></div>
      ${panel("Ma trận phân quyền vai trò", `
        <div class="table-wrap">
          <table>
            <thead><tr><th>Vai trò</th><th>Phạm vi chức năng được cấp phép</th><th>Trạng thái</th></tr></thead>
            <tbody>
              <tr><td><b>🧭 Học sinh</b></td><td>Kho 21 bài học + Sổ tay ghi chú, Quiz giải thích tức thì, Hải đồ 34 tỉnh &amp; Quả cầu 3D, Lớp chồng, Nộp bài, AI trợ giảng.</td><td><span class="status">Hoạt động</span></td></tr>
              <tr><td><b>☸️ Giáo viên</b></td><td>Quản lý lớp &amp; học sinh, CRUD Vùng/Địa danh &amp; Bản đồ lớp chồng, Soạn bài học, Giao &amp; Chấm bài (AI gợi ý), Ngân hàng câu hỏi.</td><td><span class="status">Hoạt động</span></td></tr>
              <tr><td><b>🛡️ Quản trị viên</b></td><td>Quản trị tài khoản &amp; phân quyền, Giám sát học liệu, Phát thông báo toàn hệ thống, Kiểm soát RBAC.</td><td><span class="status">Hoạt động</span></td></tr>
              <tr><td><b>⛵ Khách</b></td><td>Trang chủ tương tác, Xem bài học công khai và trải nghiệm Hải đồ mẫu.</td><td><span class="status status-info">Công khai</span></td></tr>
            </tbody>
          </table>
        </div>
      `)}
      ${panel("Nhật ký phiên làm việc", `<p>Tài khoản hiện tại: <b>${escapeHTML(currentUser.username)}</b> • Thời điểm truy cập: <b class="tabular">${new Date().toLocaleString("vi-VN")}</b></p>`)}`;
  }

  content.innerHTML = html;
  if(currentPage === "maps") renderMapWorkspace();
}
const __renderPageOriginal = renderPage;
renderPage = function(){ __renderPageOriginal(); persistState(); };

/* =================== LESSON READER VIEW (2-COLUMN STICKY NOTEBOOK) =================== */
function openLesson(index){
  const l = lessons[index];
  if(!l) return;
  const notes = safeGet("geoatlas_notes", {});
  const savedNote = notes[l.title] || "";
  const prevIdx = index > 0 ? index - 1 : -1;
  const nextIdx = index < lessons.length - 1 ? index + 1 : -1;
  const canMap = Boolean(PAGE_FILES[currentUser.role] && PAGE_FILES[currentUser.role].maps);
  const canQuiz = Boolean(PAGE_FILES[currentUser.role] && PAGE_FILES[currentUser.role].practice);

  $("appContent").innerHTML = `
    <div class="flex-between mb-md">
      <button type="button" class="btn btn-outline btn-small" onclick="navigate('lessons')">← Quay lại kho bài học</button>
      <div class="btn-group">
        ${prevIdx >= 0 ? `<button type="button" class="btn btn-outline btn-small" onclick="openLesson(${prevIdx})">← Bài trước</button>` : ""}
        ${nextIdx >= 0 ? `<button type="button" class="btn btn-ocean btn-small" onclick="openLesson(${nextIdx})">Bài tiếp →</button>` : ""}
      </div>
    </div>

    <div class="reader-layout">
      <article class="panel" style="margin:0">
        <div class="flex-between mb-sm">
          <span class="tag ${l.grade===12?'tag-gold':''}">${escapeHTML(l.stage || ('Lớp ' + l.grade))} • LỚP ${l.grade}</span>
          <span class="muted">${escapeHTML(l.topic || "Địa lí THPT")}</span>
        </div>
        <div class="detail-head mt-sm mb-md">
          <div class="detail-icon">${l.icon}</div>
          <div>
            <h1>${escapeHTML(l.title)}</h1>
            <p class="muted">${escapeHTML(l.desc)}</p>
          </div>
        </div>
        <h2>📜 Kiến thức trọng tâm chuẩn GDPT 2018/2025</h2>
        <div class="reader-summary">${escapeHTML(l.summary || "Bài học giúp học sinh nắm vững bản chất địa lí và vận dụng giải thích thực tiễn.")}</div>
        <div class="btn-group">
          ${canMap ? `<button type="button" class="btn btn-ocean btn-small" onclick="navigate('maps')">🗺️ Quan sát trên Hải đồ</button>` : ""}
          ${canQuiz ? `<button type="button" class="btn btn-gold btn-small" onclick="quizGradeFilter='${l.grade}';navigate('practice')">🪙 Luyện Quiz Lớp ${l.grade}</button>` : ""}
        </div>
      </article>

      <aside class="scroll-card notebook-sticky">
        <div class="flex-between mb-sm">
          <h3>✍️ Sổ tay Hải trình</h3>
          <span class="tag tag-emerald" id="noteSavedTag">${savedNote ? "Đã lưu" : "Sẵn sàng"}</span>
        </div>
        <p class="muted mb-sm" style="font-size:13px">Ghi lại từ khóa, số liệu 2025 hoặc ý chính của bài học (tự động lưu cục bộ).</p>
        <textarea class="form-control" id="lessonNote" rows="8" placeholder="Ví dụ: 6 thành phố trực thuộc TW từ 2025 gồm Hà Nội, Hải Phòng, Huế, Đà Nẵng, TP.HCM, Cần Thơ...">${escapeHTML(savedNote)}</textarea>
        <div class="btn-group">
          <button type="button" class="btn btn-ocean btn-small" onclick="saveNote('${escapeHTML(l.title).replace(/'/g,"\\'")}')">💾 Lưu ghi chú</button>
          <button type="button" class="btn btn-gold btn-small" onclick="toast('Đã đánh dấu chặng học yêu thích!')">⭐ Yêu thích</button>
        </div>
      </aside>
    </div>`;
}
function saveNote(title){
  const notes = safeGet("geoatlas_notes", {});
  notes[title] = $("lessonNote").value;
  safeSet("geoatlas_notes", notes);
  const tag = $("noteSavedTag");
  if(tag) tag.textContent = "Đã lưu lúc " + new Date().toLocaleTimeString("vi-VN", {hour:"2-digit", minute:"2-digit"});
  toast("Đã lưu ghi chú vào sổ tay hải trình (+25 xu tri thức)!");
}
function filterLessons(grade, btn){
  document.querySelectorAll(".chip-btn").forEach(b => b.classList.remove("active"));
  if(btn) btn.classList.add("active");
  const filtered = grade === "all" ? lessons : lessons.filter(l => String(l.grade) === grade);
  $("lessonList").innerHTML = lessonList(filtered);
}
function searchContent(value){
  const q = normSearch(value);
  document.querySelectorAll("[data-search]").forEach(el => {
    el.style.display = normSearch(el.dataset.search).includes(q) ? "" : "none";
  });
}

/* =================== QUIZ JOURNEY WITH INSTANT EXPLANATION =================== */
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
function jumpQuiz(idx){
  quizIndex = idx;
  renderPage();
}
function quizView(list){
  if(!list.length) return emptyHTML("Chưa có câu hỏi cho khối lớp này.");
  const q = list[quizIndex];
  const chosen = quizAnswers[quizIndex];
  const hasAnswered = chosen !== undefined;
  const isCorrect = hasAnswered && chosen === q.answer;

  const stepper = `<div class="quiz-stepper" aria-label="Tiến độ các câu hỏi">
    ${list.map((item, idx) => {
      const ans = quizAnswers[idx];
      let cls = "quiz-dot";
      if(idx === quizIndex) cls += " current";
      else if(ans !== undefined) cls += ans === item.answer ? " ok" : " bad";
      return `<button type="button" class="${cls}" onclick="jumpQuiz(${idx})" title="Câu ${idx+1}">${idx+1}</button>`;
    }).join("")}
  </div>`;

  return `
    ${stepper}
    <div class="flex-between mb-sm">
      <span class="tag tag-gold tabular">Câu ${quizIndex+1} / ${list.length} • Lớp ${q.grade}</span>
      <span class="muted tabular">Đã hoàn thành: <b>${Object.keys(quizAnswers).length}/${list.length}</b></span>
    </div>
    <h3 class="mb-md" style="font-size:18.5px;line-height:1.5">${escapeHTML(q.q)}</h3>
    ${q.options.map((o, i) => {
      let cls = "quiz-option";
      if(hasAnswered){
        if(i === q.answer) cls += " correct";
        else if(i === chosen) cls += " wrong";
      }
      return `<button type="button" class="${cls}" onclick="selectAnswer(${i})" ${hasAnswered ? "disabled" : ""}>
        <span><b>${String.fromCharCode(65+i)}.</b> ${escapeHTML(o)}</span>
        ${hasAnswered && i === q.answer ? '<span>✅ Đáp án đúng</span>' : ''}
        ${hasAnswered && i === chosen && i !== q.answer ? '<span>❌ Bạn chọn</span>' : ''}
      </button>`;
    }).join("")}
    ${hasAnswered ? `
      <div class="quiz-explain ${isCorrect ? 'is-correct' : 'is-wrong'}">
        <div style="font-weight:800;margin-bottom:6px">
          ${isCorrect ? '🎉 Chính xác! Bạn đã giải mã đúng chặng này.' : '🧭 Chưa chính xác! Đáp án đúng là ' + String.fromCharCode(65 + q.answer) + '.'}
        </div>
        <div><b>Giải thích chi tiết:</b> ${escapeHTML(q.explain)}</div>
      </div>` : `<p class="muted mt-sm" style="font-size:13px">💡 Chọn một đáp án để xem giải thích chi tiết ngay lập tức.</p>`}
    <div class="flex-between mt-md">
      <button type="button" class="btn btn-outline" onclick="quizPrev()" ${quizIndex === 0 ? "disabled" : ""}>← Câu trước</button>
      <button type="button" class="btn btn-ocean" onclick="quizNext()" ${!hasAnswered ? "disabled" : ""}>${quizIndex === list.length - 1 ? "Xem tổng kết kho báu 🪙" : "Câu tiếp theo →"}</button>
    </div>`;
}
function selectAnswer(i){
  if(quizAnswers[quizIndex] !== undefined) return;
  quizAnswers[quizIndex] = i;
  const list = getFilteredQuestions();
  if(list[quizIndex] && i === list[quizIndex].answer) celebrate(10);
  renderPage();
}
function quizPrev(){ if(quizIndex > 0) quizIndex--; renderPage(); }
function quizNext(){
  const list = getFilteredQuestions();
  if(quizIndex < list.length - 1){ quizIndex++; renderPage(); }
  else {
    quizSubmitted = true;
    const score = list.filter((q, i) => quizAnswers[i] === q.answer).length;
    if(score > Number(safeGet("geoatlas_quiz_best", 0))) safeSet("geoatlas_quiz_best", score);
    if(score >= Math.ceil(list.length * 0.6)) celebrate(22);
    renderPage();
  }
}
function quizResult(list){
  let score = 0;
  list.forEach((q, i) => { if(quizAnswers[i] === q.answer) score++; });
  const pct = Math.round((score / list.length) * 100);
  return `
    <div class="state-box mb-md">
      <div class="state-icon">${pct >= 70 ? "🏆" : "🧭"}</div>
      <h2 class="state-title tabular">Hoàn thành chặng luyện tập: ${score}/${list.length} câu đúng (${pct}%)</h2>
      <p>${pct >= 80 ? "Xuất sắc! Bạn đã nắm rất vững kiến thức Địa lí của chặng này." : "Hãy xem lại giải thích các câu sai bên dưới để củng cố kiến thức nhé."}</p>
      <div class="chip-group state-actions">
        <button type="button" class="btn btn-ocean" onclick="quizIndex=0;quizAnswers={};quizSubmitted=false;renderPage()">🔄 Luyện tập lại</button>
        <button type="button" class="btn btn-gold" onclick="navigate('maps')">🗺️ Đối chiếu trên Hải đồ</button>
      </div>
    </div>
    ${list.map((q, i) => `
      <div class="activity">
        <div class="activity-icon">${quizAnswers[i] === q.answer ? "✅" : "❌"}</div>
        <div class="activity-body">
          <p><b>Câu ${i+1}: ${escapeHTML(q.q)}</b></p>
          <p style="color:var(--emerald-ink)"><b>Đáp án đúng:</b> ${String.fromCharCode(65+q.answer)}. ${escapeHTML(q.options[q.answer])}</p>
          <small>${escapeHTML(q.explain)}</small>
        </div>
      </div>`).join("")}`;
}

/* =================== AI TUTOR CHAT =================== */
function quickAskAI(text){
  const input = $("aiQuestion");
  if(!input) return;
  input.value = text;
  askAI({preventDefault(){}});
}
function askAI(e){
  e.preventDefault();
  const input = $("aiQuestion");
  const question = input.value.trim();
  if(!question) return;
  const box = $("chatMessages");
  box.innerHTML += `<div class="chat-row is-user"><div class="activity-icon">👤</div><div class="chat-bubble">${escapeHTML(question)}</div></div>`;
  const qNorm = normSearch(question);
  let answer = "Để giải tốt câu hỏi Địa lí, hãy xác định từ khóa trọng tâm, liên hệ quy luật tự nhiên hoặc kinh tế – xã hội, rồi đối chiếu dẫn chứng trên Hải đồ hoặc Atlat.";
  if(qNorm.includes("khi hau")) answer = "Việt Nam có <b>khí hậu nhiệt đới ẩm gió mùa</b> do nằm trong vùng nội chí tuyến Bắc bán cầu, giáp Biển Đông rộng lớn và chịu tác động luân phiên của gió mùa Đông Bắc – gió mùa Tây Nam. Dãy Bạch Mã (16°B) là ranh giới phân hóa rõ hai miền khí hậu Bắc – Nam.";
  else if(qNorm.includes("bieu do")) answer = "<b>Mẹo nhận xét biểu đồ đạt điểm cao:</b><br>1) Nêu xu hướng chung cả giai đoạn (tăng/giảm liên tục hay biến động).<br>2) Tính mức tăng tuyệt đối (trừ) và tương đối (gấp mấy lần / tăng bao nhiêu %).<br>3) Chỉ ra tỉ trọng cao nhất – thấp nhất kèm số liệu cụ thể.";
  else if(qNorm.includes("34") || qNorm.includes("sap nhap") || qNorm.includes("tinh")) answer = "Theo <b>Nghị quyết 202/2025/QH15</b>, từ năm 2025 Việt Nam có <b>34 đơn vị hành chính cấp tỉnh</b> gồm 28 tỉnh và 6 thành phố trực thuộc Trung ương: <b>Hà Nội, Hải Phòng, Huế, Đà Nẵng, TP. Hồ Chí Minh và Cần Thơ</b>. Bạn có thể mở mục <b>Hải đồ &amp; Quả cầu 3D</b> để bấm xem từng địa phương!";
  else if(qNorm.includes("day") || qNorm.includes("hoat dong")) answer = "<b>Gợi ý hoạt động giảng dạy 15 phút:</b> Cho học sinh chia nhóm tra cứu 6 thành phố TW mới trên Hải đồ 34 tỉnh, bật đồng thời 2 lớp chồng <i>Khí hậu + Dân cư</i> để rút ra mối liên hệ phân bố dân cư – kinh tế, sau đó làm nhanh 5 câu Quiz đối chiếu.";
  box.innerHTML += `<div class="chat-row is-ai"><div class="activity-icon">🤖</div><div class="chat-bubble">${answer}</div></div>`;
  box.scrollTop = box.scrollHeight;
  input.value = "";
}

/* =================== PROFILE, CLASSES, USERS & MODALS =================== */
function saveProfile(){
  const name = $("profileName").value.trim();
  if(!name){ toast("Tên không được để trống.", "error"); return; }
  currentUser.name = name; saveUsers();
  if($("userName")) $("userName").textContent = name;
  toast("Đã cập nhật hồ sơ thành công.");
}

function classTable(){
  return `<div class="panel"><div class="table-wrap"><table>
    <thead><tr><th>Tên lớp</th><th>Mã lớp</th><th>Khối</th><th>Sĩ số</th><th>Điểm TB</th><th>Thao tác</th></tr></thead>
    <tbody>
    ${classes.map((c, i) => `
      <tr data-search="${escapeHTML(normSearch(c.name + ' ' + c.code + ' khoi ' + c.grade))}">
        <td><b>${escapeHTML(c.name)}</b></td>
        <td><span class="tag">${escapeHTML(c.code)}</span></td>
        <td>Lớp ${c.grade}</td>
        <td class="tabular">${c.count} học sinh</td>
        <td class="tabular"><b>${c.avg}</b></td>
        <td class="td-actions">
          <button type="button" class="btn btn-ocean btn-small" onclick="openClassStudentsModal(${i})">👁️ Xem lớp</button>
          <button type="button" class="btn btn-outline btn-small" onclick="confirmDeleteClass(${i})">Xóa</button>
        </td>
      </tr>`).join("")}
    </tbody>
  </table></div></div>`;
}

let activeClassIdx = 0;
let studentSearchQuery = "";
function openClassStudentsModal(idx){
  activeClassIdx = idx;
  studentSearchQuery = "";
  const box = $("actionModalBox");
  box.classList.add("modal-wide");
  renderClassStudentsModalBody();
  $("actionModal").classList.add("show");
}
function renderClassStudentsModalBody(){
  const c = classes[activeClassIdx];
  const q = normSearch(studentSearchQuery);
  const filtered = c.students.filter(s => normSearch(s.name + " " + s.email).includes(q));
  $("actionModalBody").innerHTML = `
    <h2>👥 Danh sách học sinh lớp ${escapeHTML(c.name)}</h2>
    <p class="modal-sub">Mã lớp: <b>${escapeHTML(c.code)}</b> • Hiển thị ${filtered.length}/${c.students.length} hồ sơ tiêu biểu (Tổng sĩ số: ${c.count})</p>
    <input class="form-control" placeholder="🔍 Tìm kiếm học sinh theo họ tên hoặc email..." value="${escapeHTML(studentSearchQuery)}" oninput="studentSearchQuery=this.value;renderClassStudentsModalBody()">
    <div class="table-wrap">
      <table>
        <thead><tr><th>Họ tên</th><th>Email</th><th>Tiến độ học bài</th><th>Điểm</th></tr></thead>
        <tbody>
        ${filtered.length ? filtered.map(s => `
          <tr>
            <td><b>${escapeHTML(s.name)}</b></td>
            <td class="muted">${escapeHTML(s.email)}</td>
            <td style="min-width:140px">
              <div class="tabular" style="font-size:12px;font-weight:700;margin-bottom:4px">${s.progress}%</div>
              <div class="progress"><span style="width:${s.progress}%"></span></div>
            </td>
            <td class="tabular"><span class="status">${s.score.toFixed(1)}</span></td>
          </tr>`).join("") : `<tr><td colspan="4" style="text-align:center" class="muted">Không tìm thấy học sinh phù hợp.</td></tr>`}
        </tbody>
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

function openActionModal(html, wide = false){
  const box = $("actionModalBox");
  box.classList.toggle("modal-wide", !!wide);
  $("actionModalBody").innerHTML = html;
  $("actionModal").classList.add("show");
}
function openCreateClassModal(){
  openActionModal(`
    <h2>+ Tạo lớp học mới</h2>
    <p class="modal-sub">Thêm lớp vào danh sách quản lý giảng dạy.</p>
    <label class="form-label" for="newClassName">Tên lớp *</label>
    <input class="form-control" id="newClassName" placeholder="Ví dụ: 12A2">
    <label class="form-label" for="newClassGrade">Khối lớp</label>
    <select class="form-control" id="newClassGrade"><option value="10">Lớp 10</option><option value="11">Lớp 11</option><option value="12">Lớp 12</option></select>
    <div class="modal-footer">
      <button type="button" class="btn btn-outline" onclick="closeModal('actionModal')">Hủy</button>
      <button type="button" class="btn btn-ocean" onclick="submitCreateClass()">Tạo lớp</button>
    </div>`);
}
function submitCreateClass(){
  const name = $("newClassName").value.trim();
  const grade = Number($("newClassGrade").value);
  if(!name){ toast("Vui lòng nhập tên lớp.", "error"); return; }
  const code = "GEO" + Math.floor(100 + Math.random()*900);
  classes.push({name, code, grade, count:30, avg:8.0, todayLesson:"Buổi 1: Mở đầu chặng học", nextLesson:"Buổi 2: Chuyên đề trọng tâm", progressPct:10, students:[{name:"Học sinh mẫu", email:"hs@" + name.toLowerCase() + ".edu.vn", progress:50, score:8.0}]});
  closeModal("actionModal"); renderPage(); toast("Đã tạo lớp " + name + ".");
}
function confirmDeleteClass(i){
  openActionModal(`
    <h2>Xác nhận xóa lớp?</h2>
    <p class="modal-sub">Bạn có chắc muốn xóa lớp <b>${escapeHTML(classes[i].name)}</b> khỏi danh sách?</p>
    <div class="modal-footer">
      <button type="button" class="btn btn-outline" onclick="closeModal('actionModal')">Hủy</button>
      <button type="button" class="btn" onclick="classes.splice(${i},1);closeModal('actionModal');renderPage();toast('Đã xóa lớp học.')">Xóa lớp</button>
    </div>`);
}

function openCreateLessonModal(){
  openActionModal(`
    <h2>+ Tạo bài giảng mới</h2>
    <p class="modal-sub">Thêm bài giảng vào kho học liệu THPT.</p>
    <label class="form-label" for="newLessonTitle">Tên bài giảng *</label>
    <input class="form-control" id="newLessonTitle" placeholder="Nhập tiêu đề bài giảng...">
    <label class="form-label" for="newLessonGrade">Khối lớp</label>
    <select class="form-control" id="newLessonGrade"><option value="10">Lớp 10</option><option value="11">Lớp 11</option><option value="12">Lớp 12</option></select>
    <label class="form-label" for="newLessonDesc">Tóm tắt ngắn</label>
    <textarea class="form-control" id="newLessonDesc" rows="3" placeholder="Mô tả nội dung chính..."></textarea>
    <div class="modal-footer">
      <button type="button" class="btn btn-outline" onclick="closeModal('actionModal')">Hủy</button>
      <button type="button" class="btn btn-ocean" onclick="submitCreateLesson()">Lưu bài giảng</button>
    </div>`);
}
function submitCreateLesson(){
  const title = $("newLessonTitle").value.trim();
  const grade = Number($("newLessonGrade").value);
  const desc = $("newLessonDesc").value.trim() || "Bài giảng do giáo viên biên soạn.";
  if(!title){ toast("Vui lòng nhập tên bài giảng.", "error"); return; }
  lessons.unshift({grade, stage:"Bài mới", title, topic:"Bài giảng giáo viên", icon:"📜", desc, summary:desc});
  closeModal("actionModal"); navigate("lessons"); toast("Đã tạo bài giảng mới!");
}

function openCreateQuestionModal(){
  openActionModal(`
    <h2>+ Thêm câu hỏi vào ngân hàng</h2>
    <p class="modal-sub">Soạn câu hỏi trắc nghiệm hoặc tự luận mới.</p>
    <label class="form-label" for="newQuestionText">Nội dung câu hỏi *</label>
    <textarea class="form-control" id="newQuestionText" rows="3" placeholder="Nhập câu hỏi..."></textarea>
    <label class="form-label" for="newQuestionType">Loại câu hỏi</label>
    <select class="form-control" id="newQuestionType"><option value="Trắc nghiệm">Trắc nghiệm</option><option value="Tự luận">Tự luận</option></select>
    <div class="modal-footer">
      <button type="button" class="btn btn-outline" onclick="closeModal('actionModal')">Hủy</button>
      <button type="button" class="btn btn-ocean" onclick="submitCreateQuestion()">Thêm câu hỏi</button>
    </div>`);
}
function submitCreateQuestion(){
  const q = $("newQuestionText").value.trim();
  const type = $("newQuestionType").value;
  if(!q){ toast("Vui lòng nhập nội dung câu hỏi.", "error"); return; }
  teacherQuestions.unshift({q, type});
  closeModal("actionModal"); renderPage(); toast("Đã thêm câu hỏi mới!");
}

function userTable(){
  return `<div class="panel"><div class="table-wrap"><table>
    <thead><tr><th>Họ tên</th><th>Tài khoản</th><th>Vai trò</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
    <tbody>
    ${users.map((u, i) => `
      <tr data-search="${escapeHTML(normSearch(u.name + ' ' + u.username + ' ' + roles[u.role].label))}">
        <td><b>${escapeHTML(u.name)}</b></td>
        <td class="muted">${escapeHTML(u.username)}</td>
        <td><span class="tag">${escapeHTML(roles[u.role].label)}</span></td>
        <td><span class="status ${u.active === false ? 'status-danger' : ''}">${u.active === false ? 'Vô hiệu hóa' : 'Hoạt động'}</span></td>
        <td class="td-actions">
          <button type="button" class="btn btn-outline btn-small" onclick="openChangeRoleModal(${i})">Đổi quyền</button>
          <button type="button" class="btn btn-outline btn-small" onclick="toggleUserActive(${i})">${u.active === false ? 'Kích hoạt' : 'Vô hiệu hóa'}</button>
          <button type="button" class="btn btn-small" onclick="confirmDeleteUser(${i})">Xóa</button>
        </td>
      </tr>`).join("")}
    </tbody>
  </table></div></div>`;
}
function toggleUserActive(i){
  if(users[i].username === currentUser.username){ toast("Không thể tự vô hiệu hóa tài khoản đang đăng nhập.", "error"); return; }
  users[i].active = users[i].active === false ? true : false;
  saveUsers(); renderPage();
  toast(users[i].active ? "Đã kích hoạt lại tài khoản." : "Đã vô hiệu hóa tài khoản.");
}
function openCreateUserModal(){
  openActionModal(`
    <h2>+ Thêm tài khoản mới</h2>
    <p class="modal-sub">Mật khẩu mặc định là 123456.</p>
    <label class="form-label" for="newUName">Họ và tên *</label>
    <input class="form-control" id="newUName" placeholder="Nguyễn Văn B">
    <label class="form-label" for="newUUser">Tên tài khoản *</label>
    <input class="form-control" id="newUUser" placeholder="nguyenvanb">
    <label class="form-label" for="newURole">Vai trò</label>
    <select class="form-control" id="newURole"><option value="student">Học sinh</option><option value="teacher">Giáo viên</option><option value="admin">Quản trị viên</option></select>
    <div class="modal-footer">
      <button type="button" class="btn btn-outline" onclick="closeModal('actionModal')">Hủy</button>
      <button type="button" class="btn btn-ocean" onclick="submitCreateUser()">Tạo tài khoản</button>
    </div>`);
}
function submitCreateUser(){
  const name = $("newUName").value.trim();
  const username = $("newUUser").value.trim();
  const role = $("newURole").value;
  if(!name || !username){ toast("Vui lòng nhập đủ thông tin.", "error"); return; }
  if(users.some(u => u.username === username)){ toast("Tài khoản đã tồn tại.", "error"); return; }
  users.push({name, username, password:"123456", role, active:true});
  saveUsers(); closeModal("actionModal"); renderPage(); toast("Đã tạo tài khoản mới.");
}
function openChangeRoleModal(i){
  if(users[i].username === currentUser.username){ toast("Không thể tự đổi quyền tài khoản đang đăng nhập.", "error"); return; }
  openActionModal(`
    <h2>Đổi quyền tài khoản</h2>
    <p class="modal-sub">Chọn vai trò mới cho <b>${escapeHTML(users[i].name)}</b>.</p>
    <select class="form-control" id="editURole">
      <option value="student" ${users[i].role==='student'?'selected':''}>Học sinh</option>
      <option value="teacher" ${users[i].role==='teacher'?'selected':''}>Giáo viên</option>
      <option value="admin" ${users[i].role==='admin'?'selected':''}>Quản trị viên</option>
    </select>
    <div class="modal-footer">
      <button type="button" class="btn btn-outline" onclick="closeModal('actionModal')">Hủy</button>
      <button type="button" class="btn btn-ocean" onclick="users[${i}].role=$('editURole').value;saveUsers();closeModal('actionModal');renderPage();toast('Đã cập nhật phân quyền.')">Lưu phân quyền</button>
    </div>`);
}
function confirmDeleteUser(i){
  if(users[i].username === currentUser.username){ toast("Không thể xóa tài khoản đang đăng nhập.", "error"); return; }
  openActionModal(`
    <h2>Xác nhận xóa tài khoản?</h2>
    <p class="modal-sub">Bạn có chắc muốn xóa tài khoản <b>${escapeHTML(users[i].username)}</b>?</p>
    <div class="modal-footer">
      <button type="button" class="btn btn-outline" onclick="closeModal('actionModal')">Hủy</button>
      <button type="button" class="btn" onclick="users.splice(${i},1);saveUsers();closeModal('actionModal');renderPage();toast('Đã xóa tài khoản.')">Xóa tài khoản</button>
    </div>`);
}
function sendAnnouncement(){
  const body = $("announcement").value.trim();
  const title = ($("annTitle") ? $("annTitle").value.trim() : "") || "Thông báo từ Quản trị viên GeoAtlas";
  if(!body){ toast("Vui lòng nhập nội dung thông báo.", "error"); return; }
  safeSet("geoatlas_announcement", body);
  const notis = getApiRows("notifications");
  const id = notis.reduce((m, r) => Math.max(m, Number(r.id) || 0), 0) + 1;
  notis.push({id, title, body, audience:"all", status:"active", createdAt:new Date().toISOString().slice(0, 19)});
  saveApiRows("notifications", notis);
  toast("Đã phát thông báo tới toàn bộ học sinh và giáo viên!");
}
