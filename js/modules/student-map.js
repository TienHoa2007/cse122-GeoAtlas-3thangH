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

// Phóng to / thu nhỏ và kéo bản đồ Việt Nam (SV-02, mục 35).
let studentMapZoom = 1;
let studentMapPan = {x: 0, y: 0};
let studentMapDragging = false;
let studentMapDragStart = null;
let studentMapDidDrag = false;

function studentMapClampZoom(z){
  return Math.min(4, Math.max(0.6, z));
}

function applyStudentMapZoom(){
  const host = document.getElementById("mapWorkspace");
  if(!host) return;
  const svg = host.querySelector("svg");
  if(!svg) return;

  svg.style.transform = "translate(" + studentMapPan.x + "px, " + studentMapPan.y + "px) scale(" + studentMapZoom + ")";
  svg.style.transformOrigin = "center center";
  svg.style.transition = studentMapDragging ? "none" : "transform 0.15s ease";

  const stage = host.querySelector(".map-stage");
  if(!stage) return;
  if(stage.querySelector(".student-map-zoom-controls")) return;

  if(getComputedStyle(stage).position === "static") stage.style.position = "relative";
  const ctrl = document.createElement("div");
  ctrl.className = "student-map-zoom-controls";
  ctrl.style.cssText = "position:absolute;top:8px;right:8px;display:flex;gap:6px;z-index:5;";
  ctrl.innerHTML = `
    <button type="button" class="btn btn-small" data-zoom="in" aria-label="Phóng to bản đồ">+</button>
    <button type="button" class="btn btn-small" data-zoom="out" aria-label="Thu nhỏ bản đồ">−</button>
    <button type="button" class="btn btn-small" data-zoom="reset" aria-label="Đặt lại bản đồ">↺</button>
  `;
  stage.appendChild(ctrl);

  ctrl.addEventListener("click", function(e){
    const btn = e.target instanceof Element ? e.target.closest("[data-zoom]") : null;
    if(!btn) return;
    e.preventDefault();
    const act = btn.dataset.zoom;
    if(act === "in") studentMapZoom = studentMapClampZoom(studentMapZoom + 0.25);
    else if(act === "out") studentMapZoom = studentMapClampZoom(studentMapZoom - 0.25);
    else { studentMapZoom = 1; studentMapPan = {x: 0, y: 0}; }
    applyStudentMapZoom();
  });

  svg.style.cursor = "grab";
  svg.addEventListener("pointerdown", function(e){
    if(e.button !== 0) return;
    studentMapDragging = true;
    studentMapDidDrag = false;
    studentMapDragStart = {x: e.clientX, y: e.clientY, pan: {x: studentMapPan.x, y: studentMapPan.y}};
    try { svg.setPointerCapture(e.pointerId); } catch(_) {}
    svg.style.cursor = "grabbing";
  });
  svg.addEventListener("pointermove", function(e){
    if(!studentMapDragging || !studentMapDragStart) return;
    const dx = e.clientX - studentMapDragStart.x;
    const dy = e.clientY - studentMapDragStart.y;
    if(Math.abs(dx) > 4 || Math.abs(dy) > 4) studentMapDidDrag = true;
    studentMapPan.x = studentMapDragStart.pan.x + dx;
    studentMapPan.y = studentMapDragStart.pan.y + dy;
    applyStudentMapZoom();
  });
  const endDrag = function(e){
    if(!studentMapDragging) return;
    studentMapDragging = false;
    svg.style.cursor = "grab";
    try { svg.releasePointerCapture(e.pointerId); } catch(_) {}
    window.setTimeout(function(){ studentMapDidDrag = false; }, 0);
  };
  svg.addEventListener("pointerup", endDrag);
  svg.addEventListener("pointercancel", endDrag);

  // Chặn click chọn tỉnh khi vừa kéo xong bản đồ.
  svg.addEventListener("click", function(e){
    if(!studentMapDidDrag) return;
    e.stopPropagation();
    e.preventDefault();
    studentMapDidDrag = false;
  }, true);
}

(function enableStudentMapZoomPan(){
  const baseRender = window.renderVietnamMap;
  window.renderVietnamMap = function(host){
    if(typeof baseRender === "function") baseRender(host);
    applyStudentMapZoom();
  };
})();

// Tìm kiếm và lọc theo vùng cho bản đồ Việt Nam (SV-02, mục 36).
let studentMapRegionFilter = "all";

