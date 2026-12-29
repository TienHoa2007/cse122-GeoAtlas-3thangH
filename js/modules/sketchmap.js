/* Bản đồ phác thảo Việt Nam bằng SVG (không cần thư viện ngoài).
   mode "places": bản đồ tương tác địa danh (click, tooltip, lọc vùng, phóng to).
   mode "layers": lớp chồng khí hậu / địa hình / dân cư / kinh tế bật tắt đồng thời được.
   Dữ liệu lấy từ API: regions, places, mapLayers, layerData. */
const SketchMap = (() => {
  const W = 810, H = 1000, X0 = 101.5, LAT0 = 24, K = 62;
  const proj = (lng, lat) => [(lng - X0) * K, (LAT0 - lat) * K];
  const OUTLINE = [[102.15,22.4],[102.9,22.6],[103.9,22.5],[105.0,23.3],[106.0,22.95],[106.7,22.85],[107.6,22.4],[108.05,21.55],
    [107.5,21.4],[106.8,20.7],[106.2,20.2],[105.9,19.3],[105.7,18.8],[106.4,18.0],[106.7,17.2],[107.3,16.5],[108.2,16.1],[108.9,15.2],
    [109.2,13.9],[109.3,12.8],[109.2,11.9],[108.9,11.3],[107.9,10.7],[107.1,10.3],[106.7,9.9],[106.2,9.4],[105.5,8.7],[104.8,8.6],
    [104.9,9.6],[105.0,10.4],[104.5,10.4],[104.4,10.9],[105.0,11.5],[106.0,11.7],[106.4,12.4],[107.5,12.3],[107.6,13.5],[107.5,14.4],
    [107.2,15.2],[106.6,15.9],[106.0,16.5],[105.2,17.7],[105.0,18.6],[104.2,19.6],[104.0,20.4],[103.2,20.8],[102.7,21.3]];
  const ISLANDS = [{name:"Quần đảo Hoàng Sa", lng:111.8, lat:16.4}, {name:"Quần đảo Trường Sa", lng:114.0, lat:9.8}];

  const st = {view:{zoom:1, cx:W / 2, cy:H / 2}, regionId:"all", q:"", selected:null, active:{}, opacity:0.55, opt:{}};
  let host = null;

  const data = () => ({
    regions: API.listSync("regions").filter(r => r.status !== "archived"),
    places: API.listSync("places").filter(p => p.status !== "archived"),
    layers: API.listSync("mapLayers").filter(l => l.status !== "archived"),
    layerData: API.listSync("layerData").filter(d => d.status !== "archived")
  });

  function viewBox(){
    const w = W / st.view.zoom, h = H / st.view.zoom;
    const x = Math.min(Math.max(st.view.cx - w / 2, 0), W - w);
    const y = Math.min(Math.max(st.view.cy - h / 2, 0), H - h);
    return `${x} ${y} ${w} ${h}`;
  }
  function applyView(){
    const svg = host.querySelector("svg.sketch-svg");
    if(svg) svg.setAttribute("viewBox", viewBox());
  }
  function matches(p){
    if(st.regionId !== "all" && String(p.regionId) !== String(st.regionId)) return false;
    if(st.q && !(p.name + " " + p.desc).toLowerCase().includes(st.q.toLowerCase())) return false;
    return true;
  }

  function svgHTML(d){
    const outline = OUTLINE.map(([lng, lat], i) => (i ? "L" : "M") + proj(lng, lat).map(n => n.toFixed(1)).join(",")).join(" ") + " Z";
    const layerSvg = st.opt.mode === "layers" ? d.layers.filter(l => st.active[l.id]).map(l => {
      return d.places.map(p => {
        const row = d.layerData.find(x => x.layerId === l.id && x.placeId === p.id);
        if(!row) return "";
        const [x, y] = proj(p.lng, p.lat);
        const r = 10 + (Number(row.level) || 1) * 9;
        return `<circle cx="${x}" cy="${y}" r="${r}" fill="${escapeHTML(l.color)}" opacity="${st.opacity}" class="layer-halo"><title>${escapeHTML(p.name)} — ${escapeHTML(l.name)}: ${escapeHTML(row.value)}</title></circle>`;
      }).join("");
    }).join("") : "";
    const dots = d.places.map(p => {
      const [x, y] = proj(p.lng, p.lat);
      const dim = !matches(p) ? " dim" : "";
      const sel = st.selected === p.id ? " selected" : "";
      return `<g class="place-dot${dim}${sel}" data-id="${p.id}" tabindex="0" role="button" aria-label="${escapeHTML(p.name)}" transform="translate(${x},${y})">
        <circle r="9" class="dot-ring"></circle><circle r="4.5" class="dot-core"></circle>
        <text x="14" y="5" class="dot-label">${escapeHTML(p.name)}</text><title>${escapeHTML(p.name)}: ${escapeHTML(p.desc)}</title></g>`;
    }).join("");
    const isl = ISLANDS.map(i => {
      const [x, y] = proj(i.lng, i.lat);
      return `<g><circle cx="${x}" cy="${y}" r="5" class="island-dot"></circle><text x="${x - 6}" y="${y + 22}" class="island-label">${i.name}</text></g>`;
    }).join("");
    return `<svg class="sketch-svg" viewBox="${viewBox()}" role="img" aria-label="Sơ đồ lớp chồng Việt Nam">
      <rect x="0" y="0" width="${W}" height="${H}" class="sea"></rect>
      <path d="${outline}" class="land"></path>${layerSvg}${isl}${dots}</svg>`;
  }

  function lessonsFor(place, regions){
    if(st.opt.noLessons || typeof lessons === "undefined") return [];
    const region = regions.find(r => r.id === place.regionId);
    const keys = [place.name, region && region.name].filter(Boolean).map(s => s.toLowerCase());
    return lessons.map((l, i) => ({l, i})).filter(({l}) => keys.some(k => (l.title + " " + l.desc).toLowerCase().includes(k))).slice(0, 3);
  }

  function detailHTML(d){
    const p = d.places.find(x => x.id === st.selected);
    if(!p){
      return emptyHTML("Bấm vào một địa danh trên bản đồ lớp chồng để so sánh thông số Khí hậu, Địa hình, Dân cư và Kinh tế.");
    }
    const region = d.regions.find(r => r.id === p.regionId);
    let extra = "";
    if(st.opt.mode === "layers"){
      const activeLayers = d.layers.filter(l => st.active[l.id]);
      const rows = activeLayers.map(l => {
        const row = d.layerData.find(x => x.layerId === l.id && x.placeId === p.id);
        return `<tr>
          <td><span class="swatch" style="background:${escapeHTML(l.color)}"></span> <b>${escapeHTML(l.name)}</b></td>
          <td>${row ? escapeHTML(row.value) : '<span class="muted">Chưa cập nhật</span>'}</td>
          <td class="tabular">${row ? `<span class="tag">${row.level}/5</span>` : "—"}</td>
        </tr>`;
      }).join("");
      extra = `<h4 class="mt-md mb-sm">📊 Bảng so sánh thông số các lớp đang bật</h4>` +
        (activeLayers.length
          ? `<div class="table-wrap"><table><thead><tr><th>Lớp dữ liệu</th><th>Thông số</th><th>Mức</th></tr></thead><tbody>${rows}</tbody></table></div>`
          : `<p class="muted">Hãy bật ít nhất 1 lớp ở thanh công cụ bên trái.</p>`);
    } else {
      const ls = lessonsFor(p, d.regions);
      extra = ls.length ? `<h4 class="mt-md mb-sm">📜 Bài học liên quan</h4>` + ls.map(({l, i}) =>
        `<div class="activity"><div class="activity-icon">${l.icon}</div><div class="activity-body"><p><b>${escapeHTML(l.title)}</b></p><button class="btn btn-ocean btn-small mt-sm" onclick="openLesson(${i})">Đọc bài →</button></div></div>`).join("") : "";
    }
    return `
      <div class="detail-head mb-sm">
        <span class="detail-icon">${escapeHTML(p.icon || "📍")}</span>
        <div>
          <h3>${escapeHTML(p.name)}</h3>
          <span class="tag">${escapeHTML(region ? region.name : "Chưa gắn vùng")}</span>
        </div>
      </div>
      <p class="muted mb-sm">${escapeHTML(p.desc)}</p>
      <p class="tabular"><b>📍 Tọa độ:</b> ${Number(p.lat).toFixed(2)}°B, ${Number(p.lng).toFixed(2)}°Đ</p>
      ${extra}`;
  }

  function toolbarHTML(d){
    const regionOpts = `<option value="all">Tất cả vùng</option>` + d.regions.map(r => `<option value="${r.id}" ${String(st.regionId) === String(r.id) ? "selected" : ""}>${escapeHTML(r.name)}</option>`).join("");
    const layerCtl = st.opt.mode === "layers" ? `
      <div class="layer-toggles">
        ${d.layers.map(l => `
          <label class="layer-toggle">
            <input type="checkbox" data-layer="${l.id}" ${st.active[l.id] ? "checked" : ""}>
            <span class="swatch" style="background:${escapeHTML(l.color)}"></span>
            <span>${escapeHTML(l.name)}</span>
          </label>`).join("")}
        <button type="button" class="chip-btn" data-act="all-on">Bật tất cả</button>
        <button type="button" class="chip-btn" data-act="all-off">Tắt tất cả</button>
      </div>
      <div class="flex-between mb-sm">
        <label class="form-label" for="skOpacity" style="margin:0">Độ trong suốt lớp chồng: <b class="tabular">${Math.round(st.opacity * 100)}%</b></label>
        <input id="skOpacity" type="range" min="15" max="90" value="${Math.round(st.opacity * 100)}" style="width:180px">
      </div>` : "";
    return `${layerCtl}
      <div class="map-tools">
        <input id="skSearch" class="form-control toolbar-search" placeholder="🔍 Tìm địa danh..." value="${escapeHTML(st.q)}" aria-label="Tìm địa danh">
        <select id="skRegion" class="form-control" style="margin:0;width:auto" aria-label="Lọc theo vùng">${regionOpts}</select>
        <button type="button" class="chip-btn" data-act="zin" aria-label="Phóng to">＋</button>
        <button type="button" class="chip-btn" data-act="zout" aria-label="Thu nhỏ">－</button>
        <button type="button" class="chip-btn" data-act="reset">⟲ Đặt lại</button>
      </div>`;
  }

  function render(target, opt){
    host = target;
    if(!host) return;
    st.opt = opt || {mode:"places"};
    const d = data();
    if(st.opt.mode === "layers" && !st.inited){
      st.inited = true;
      d.layers.forEach(l => st.active[l.id] = true);
    }
    if(!st.selected && d.places.length){
      st.selected = d.places[1] ? d.places[1].id : d.places[0].id;
    }
    if(!d.places.length){
      host.innerHTML = `<div class="panel">${emptyHTML("Chưa có địa danh nào. Giáo viên hãy thêm ở trang <b>Vùng &amp; địa danh</b>.")}</div>`;
      return;
    }
    host.innerHTML = `
      <div class="map-workspace">
        <div class="panel" style="margin:0">
          ${toolbarHTML(d)}
          <div class="sketch-wrap" id="skWrap">${svgHTML(d)}</div>
          <p class="map-note">Sơ đồ phác thảo lớp chồng tương tác. Bật/tắt đồng thời nhiều lớp và bấm vào địa danh để so sánh thông số.</p>
        </div>
        <div class="scroll-card" id="skDetail" aria-live="polite">${detailHTML(d)}</div>
      </div>`;
    bind(d);
  }
  function refreshDetail(){
    const d = data();
    host.querySelector("#skDetail").innerHTML = detailHTML(d);
    host.querySelectorAll(".place-dot").forEach(g => g.classList.toggle("selected", Number(g.dataset.id) === st.selected));
  }
  function select(id){
    st.selected = id;
    const p = data().places.find(x => x.id === id);
    if(p){ const [x, y] = proj(p.lng, p.lat); st.view.cx = x; st.view.cy = y; if(st.view.zoom < 1.6) st.view.zoom = 1.6; applyView(); }
    refreshDetail();
  }
  function redrawSvg(){ const d = data(); host.querySelector("#skWrap").innerHTML = svgHTML(d); bindDots(); }
  function bindDots(){
    host.querySelectorAll(".place-dot").forEach(g => {
      const id = Number(g.dataset.id);
      g.addEventListener("click", () => select(id));
      g.addEventListener("keydown", e => { if(e.key === "Enter" || e.key === " "){ e.preventDefault(); select(id); } });
    });
  }
  function bind(d){
    bindDots();
    const s = host.querySelector("#skSearch");
    if(s) s.addEventListener("input", e => { st.q = e.target.value; redrawSvg(); });
    const r = host.querySelector("#skRegion");
    if(r) r.addEventListener("change", e => { st.regionId = e.target.value; redrawSvg(); });
    host.querySelectorAll("[data-layer]").forEach(c => c.addEventListener("change", e => {
      st.active[e.target.dataset.layer] = e.target.checked; redrawSvg(); refreshDetail(); }));
    const op = host.querySelector("#skOpacity");
    if(op) op.addEventListener("input", e => {
      st.opacity = e.target.value / 100;
      redrawSvg();
      const lbl = host.querySelector("label[for='skOpacity'] b");
      if(lbl) lbl.textContent = e.target.value + "%";
    });
    host.querySelectorAll("[data-act]").forEach(b => b.addEventListener("click", () => {
      const a = b.dataset.act;
      if(a === "zin") st.view.zoom = Math.min(4, st.view.zoom + 0.6);
      else if(a === "zout") st.view.zoom = Math.max(1, st.view.zoom - 0.6);
      else if(a === "reset"){ st.view = {zoom:1, cx:W / 2, cy:H / 2}; st.q = ""; st.regionId = "all"; render(host, st.opt); return; }
      else if(a === "all-on"){ d.layers.forEach(l => st.active[l.id] = true); render(host, st.opt); return; }
      else if(a === "all-off"){ st.active = {}; render(host, st.opt); return; }
      applyView();
    }));
  }
  return {render};
})();
