/* K-05 Bản đồ 34 tỉnh/thành và quả cầu 3D cho khách */
initAppPage("maps", {role:"guest", tab:"vn"});

// Chế độ chỉ đọc cho khách: chỉ xem bản đồ, không ghi dữ liệu.
window.GEOATLAS_GUEST_READ_ONLY = true;

// Chặn các thao tác ghi dữ liệu khi khách xem bản đồ.
(function guardGuestMapWrites(){
  const GUEST_WRITE_MESSAGE = "Bản đồ công khai: cần đăng nhập để thay đổi dữ liệu.";
  const WRITE_FUNCTIONS = [
    "persistState", "saveUsers", "saveNote", "saveProfile", "register",
    "submitCreateClass", "submitCreateLesson", "submitCreateQuestion", "submitCreateUser",
    "confirmDeleteClass", "confirmDeleteUser", "sendAnnouncement"
  ];
  WRITE_FUNCTIONS.forEach(function(name){
    if(typeof window[name] !== "function") return;
    const original = window[name];
    window[name] = function(){
      if(window.GEOATLAS_GUEST_READ_ONLY){
        if(typeof toast === "function") toast(GUEST_WRITE_MESSAGE);
        return;
      }
      return original.apply(this, arguments);
    };
  });
})();

// Các chế độ xem bản đồ mà khách được phép chuyển.
const GUEST_MAP_TABS = [
  {tab:"vn", label:"Bản đồ Việt Nam", title:"Bản đồ Việt Nam — 34 tỉnh/thành 🗺️",
   desc:"Khám phá 34 đơn vị hành chính sau sáp nhập 2025 và 8 đảo, quần đảo tiêu biểu."},
  {tab:"world", label:"Quả cầu 3D", title:"Quả cầu Thế giới 3D 🌍",
   desc:"Kéo để xoay 360°, bấm vào đại dương hoặc châu lục để xem các quốc gia."},
  {tab:"thematic", label:"Bản đồ chuyên đề", title:"Bản đồ chuyên đề 🧭",
   desc:"Xem hải đồ Khí hậu, Dân cư và 7 vùng kinh tế - xã hội Việt Nam."}
];

function guestMapTabInfo(tab){
  return GUEST_MAP_TABS.find(t => t.tab === tab) || GUEST_MAP_TABS[0];
}

function buildGuestMapTabbar(){
  const bar = document.createElement("div");
  bar.className = "panel";
  bar.id = "guestMapTabs";
  bar.setAttribute("role", "tablist");
  bar.setAttribute("aria-label", "Chọn chế độ xem bản đồ");
  bar.innerHTML = GUEST_MAP_TABS.map(t => `
    <button type="button" class="chip-btn" role="tab" data-guest-map-tab="${t.tab}"
      aria-selected="false" aria-controls="mapWorkspace">${t.label}</button>
  `).join(" ");
  return bar;
}

function syncGuestMapTabbar(){
  const bar = document.getElementById("guestMapTabs");
  if(!bar) return;
  bar.querySelectorAll("[data-guest-map-tab]").forEach(btn => {
    const on = btn.dataset.guestMapTab === activeMapTab;
    btn.classList.toggle("active", on);
    btn.setAttribute("aria-selected", on ? "true" : "false");
    btn.tabIndex = on ? 0 : -1;
  });
}