function studentMapUnitRegion(unit){
  if(!unit) return "";
  if(unit.region) return unit.region;
  if(/đảo|Quần đảo/i.test(unit.type || "")) return "Biển đảo";
  return "Khác";
}

function studentMapRegionOptions(){
  const set = new Set();
  const all = (typeof vnUnits !== "undefined" ? vnUnits : []).concat(typeof vnIslands !== "undefined" ? vnIslands : []);
  all.forEach(u => set.add(studentMapUnitRegion(u)));
  return ["all"].concat(Array.from(set).filter(Boolean));
}

function studentMapApplyRegionFilter(){
  const host = document.getElementById("mapWorkspace");
  if(!host) return;
  const panel = host.querySelector(".panel");
  if(!panel) return;

  panel.querySelectorAll("path.vn-poly").forEach(path => {
    const title = path.querySelector("title");
    const name = title ? String(title.textContent).split(" (")[0].trim() : "";
    const unit = (typeof vnUnits !== "undefined" ? vnUnits : []).find(u => u && u.name === name);
    const region = unit ? studentMapUnitRegion(unit) : "";
    const match = studentMapRegionFilter === "all" || region === studentMapRegionFilter;
    path.style.opacity = match ? "" : "0.28";
    path.style.filter = match ? "" : "grayscale(0.65)";
  });
  panel.querySelectorAll("g.vn-node").forEach(node => {
    const text = node.textContent || "";
    const island = (typeof vnIslands !== "undefined" ? vnIslands : []).find(i => text.indexOf(i.name) !== -1 || text.indexOf(i.name.replace("Quần đảo ", "QĐ. ")) !== -1);
    const region = island ? "Biển đảo" : "";
    const match = studentMapRegionFilter === "all" || region === studentMapRegionFilter;
    node.style.opacity = match ? "" : "0.28";
  });

  const quickButtons = Array.from(panel.querySelectorAll('button[onclick^="selectVnUnit"]'));
  quickButtons.forEach(btn => {
    const m = String(btn.getAttribute("onclick") || "").match(/selectVnUnit\('([^']+)'\)/);
    const unit = m ? studentVnUnitById(m[1]) : null;
    const region = unit ? studentMapUnitRegion(unit) : "";
    const match = studentMapRegionFilter === "all" || region === studentMapRegionFilter;
    btn.style.display = match ? "" : "none";
  });

  const countDiv = Array.from(panel.querySelectorAll("div")).find(d => /Chọn nhanh/.test(d.textContent || ""));
  if(countDiv){
    const visible = quickButtons.filter(b => b.style.display !== "none").length;
    countDiv.textContent = countDiv.textContent.replace(/Chọn nhanh \(\d+ địa danh\)/, "Chọn nhanh (" + visible + " địa danh)");
  }
}

function enhanceStudentMapSearchFilter(){
  const host = document.getElementById("mapWorkspace");
  if(!host) return;
  const panel = host.querySelector(".panel");
  if(!panel) return;

  panel.querySelectorAll(".panel-head .search").forEach(input => {
    input.style.width = "";
    input.classList.add("search");
    if(!input.getAttribute("type")) input.setAttribute("type", "search");
    if(!input.getAttribute("aria-label")) input.setAttribute("aria-label", "Tìm tỉnh, thành phố, đảo");
    if(!input.getAttribute("autocomplete")) input.setAttribute("autocomplete", "off");
  });

  const old = panel.querySelector(".student-map-region-filter");
  if(old) old.remove();
  const bar = document.createElement("div");
  bar.className = "student-map-region-filter";
  bar.setAttribute("role", "group");
  bar.setAttribute("aria-label", "Lọc theo vùng");
  bar.style.cssText = "display:flex;gap:6px;flex-wrap:wrap;padding:8px 12px;border-bottom:1px solid var(--border, #ddd);";

  studentMapRegionOptions().forEach(region => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "chip-btn" + (studentMapRegionFilter === region ? " active" : "");
    btn.textContent = region === "all" ? "Tất cả vùng" : region;
    btn.dataset.region = region;
    btn.addEventListener("click", function(){
      studentMapRegionFilter = region;
      enhanceStudentMapSearchFilter();
    });
    bar.appendChild(btn);
  });

  const mapWorkspace = panel.querySelector(".map-workspace");
  if(mapWorkspace) panel.insertBefore(bar, mapWorkspace);
  else panel.appendChild(bar);

  studentMapApplyRegionFilter();
}

(function enableStudentMapSearchFilter(){
  const baseRender = window.renderVietnamMap;
  window.renderVietnamMap = function(host){
    if(typeof baseRender === "function") baseRender(host);
    enhanceStudentMapSearchFilter();
  };
})();

