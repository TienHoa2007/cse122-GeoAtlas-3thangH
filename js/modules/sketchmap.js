/* Bản đồ phác thảo Việt Nam bằng SVG (không cần thư viện ngoài).
   mode "places": bản đồ tương tác địa danh (click, tooltip, lọc vùng, phóng to).
   mode "layers": lớp chồng khí hậu / địa hình / dân cư / kinh tế bật tắt được.
   Dữ liệu lấy từ API: regions, places, mapLayers, layerData (giáo viên có thể sửa ở các trang quản lý). */
const SketchMap = (() => {
  const W = 810, H = 1000, X0 = 101.5, LAT0 = 24, K = 62;
  const proj = (lng, lat) => [(lng - X0) * K, (LAT0 - lat) * K];
  /* đường bờ phác thảo (kinh độ, vĩ độ), không theo tỉ lệ bản đồ thật */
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
  function matches(p, d){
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
        return `<circle cx="${x}" cy="${y}" r="${r}" fill="${escapeHTML(l.color)}" opacity="${st.opacity}" class="layer-halo"><title>${escapeHTML(p.name)} - ${escapeHTML(l.name)}: ${escapeHTML(row.value)}</title></circle>`;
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
    const isl = ISLANDS.map(i => { const [x, y] = proj(i.lng, i.lat);
      return `<g><circle cx="${x}" cy="${y}" r="5" class="island-dot"></circle><text x="${x - 6}" y="${y + 22}" class="island-label">${i.name}</text></g>`; }).join("");
    return `<svg class="sketch-svg" viewBox="${viewBox()}" role="img" aria-label="Sơ đồ phác thảo Việt Nam">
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
      return `<div class="state-box"><div class="state-icon">🧭</div><p>Chọn một địa danh trên bản đồ để xem thông tin.</p></div>`;
    }
    const region = d.regions.find(r => r.id === p.regionId);
    let extra = "";
    if(st.opt.mode === "layers"){
      const rows = d.layers.filter(l => st.active[l.id]).map(l => {
        const row = d.layerData.find(x => x.layerId === l.id && x.placeId === p.id);
        return row ? `<div class="activity"><div class="activity-icon" style="background:${escapeHTML(l.color)}"></div><p><b>${escapeHTML(l.name)}</b><br>${escapeHTML(row.value)}<small>Mức ${row.level}/5</small></p></div>` : "";
      }).join("");
      extra = `<h3 style="margin:14px 0 6px">Dữ liệu các lớp đang bật</h3>${rows || "<p style='color:var(--muted)'>Chưa bật lớp nào.</p>"}`;
    } else {
      const ls = lessonsFor(p, d.regions);
      extra = ls.length ? `<h3 style="margin:14px 0 6px">📜 Bài học liên quan</h3>` + ls.map(({l, i}) =>
        `<div class="activity"><div class="activity-icon">${l.icon}</div><div><p><b>${escapeHTML(l.title)}</b></p><button class="btn btn-small" onclick="openLesson(${i})">Đọc bài →</button></div></div>`).join("") : "";
    }
    return `<div class="detail-head"><span class="detail-icon">${escapeHTML(p.icon || "📍")}</span>
      <div><h2 style="margin:0">${escapeHTML(p.name)}</h2><span class="tag">${escapeHTML(region ? region.name : "Chưa gắn vùng")}</span></div></div>
      <p style="margin:12px 0;color:var(--muted);line-height:1.7">${escapeHTML(p.desc)}</p>
      <p style="font-size:13px">Tọa độ: <b>${Number(p.lat).toFixed(2)}°B, ${Number(p.lng).toFixed(2)}°Đ</b></p>${extra}`;
  }
  function toolbarHTML(d){
    const regionOpts = `<option value="all">Tất cả vùng</option>` + d.regions.map(r => `<option value="${r.id}" ${String(st.regionId) === String(r.id) ? "selected" : ""}>${escapeHTML(r.name)}</option>`).join("");
    const layerCtl = st.opt.mode === "layers" ? `
      <div class="layer-toggles">${d.layers.map(l => `<label class="layer-toggle"><input type="checkbox" data-layer="${l.id}" ${st.active[l.id] ? "checked" : ""}>
        <span class="swatch" style="background:${escapeHTML(l.color)}"></span>${escapeHTML(l.name)}</label>`).join("")}
        <button class="chip-btn" data-act="all-on">Bật tất cả</button><button class="chip-btn" data-act="all-off">Tắt tất cả</button></div>
      <label class="form-label" for="skOpacity">Độ trong suốt lớp: ${Math.round(st.opacity * 100)}%</label>
      <input id="skOpacity" type="range" min="15" max="90" value="${Math.round(st.opacity * 100)}" style="width:100%;margin-bottom:10px">` : "";
    return `${layerCtl}<div class="map-tools">
      <input id="skSearch" class="form-control" style="margin:0;flex:1;min-width:150px" placeholder="Tìm địa danh..." value="${escapeHTML(st.q)}" aria-label="Tìm địa danh">
      <select id="skRegion" class="form-control" style="margin:0;width:auto" aria-label="Lọc theo vùng">${regionOpts}</select>
      <button class="chip-btn" data-act="zin" aria-label="Phóng to">＋</button><button class="chip-btn" data-act="zout" aria-label="Thu nhỏ">－</button><button class="chip-btn" data-act="reset">Đặt lại</button></div>`;
  }

  function render(target, opt){
    host = target; st.opt = opt || {mode:"places"};
    const d = data();
    if(st.opt.mode === "layers" && !st.inited){
      st.inited = true;
      d.layers.slice(0, 2).forEach(l => st.active[l.id] = true);
    }
    if(!d.places.length){
      host.innerHTML = `<div class="panel">${emptyHTML("Chưa có địa danh nào. Giáo viên hãy thêm ở trang <b>Vùng & địa danh</b>.")}</div>`;
      return;
    }
    host.innerHTML = `<div class="map-workspace">
      <div class="panel" style="margin:0">${toolbarHTML(d)}<div class="sketch-wrap" id="skWrap">${svgHTML(d)}</div>
        <p class="map-note">Sơ đồ phác thảo, không theo tỉ lệ. Kéo thanh cuộn hoặc dùng nút phóng to để xem chi tiết.</p></div>
      <div class="panel" style="margin:0" id="skDetail" aria-live="polite">${detailHTML(d)}</div></div>`;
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
    if(op) op.addEventListener("input", e => { st.opacity = e.target.value / 100; redrawSvg(); op.previousElementSibling.textContent = "Độ trong suốt lớp: " + e.target.value + "%"; });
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