// Vẽ lại lời chào, thông báo và thanh tab sau mỗi lần renderPage() dựng lại nội dung.
function decorateGuestMap(){
  document.title = "Bản đồ 34 tỉnh/thành | GeoAtlas";
  const content = document.getElementById("appContent");
  if(!content) return;

  const info = guestMapTabInfo(activeMapTab);
  const welcome = content.querySelector(".welcome");
  if(welcome){
    welcome.innerHTML = `
      <div>
        <h1>${info.title}</h1>
        <p>${info.desc}</p>
      </div>
      <span class="tag">Khách</span>
    `;
  }

  const workspace = document.getElementById("mapWorkspace");
  if(!workspace) return;

  if(!document.getElementById("guestMapNotice")){
    const notice = document.createElement("div");
    notice.id = "guestMapNotice";
    notice.className = "notice";
    notice.setAttribute("role", "note");
    notice.textContent = "Bản đồ công khai dành cho khách. Bạn có thể xem thông tin của từng tỉnh/thành và các đảo, quần đảo. Thao tác lưu ghi chú, sửa hồ sơ hay quản lý dữ liệu cần đăng nhập.";
    workspace.parentNode.insertBefore(notice, workspace);
  }

  if(!document.getElementById("guestMapTabs")){
    workspace.parentNode.insertBefore(buildGuestMapTabbar(), workspace);
  }
  syncGuestMapTabbar();
  fitGuestMapFrame();

  // maps.js tự vẽ lại #mapWorkspace khi chọn tỉnh, tìm kiếm hay đổi chuyên đề.
  // Theo dõi để căn lại khung sau mỗi lần vẽ lại.
  if(!workspace._guestMapObserved){
    workspace._guestMapObserved = true;
    const observer = new MutationObserver(fitGuestMapFrame);
    observer.observe(workspace, {childList: true, subtree: true});
  }
}

// Căn khung bản đồ trên màn hình nhỏ bằng class có sẵn trong style.css / responsive.css.
function fitGuestMapFrame(){
  const narrow = typeof window.matchMedia === "function"
    ? window.matchMedia("(max-width: 680px)").matches
    : window.innerWidth <= 680;

  const tabs = document.getElementById("guestMapTabs");
  if(tabs){
    tabs.querySelectorAll("[data-guest-map-tab]").forEach(btn => {
      btn.classList.toggle("btn-block", narrow);
    });
  }

  const workspace = document.getElementById("mapWorkspace");
  if(!workspace) return;

  // Ô tìm kiếm trong maps.js có width inline 240px, đè lên .search của responsive.css.
  // Bỏ width inline để class .search (160px trên màn hình nhỏ) có hiệu lực.
  workspace.querySelectorAll(".panel-head .search").forEach(input => {
    input.style.width = "";
    input.classList.add("search");
    if(!input.getAttribute("type")) input.setAttribute("type", "search");
    if(!input.getAttribute("aria-label")) input.setAttribute("aria-label", "Tìm tỉnh, thành phố, đảo");
    if(!input.getAttribute("autocomplete")) input.setAttribute("autocomplete", "off");
  });
}

// Cập nhật căn khung khi đổi kích thước màn hình qua điểm ngắt 680px của responsive.css.
if(typeof window.matchMedia === "function"){
  const narrowQuery = window.matchMedia("(max-width: 680px)");
  if(typeof narrowQuery.addEventListener === "function") narrowQuery.addEventListener("change", fitGuestMapFrame);
  else if(typeof narrowQuery.addListener === "function") narrowQuery.addListener(fitGuestMapFrame);
}

// Chuyển tab rồi dựng lại phần khung của khách, vì renderPage() xoá nội dung cũ.
(function enableGuestMapTabs(){
  const baseSwitch = window.switchMapTab;
  window.switchMapTab = function(tab){
    if(typeof baseSwitch === "function") baseSwitch(tab);
    else { activeMapTab = tab; if(typeof renderPage === "function") renderPage(); }
    decorateGuestMap();
  };

  document.addEventListener("click", e => {
    if(!(e.target instanceof Element)) return;
    const btn = e.target.closest("[data-guest-map-tab]");
    if(!btn) return;
    e.preventDefault();
    if(btn.dataset.guestMapTab !== activeMapTab) window.switchMapTab(btn.dataset.guestMapTab);
  });

  // Phím trái/phải để chuyển tab khi thanh tab đang được chọn.
  document.addEventListener("keydown", e => {
    if(e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    if(!(e.target instanceof Element)) return;
    const btn = e.target.closest("[data-guest-map-tab]");
    if(!btn) return;
    e.preventDefault();
    const i = GUEST_MAP_TABS.findIndex(t => t.tab === activeMapTab);
    const next = (i + (e.key === "ArrowRight" ? 1 : GUEST_MAP_TABS.length - 1)) % GUEST_MAP_TABS.length;
    window.switchMapTab(GUEST_MAP_TABS[next].tab);
    const fresh = document.querySelector(`[data-guest-map-tab="${GUEST_MAP_TABS[next].tab}"]`);
    if(fresh) fresh.focus();
  });

  decorateGuestMap();
})();