/* Nối địa danh với bài học liên quan (SV-02, mục 37). */
function studentMapLessonKeywords(unit){
  const keys = [];
  if(!unit) return keys;
  const name = String(unit.name || "").replace(/^TP\.\s*/i, "").trim();
  if(name) keys.push(name);
  const region = unit.region || "";
  if(region) keys.push(region);
  const alias = {
    "Đồng bằng sông Hồng": ["ĐB sông Hồng", "sông Hồng"],
    "Trung du & MN Bắc Bộ": ["Trung du miền núi Bắc Bộ", "miền núi Bắc Bộ"],
    "Bắc Trung Bộ": ["Bắc Trung Bộ"],
    "Duyên hải Nam Trung Bộ": ["Duyên hải Nam Trung Bộ", "Nam Trung Bộ"],
    "Tây Nguyên": ["Tây Nguyên"],
    "Đông Nam Bộ": ["Đông Nam Bộ"],
    "Đồng bằng sông Cửu Long": ["ĐB sông Cửu Long", "sông Cửu Long"]
  };
  if(alias[region]) keys.push.apply(keys, alias[region]);
  if(/đảo/i.test(unit.type || "") || /Quần đảo/i.test(unit.type || "")){
    keys.push(unit.name, "Hoàng Sa", "Trường Sa", "biển đảo", "Biển Đông");
  }
  if(unit.merged) keys.push(unit.merged);
  return keys.filter(Boolean);
}

function studentMapRelatedLessons(unit){
  if(!unit || typeof lessons === "undefined" || !Array.isArray(lessons)) return [];
  const keys = studentMapLessonKeywords(unit).map(k => String(k).toLowerCase());
  const out = [];
  const seen = new Set();
  lessons.forEach(function(l, i){
    const text = [l.title, l.desc, l.topic, l.summary].filter(Boolean).join(" ").toLowerCase();
    if(keys.some(function(k){ return k && text.indexOf(k) !== -1; })){
      if(seen.has(i)) return;
      seen.add(i);
      out.push({l: l, i: i});
    }
  });
  return out.slice(0, 4);
}

function injectStudentMapRelatedLessons(){
  const host = document.getElementById("mapWorkspace");
  if(!host) return;
  const inner = host.querySelector(".map-workspace");
  const col = inner ? inner.lastElementChild : null;
  if(!col) return;
  const old = host.querySelector(".student-map-related-lessons");
  if(old) old.remove();
  const selectedId = (typeof selectedVnId !== "undefined") ? selectedVnId : null;
  const unit = studentVnUnitById(selectedId);
  const related = studentMapRelatedLessons(unit);
  const card = document.createElement("div");
  card.className = "scroll-card student-map-related-lessons";
  card.style.padding = "16px";
  const title = document.createElement("div");
  title.style.fontWeight = "700";
  title.style.fontSize = "13px";
  title.style.marginBottom = "10px";
  title.style.color = "var(--wood)";
  title.textContent = "📜 Bài học liên quan (" + related.length + "):";
  card.appendChild(title);
  if(!related.length){
    const p = document.createElement("p");
    p.style.color = "var(--muted)";
    p.style.fontSize = "13px";
    p.textContent = "Chưa tìm thấy bài học liên quan cho địa danh này.";
    card.appendChild(p);
  } else {
    related.forEach(function(item){
      const l = item.l;
      const i = item.i;
      const act = document.createElement("div");
      act.className = "activity";
      act.style.marginBottom = "8px";
      const icon = document.createElement("div");
      icon.className = "activity-icon";
      icon.textContent = l.icon || "📖";
      const body = document.createElement("div");
      const p = document.createElement("p");
      const b = document.createElement("b");
      b.textContent = l.title;
      p.appendChild(b);
      const btn = document.createElement("button");
      btn.className = "btn btn-small";
      btn.type = "button";
      btn.textContent = "Đọc bài →";
      btn.addEventListener("click", function(){ if(typeof openLesson === "function") openLesson(i); });
      body.appendChild(p);
      body.appendChild(btn);
      act.appendChild(icon);
      act.appendChild(body);
      card.appendChild(act);
    });
  }
  col.appendChild(card);
}

(function enableStudentMapRelatedLessons(){
  const baseRender = window.renderVietnamMap;
  window.renderVietnamMap = function(host){
    if(typeof baseRender === "function") baseRender(host);
    injectStudentMapRelatedLessons();
  };
})();
