/* SV-02 Bản đồ tương tác cho học sinh */
initAppPage("maps", {role:"student"});

// Các chế độ xem bản đồ dành cho học sinh.
const STUDENT_MAP_TABS = [
  {tab:"vn", label:"Bản đồ Việt Nam", title:"Hải đồ tương tác Việt Nam 🗺️",
   desc:"Chọn tỉnh/thành trên bản đồ để xem thông tin địa danh và liên kết bài học."},
  {tab:"world", label:"Quả cầu 3D", title:"Quả cầu Thế giới 3D 🌍",
   desc:"Kéo để xoay 360°, bấm vào đại dương hoặc châu lục để xem các quốc gia."},
  {tab:"thematic", label:"Bản đồ chuyên đề", title:"Bản đồ chuyên đề 🧭",
   desc:"Xem hải đồ Khí hậu, Dân cư và 7 vùng kinh tế - xã hội Việt Nam."}
];

function studentMapTabInfo(tab){
  return STUDENT_MAP_TABS.find(t => t.tab === tab) || STUDENT_MAP_TABS[0];
}

function buildStudentMapTabbar(){
  const bar = document.createElement("div");
  bar.className = "panel";
  bar.id = "studentMapTabs";
  bar.setAttribute("role", "tablist");
  bar.setAttribute("aria-label", "Chọn chế độ xem bản đồ");
  bar.innerHTML = STUDENT_MAP_TABS.map(t => `
    <button type="button" class="chip-btn" role="tab" data-student-map-tab="${t.tab}"
      aria-selected="false" aria-controls="mapWorkspace">${t.label}</button>
  `).join(" ");
  return bar;
}

function syncStudentMapTabbar(){
  const bar = document.getElementById("studentMapTabs");
  if(!bar) return;
  bar.querySelectorAll("[data-student-map-tab]").forEach(btn => {
    const on = btn.dataset.studentMapTab === activeMapTab;
    btn.classList.toggle("active", on);
    btn.setAttribute("aria-selected", on ? "true" : "false");
    btn.tabIndex = on ? 0 : -1;
  });
}

// Dựng lời chào, thanh tab và khung bản đồ sau mỗi lần renderPage() vẽ lại nội dung.
function decorateStudentMap(){
  document.title = "Bản đồ tương tác | GeoAtlas";
  const content = document.getElementById("appContent");
  if(!content) return;

  const info = studentMapTabInfo(activeMapTab);
  const welcome = content.querySelector(".welcome");
  if(welcome){
    const name = (currentUser && currentUser.name) || "bạn";
    welcome.innerHTML = `
      <div>
        <span class="tag">Học sinh</span>
        <h1>${info.title}</h1>
        <p>${escapeHTML(name)}, ${escapeHTML(info.desc)}</p>
      </div>
    `;
  }

  const workspace = document.getElementById("mapWorkspace");
  if(!workspace) return;

  if(!document.getElementById("studentMapHint")){
    const hint = document.createElement("div");
    hint.id = "studentMapHint";
    hint.className = "notice";
    hint.setAttribute("role", "note");
    hint.textContent = "Bản đồ tương tác dành cho học sinh. Bạn có thể chọn tỉnh/thành, đảo và quần đảo để xem thông tin chi tiết.";
    workspace.parentNode.insertBefore(hint, workspace);
  }

  if(!document.getElementById("studentMapTabs")){
    workspace.parentNode.insertBefore(buildStudentMapTabbar(), workspace);
  }
  syncStudentMapTabbar();
}

// Chuyển tab rồi dựng lại khung học sinh, vì renderPage() xoá nội dung cũ.
(function enableStudentMapTabs(){
  const baseSwitch = window.switchMapTab;
  window.switchMapTab = function(tab){
    if(typeof baseSwitch === "function") baseSwitch(tab);
    else { activeMapTab = tab; if(typeof renderPage === "function") renderPage(); }
    decorateStudentMap();
  };

  document.addEventListener("click", e => {
    if(!(e.target instanceof Element)) return;
    const btn = e.target.closest("[data-student-map-tab]");
    if(!btn) return;
    e.preventDefault();
    if(btn.dataset.studentMapTab !== activeMapTab) window.switchMapTab(btn.dataset.studentMapTab);
  });

  // Phím trái/phải để chuyển tab khi thanh tab đang được chọn.
  document.addEventListener("keydown", e => {
    if(e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    if(!(e.target instanceof Element)) return;
    const btn = e.target.closest("[data-student-map-tab]");
    if(!btn) return;
    e.preventDefault();
    const i = STUDENT_MAP_TABS.findIndex(t => t.tab === activeMapTab);
    const next = (i + (e.key === "ArrowRight" ? 1 : STUDENT_MAP_TABS.length - 1)) % STUDENT_MAP_TABS.length;
    window.switchMapTab(STUDENT_MAP_TABS[next].tab);
    const fresh = document.querySelector(`[data-student-map-tab="${STUDENT_MAP_TABS[next].tab}"]`);
    if(fresh) fresh.focus();
  });

  decorateStudentMap();
})();

// Học sinh chọn tỉnh/thành trên bản đồ để xem thông tin địa danh và ghi nhận tiến độ học.
function studentMapUsername(){
  return (currentUser && currentUser.username) || "guest";
}

function studentVnUnitById(id){
  const units = (typeof vnUnits !== "undefined" && Array.isArray(vnUnits)) ? vnUnits : [];
  const islands = (typeof vnIslands !== "undefined" && Array.isArray(vnIslands)) ? vnIslands : [];
  const all = units.concat(islands);
  return all.find(function(u){ return u && u.id === id; }) || null;
}

function markStudentLearnedRegion(unit){
  if(!unit || !unit.name) return;
  const key = "geoatlas_learned_" + studentMapUsername();
  const raw = safeGet(key, []);
  const list = Array.isArray(raw) ? raw : [];
  if(list.indexOf(unit.name) === -1){
    list.push(unit.name);
    safeSet(key, list);
  }
}

function updateStudentSelectedHint(unit){
  const hint = document.getElementById("studentMapHint");
  if(!hint || !unit) return;
  hint.textContent = "Đang xem: " + unit.name + (unit.region ? " • " + unit.region : "") +
    ". Bấm tỉnh/thành khác để xem thông tin chi tiết.";
}

(function enableStudentProvinceSelection(){
  const baseSelect = window.selectVnUnit;
  window.selectVnUnit = function(id){
    if(typeof baseSelect === "function") baseSelect(id);
    const unit = studentVnUnitById(id || (typeof selectedVnId !== "undefined" ? selectedVnId : null));
    markStudentLearnedRegion(unit);
    updateStudentSelectedHint(unit);
  };
})();
