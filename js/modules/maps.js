/* =================== BẢN ĐỒ VIỆT NAM (34 TỈNH/THÀNH 2025 + ĐẢO) & QUẢ CẦU 3D =================== */
let vnZoomLevel = 1;
let vnRegionFilter = "all";

function switchMapTab(tab){
  activeMapTab = tab;
  renderPage();
}
function renderMapWorkspace(){
  const host = $("mapWorkspace");
  if(!host) return;
  if(activeMapTab === "vn") renderVietnamMap(host);
  else if(activeMapTab === "world") renderWorldGlobe(host);
  else renderThematicMap(host);
}

/* ---- 1. BẢN ĐỒ VIỆT NAM 34 TỈNH THÀNH (ĐA GIÁC TÔ MÀU) + 8 ĐẢO/QUẦN ĐẢO ---- */
let vnTopoCache = null;
let vnTopoLoading = false;

function normVN(str){
  return String(str || "")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d").replace(/Đ/g, "d")
    .toLowerCase()
    .replace(/^(tinh|thanh pho|tp\.?)\s+/i, "")
    .replace(/[^a-z0-9]/g, "");
}

const oldToNewMap = {
  hanoi:"hanoi", hue:"hue", thuathienhue:"hue", caobang:"caobang", laichau:"laichau",
  dienbien:"dienbien", sonla:"sonla", langson:"langson", quangninh:"quangninh",
  thanhhoa:"thanhhoa", nghean:"nghean", hatinh:"hatinh",
  tuyenquang:"tuyenquang", hagiang:"tuyenquang",
  laocai:"laocai", yenbai:"laocai",
  thainguyen:"thainguyen", backan:"thainguyen",
  phutho:"phutho", vinhphuc:"phutho", hoabinh:"phutho",
  bacninh:"bacninh", bacgiang:"bacninh",
  hungyen:"hungyen", thaibinh:"hungyen",
  haiphong:"haiphong", haiduong:"haiphong",
  ninhbinh:"ninhbinh", hanam:"ninhbinh", namdinh:"ninhbinh",
  quangtri:"quangtri", quangbinh:"quangtri",
  danang:"danang", quangnam:"danang", quangnamdanang:"danang",
  quangngai:"quangngai", kontum:"quangngai",
  gialai:"gialai", binhdinh:"gialai",
  daklak:"daklak", daclak:"daklak", phuyen:"daklak",
  khanhhoa:"khanhhoa", ninhthuan:"khanhhoa",
  lamdong:"lamdong", daknong:"lamdong", dacnong:"lamdong", binhthuan:"lamdong",
  hochiminh:"hcm", hochiminhcity:"hcm", tphochiminh:"hcm", binhduong:"hcm", bariavungtau:"hcm",
  dongnai:"dongnai", binhphuoc:"dongnai",
  tayninh:"tayninh", longan:"tayninh",
  cantho:"cantho", soctrang:"cantho", haugiang:"cantho",
  vinhlong:"vinhlong", bentre:"vinhlong", travinh:"vinhlong",
  dongthap:"dongthap", tiengiang:"dongthap",
  camau:"camau", baclieu:"camau",
  angiang:"angiang", kiengiang:"angiang"
};

const vnPalette = [
  "#dfb45c", "#d58470", "#8fb67c", "#a98db0", "#d96d62",
  "#6ea5a3", "#d49c48", "#b4c77b", "#d3907a", "#83a6c2"
];

async function ensureMapTopos(){
  const tasks = [];
  if(!vnTopoCache && !vnTopoLoading){
    vnTopoLoading = true;
    tasks.push((async () => {
      const urls = [
        "https://code.highcharts.com/mapdata/2.3.3/countries/vn/vn-all.topo.json",
        "https://cdn.jsdelivr.net/gh/a--hoang/vietnam-topojson@master/vietnam.json"
      ];
      for(const url of urls){
        try {
          const r = await fetch(url);
          if(r.ok){ vnTopoCache = await r.json(); break; }
        } catch(e) {}
      }
      vnTopoLoading = false;
    })());
  }
  if(!globeTopo){
    tasks.push((async () => {
      try {
        const r = await fetch("https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json");
        if(r.ok) globeTopo = await r.json();
      } catch(e) {}
    })());
  }
  if(tasks.length){
    await Promise.all(tasks);
    if(currentPage === "maps" && activeMapTab === "vn"){
      const host = $("mapWorkspace");
      if(host) renderVietnamMap(host);
    }
  }
}

function buildVietnamMergedFeatures(){
  if(!vnTopoCache || typeof topojson === "undefined") return [];
  const objKey = Object.keys(vnTopoCache.objects)[0];
  const obj = vnTopoCache.objects[objKey];
  const geoms = obj.geometries || [];
  const grouped = {};
  geoms.forEach(g => {
    const p = g.properties || {};
    const candidates = [p.name, p["hc-key"], p.NAME_1, p.Ten_Tinh, p.id].filter(Boolean);
    let newId = null;
    for(const c of candidates){
      const key = normVN(c);
      if(oldToNewMap[key]){ newId = oldToNewMap[key]; break; }
    }
    if(newId){
      if(!grouped[newId]) grouped[newId] = [];
      grouped[newId].push(g);
    }
  });
  return vnUnits.map((u, idx) => {
    const gs = grouped[u.id];
    if(!gs || !gs.length) return null;
    const geom = topojson.merge(vnTopoCache, gs);
    return {
      type:"Feature",
      id:u.id,
      properties:u,
      color:vnPalette[idx % vnPalette.length],
      geometry:geom
    };
  }).filter(Boolean);
}

function vnViewBoxString(){
  const W = 600, H = 730;
  const w = W / vnZoomLevel, h = H / vnZoomLevel;
  const x = (W - w) / 2, y = (H - h) / 2;
  return `${x.toFixed(1)} ${y.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`;
}
function zoomVnMap(delta){
  if(delta === 0) vnZoomLevel = 1;
  else vnZoomLevel = Math.max(1, Math.min(2.8, +(vnZoomLevel + delta).toFixed(2)));
  const svg = $("vnMapSvg");
  if(svg) svg.setAttribute("viewBox", vnViewBoxString());
}
function showMapTooltip(evt, title, sub){
  const tip = $("vnMapTooltip");
  const stage = $("vnMapStage");
  if(!tip || !stage) return;
  const r = stage.getBoundingClientRect();
  tip.innerHTML = `<strong>${escapeHTML(title)}</strong><br><span>${escapeHTML(sub)}</span>`;
  tip.style.left = (evt.clientX - r.left) + "px";
  tip.style.top = (evt.clientY - r.top) + "px";
  tip.classList.add("show");
}
function hideMapTooltip(){
  const tip = $("vnMapTooltip");
  if(tip) tip.classList.remove("show");
}

function renderVietnamMap(host){
  const allItems = [...vnUnits, ...vnIslands];
  const regions = [...new Set(vnUnits.map(u => u.region))];
  const matchesFilter = item => {
    const qOk = normSearch(item.name + " " + (item.merged || "")).includes(normSearch(vnSearchTerm));
    if(!qOk) return false;
    if(vnRegionFilter === "all") return true;
    if(vnRegionFilter === "islands") return !item.merged;
    return item.region === vnRegionFilter;
  };
  const filtered = allItems.filter(matchesFilter);
  const selected = allItems.find(u => u.id === selectedVnId) || vnUnits[0];

  if(!vnTopoCache && !vnTopoLoading){
    ensureMapTopos();
  }

  let svgMapContent = "";
  if(vnTopoCache && typeof d3 !== "undefined" && typeof topojson !== "undefined"){
    const mergedFeatures = buildVietnamMergedFeatures();
    const proj = d3.geoMercator()
      .center([107.6, 15.9])
      .scale(1950)
      .translate([300, 365]);
    const pathGen = d3.geoPath(proj);

    let neighborsSvg = "";
    if(globeTopo){
      const worldFeats = topojson.feature(globeTopo, globeTopo.objects.countries).features;
      const neighborIds = new Set(["156", "418", "764", "116", "104"]);
      neighborsSvg = worldFeats.filter(f => neighborIds.has(String(f.id))).map(f => {
        const dStr = pathGen(f) || "";
        return `<path d="${dStr}" fill="#e5d7be" stroke="#8c7357" stroke-width="0.8" stroke-dasharray="4,3"/>`;
      }).join("");
    }

    const [cnX, cnY] = proj([104.5, 23.3]);
    const [laX, laY] = proj([103.5, 18.8]);
    const [thX, thY] = proj([101.6, 15.6]);
    const [khX, khY] = proj([104.2, 12.6]);
    const [hnX, hnY] = proj([109.8, 19.2]);

    svgMapContent = `
      ${neighborsSvg}
      <text class="vn-bg-label" x="${cnX}" y="${cnY}" font-size="13">TRUNG QUỐC</text>
      <text class="vn-bg-label" x="${laX}" y="${laY}" font-size="12" transform="rotate(52 ${laX} ${laY})">LÀO</text>
      <text class="vn-bg-label" x="${thX}" y="${thY}" font-size="11">THÁI LAN</text>
      <text class="vn-bg-label" x="${khX}" y="${khY}" font-size="11">CAM PU CHIA</text>
      <text class="vn-bg-label" x="${hnX}" y="${hnY}" font-size="9" opacity="0.5">ĐẢO HẢI NAM</text>
      ${mergedFeatures.map(f => {
        const dStr = pathGen(f) || "";
        const [cx, cy] = pathGen.centroid(f);
        const isAct = f.id === selected.id;
        const isDim = !matchesFilter(f.properties);
        const tipName = escapeHTML(f.properties.name).replace(/'/g, "\\'");
        const tipSub = escapeHTML(f.properties.region + " • " + f.properties.type).replace(/'/g, "\\'");
        return `<g>
          <path class="vn-poly ${isAct?'active':''} ${isDim?'dim':''}" d="${dStr}" fill="${f.color}"
            onclick="selectVnUnit('${f.id}')"
            onmousemove="showMapTooltip(event, '${tipName}', '${tipSub}')"
            onmouseleave="hideMapTooltip()">
            <title>${escapeHTML(f.properties.name)} (${escapeHTML(f.properties.merged)})</title>
          </path>
          ${Number.isFinite(cx) && Number.isFinite(cy) ? `<text class="vn-label" x="${cx}" y="${cy}">${escapeHTML(f.properties.name.replace('TP. ',''))}</text>` : ''}
        </g>`;
      }).join("")}
      ${vnIslands.map(isl => {
        const [ix, iy] = proj([isl.lon, isl.lat]);
        const isAct = isl.id === selected.id;
        const isArch = isl.type === "Quần đảo";
        const tipName = escapeHTML(isl.name).replace(/'/g, "\\'");
        const tipSub = escapeHTML(isl.lat.toFixed(1) + "°B, " + isl.lon.toFixed(1) + "°Đ • " + isl.type).replace(/'/g, "\\'");
        return `<g class="vn-node ${isAct?'active':''}" onclick="selectVnUnit('${isl.id}')"
          onmousemove="showMapTooltip(event, '${tipName}', '${tipSub}')"
          onmouseleave="hideMapTooltip()">
          ${isArch ? `<circle cx="${ix}" cy="${iy}" r="18" fill="rgba(200,146,22,.2)" stroke="#a63228" stroke-width="1.2" stroke-dasharray="3,2"/>` : ''}
          <circle class="vn-pin" cx="${ix}" cy="${iy}" r="5.5" fill="#c89216" stroke="#23170f" stroke-width="1.4"/>
          <text class="vn-label" x="${ix}" y="${iy+13}">${escapeHTML(isl.name.replace('Quần đảo ','QĐ. '))}</text>
        </g>`;
      }).join("")}
    `;
  } else {
    svgMapContent = `<text x="300" y="360" text-anchor="middle" font-size="14" font-weight="700" fill="#124e66">🧭 Đang tải dữ liệu bản đồ địa phận 34 tỉnh/thành...</text>`;
  }

  const hasLessons = Boolean(PAGE_FILES[currentUser.role] && PAGE_FILES[currentUser.role].lessons);
  const hasQuiz = Boolean(PAGE_FILES[currentUser.role] && PAGE_FILES[currentUser.role].practice);

  host.innerHTML = `
    <div class="map-workspace">
      <div class="map-stage-wrap">
        <div class="map-stage-toolbar">
          <input class="search toolbar-search" placeholder="🔍 Tìm tỉnh, thành phố, quần đảo..." value="${escapeHTML(vnSearchTerm)}" oninput="vnSearchTerm=this.value;renderVietnamMap($('mapWorkspace'))" aria-label="Tìm địa danh Việt Nam">
          <select class="form-control" style="width:auto;margin:0" aria-label="Lọc theo vùng kinh tế" onchange="vnRegionFilter=this.value;renderVietnamMap($('mapWorkspace'))">
            <option value="all" ${vnRegionFilter==='all'?'selected':''}>Tất cả vùng (34 tỉnh + 8 đảo)</option>
            ${regions.map(r => `<option value="${escapeHTML(r)}" ${vnRegionFilter===r?'selected':''}>${escapeHTML(r)}</option>`).join("")}
            <option value="islands" ${vnRegionFilter==='islands'?'selected':''}>Biển đảo &amp; Quần đảo</option>
          </select>
        </div>

        <div class="map-stage" id="vnMapStage">
          <div class="map-zoom-controls" aria-label="Điều khiển thu phóng bản đồ">
            <button type="button" class="map-ctrl-btn" onclick="zoomVnMap(0.35)" title="Phóng to" aria-label="Phóng to">＋</button>
            <button type="button" class="map-ctrl-btn" onclick="zoomVnMap(-0.35)" title="Thu nhỏ" aria-label="Thu nhỏ">－</button>
            <button type="button" class="map-ctrl-btn" onclick="zoomVnMap(0)" title="Đặt lại tỉ lệ" aria-label="Đặt lại">⟲</button>
          </div>
          <div class="map-tooltip" id="vnMapTooltip" aria-hidden="true"></div>

          <svg id="vnMapSvg" class="map-svg" viewBox="${vnViewBoxString()}" role="img" aria-label="Bản đồ 34 tỉnh thành Việt Nam sau sáp nhập 2025">
            <defs>
              <pattern id="gridSea" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(18,78,102,.12)" stroke-width="1"/>
              </pattern>
            </defs>
            <rect width="600" height="730" fill="url(#gridSea)"/>
            <g transform="translate(538,60)" opacity="0.88">
              <circle r="24" fill="#fffdf7" stroke="#2e2017" stroke-width="1.6"/>
              <polygon points="0,-20 4.5,-4.5 20,0 4.5,4.5 0,20 -4.5,4.5 -20,0 -4.5,-4.5" fill="#c89216" stroke="#2e2017" stroke-width="1"/>
              <text x="0" y="-27" text-anchor="middle" font-size="10" font-weight="800" fill="#23170f">B</text>
            </g>
            ${svgMapContent}
            <text x="452" y="455" font-family="Cinzel,serif" font-size="19" font-weight="700" fill="#124254" opacity="0.52" transform="rotate(-24 452 455)" pointer-events="none">BIỂN ĐÔNG</text>
          </svg>

          <details class="map-legend">
            <summary>🧭 Chú giải bản đồ</summary>
            <div class="map-legend-list">
              <div class="map-legend-row"><span class="swatch" style="background:#a63228"></span><span>Đơn vị đang chọn</span></div>
              <div class="map-legend-row"><span class="swatch" style="background:#dfb45c"></span><span>34 Tỉnh / Thành phố (2025)</span></div>
              <div class="map-legend-row"><span class="swatch" style="background:#c89216"></span><span>Đảo &amp; Quần đảo (Hoàng Sa, Trường Sa)</span></div>
            </div>
          </details>
        </div>

        <div class="map-hint-bar">
          <span>🗺️ Di chuột để xem nhanh tọa độ &amp; bấm trực tiếp vào từng địa phận trên hải đồ.</span>
          <span class="tabular"><b>${filtered.length}</b> / ${allItems.length} địa danh</span>
        </div>
      </div>

      <div class="map-detail-col">
        <section class="scroll-card dossier-card" aria-live="polite">
          <div class="flex-between mb-sm">
            <span class="tag ${selected.type==='Thành phố TW'?'tag-crimson':(selected.type.includes('đảo')||selected.type.includes('Đảo')?'tag-gold':'')}">${escapeHTML(selected.type)}</span>
            <span class="muted">Hồ sơ Vùng đất</span>
          </div>
          <h2 class="display-font">${escapeHTML(selected.name)}</h2>

          ${selected.merged ? `
            <div class="dossier-meta">
              <div class="dossier-meta-item"><small>Vùng kinh tế</small><strong>${escapeHTML(selected.region)}</strong></div>
              <div class="dossier-meta-item"><small>Trung tâm HC</small><strong>${escapeHTML(selected.center)}</strong></div>
              <div class="dossier-meta-item"><small>Diện tích</small><strong>${escapeHTML(selected.area)}</strong></div>
              <div class="dossier-meta-item"><small>Dân số</small><strong>${escapeHTML(selected.pop)}</strong></div>
            </div>
            <div class="notice notice-gold">
              <b>🔄 Sáp nhập 2025:</b> ${escapeHTML(selected.merged)}
            </div>
            <p class="mb-sm"><b>🎭 Văn hóa đặc trưng:</b> ${escapeHTML(selected.culture)}</p>
            <p><b>🍜 Đặc sản nổi tiếng:</b> ${escapeHTML(selected.specialty)}</p>
          ` : `
            <div class="dossier-meta">
              <div class="dossier-meta-item"><small>Đơn vị quản lí</small><strong>${escapeHTML(selected.unit)}</strong></div>
              <div class="dossier-meta-item"><small>Tọa độ</small><strong>${selected.lat.toFixed(1)}°B, ${selected.lon.toFixed(1)}°Đ</strong></div>
            </div>
            <p class="mb-sm"><b>📍 Vị trí địa lí:</b> ${escapeHTML(selected.pos)}</p>
            <hr class="route-divider">
            <p class="mb-sm"><b>🌊 Đặc điểm nổi bật:</b> ${escapeHTML(selected.detail)}</p>
            <p><b>🐚 Tài nguyên &amp; Đặc sản:</b> ${escapeHTML(selected.specialty)}</p>
          `}

          <hr class="route-divider">
          <div class="btn-group">
            ${hasLessons ? `<button class="btn btn-ocean btn-small" onclick="openLesson(15)">📜 Bài học 34 tỉnh</button>` : ""}
            ${hasQuiz ? `<button class="btn btn-gold btn-small" onclick="quizGradeFilter='12';navigate('practice')">🪙 Luyện Quiz Lớp 12</button>` : ""}
          </div>
        </section>

        <section class="scroll-card">
          <div class="flex-between mb-sm">
            <h4>🧭 Chọn nhanh địa danh</h4>
            <span class="muted tabular">${filtered.length} mục</span>
          </div>
          <div class="quick-chips-scroll">
            ${filtered.length ? filtered.map(u => `<button type="button" class="chip-btn ${u.id===selected.id?'active':''}" onclick="selectVnUnit('${u.id}')">${escapeHTML(u.name)}</button>`).join("") : `<span class="muted">Không có địa danh khớp bộ lọc.</span>`}
          </div>
        </section>
      </div>
    </div>`;
}
function selectVnUnit(id){
  selectedVnId = id;
  renderVietnamMap($("mapWorkspace"));
}

/* ---- 2. QUẢ CẦU THẾ GIỚI 3D XOAY ĐƯỢC ---- */
const continentColors = {
  asia:"#dfb45c", europe:"#d58470", africa:"#8fb67c",
  north_america:"#a98db0", south_america:"#b4c77b",
  oceania:"#6ea5a3", antarctica:"#eeeae0"
};
const isoToContinent = {
  "004":"asia","031":"asia","048":"asia","050":"asia","051":"asia","064":"asia","096":"asia","104":"asia","116":"asia","144":"asia","156":"asia","158":"asia","196":"asia","268":"asia","356":"asia","360":"asia","364":"asia","368":"asia","376":"asia","392":"asia","398":"asia","400":"asia","408":"asia","410":"asia","414":"asia","417":"asia","418":"asia","422":"asia","458":"asia","462":"asia","496":"asia","512":"asia","524":"asia","586":"asia","608":"asia","626":"asia","634":"asia","682":"asia","702":"asia","704":"asia","760":"asia","762":"asia","764":"asia","784":"asia","792":"asia","795":"asia","860":"asia","887":"asia","275":"asia",
  "008":"europe","020":"europe","040":"europe","056":"europe","070":"europe","100":"europe","112":"europe","191":"europe","203":"europe","208":"europe","233":"europe","246":"europe","250":"europe","276":"europe","300":"europe","348":"europe","352":"europe","372":"europe","380":"europe","428":"europe","440":"europe","442":"europe","498":"europe","499":"europe","528":"europe","578":"europe","616":"europe","620":"europe","642":"europe","643":"europe","688":"europe","703":"europe","705":"europe","724":"europe","752":"europe","756":"europe","804":"europe","807":"europe","826":"europe","-99":"europe",
  "012":"africa","024":"africa","072":"africa","108":"africa","120":"africa","140":"africa","148":"africa","174":"africa","178":"africa","180":"africa","204":"africa","226":"africa","231":"africa","232":"africa","262":"africa","266":"africa","270":"africa","288":"africa","324":"africa","384":"africa","404":"africa","426":"africa","430":"africa","434":"africa","450":"africa","454":"africa","466":"africa","478":"africa","504":"africa","508":"africa","516":"africa","562":"africa","566":"africa","624":"africa","646":"africa","686":"africa","694":"africa","706":"africa","710":"africa","716":"africa","728":"africa","729":"africa","732":"africa","748":"africa","768":"africa","788":"africa","800":"africa","818":"africa","834":"africa","854":"africa","894":"africa",
  "044":"north_america","084":"north_america","124":"north_america","188":"north_america","192":"north_america","214":"north_america","222":"north_america","304":"north_america","320":"north_america","332":"north_america","340":"north_america","388":"north_america","484":"north_america","558":"north_america","591":"north_america","630":"north_america","840":"north_america",
  "032":"south_america","068":"south_america","076":"south_america","152":"south_america","170":"south_america","218":"south_america","238":"south_america","328":"south_america","600":"south_america","604":"south_america","740":"south_america","858":"south_america","862":"south_america",
  "036":"oceania","090":"oceania","242":"oceania","540":"oceania","548":"oceania","554":"oceania","598":"oceania",
  "010":"antarctica","260":"antarctica"
};

function inferContinentFromLonLat(lon, lat){
  if(lat < -60) return "antarctica";
  if(lon < -28) return lat > 12 ? "north_america" : "south_america";
  if(lon >= 110 && lat < -10) return "oceania";
  if(lon >= -20 && lon <= 52 && lat < 35 && !(lon > 32 && lat > 12)) return "africa";
  if(lon >= -25 && lon <= 60 && lat >= 35) return "europe";
  return "asia";
}
function inferOceanFromLonLat(lon, lat){
  if(lat > 66) return "arctic";
  if(lat < -58) return "southern";
  if(lon > 20 && lon < 120 && lat < 25) return "indian";
  if(lon >= -70 && lon <= 20) return "atlantic";
  return "pacific";
}

function renderWorldGlobe(host){
  const isZoomed = Boolean(globeZoomContinent);
  host.innerHTML = `
    <div class="map-workspace">
      <div class="map-stage-wrap">
        <div class="map-stage-toolbar">
          <strong>🌍 ${isZoomed ? 'Khám phá: ' + escapeHTML(globeZoomContinent.name) : 'Quả cầu Địa lí Thế giới 3D'}</strong>
          ${isZoomed
            ? `<button class="btn btn-ocean btn-small" onclick="resetWorldGlobe()">← Quay lại toàn cầu</button>`
            : `<span class="tag">7 Châu lục &amp; 5 Đại dương</span>`}
        </div>
        <div class="map-stage">
          <canvas id="globeCanvas" class="globe-canvas" width="560" height="470"></canvas>
        </div>
        <div class="map-hint-bar">
          <span>${isZoomed
            ? '🗺️ Bấm trực tiếp vào lãnh thổ quốc gia bất kỳ để xem hồ sơ chi tiết.'
            : '🖱️ Kéo để xoay 360° • Bấm vào Châu lục để phóng to hoặc Đại dương để xem thông số.'}</span>
        </div>
      </div>

      <div class="map-detail-col">
        <section class="scroll-card" id="globeInfoPanel" aria-live="polite">
          ${renderGlobeInfoHTML()}
        </section>
        <section class="scroll-card">
          ${!isZoomed ? `
            <h4 class="mb-sm">🧭 Chọn nhanh Châu lục (Phóng to)</h4>
            <div class="chip-group mb-md">
              ${continentsData.map(c => `<button type="button" class="chip-btn" onclick="zoomToContinent('${c.id}')">${escapeHTML(c.name)}</button>`).join("")}
            </div>
            <h4 class="mb-sm">🌊 Chọn nhanh Đại dương</h4>
            <div class="chip-group">
              ${oceansData.map(o => `<button type="button" class="chip-btn ${globeSelection && globeSelection.id===o.id?'active':''}" onclick="selectOcean('${o.id}')">${escapeHTML(o.name)}</button>`).join("")}
            </div>
          ` : `
            <h4 class="mb-sm">🏳️ Quốc gia tiêu biểu tại ${escapeHTML(globeZoomContinent.name)}</h4>
            <div class="chip-group">
              ${globeZoomContinent.countries.map((ct, idx) => `<button type="button" class="chip-btn ${globeSelection && globeSelection.name===ct.name?'active':''}" onclick="selectCountryInContinent(${idx})">${escapeHTML(ct.name)}</button>`).join("")}
            </div>
          `}
        </section>
      </div>
    </div>`;

  initAndDrawGlobe();
}

function renderGlobeInfoHTML(){
  if(!globeSelection){
    return `<span class="tag tag-gold mb-sm">HẢI TRÌNH TOÀN CẦU</span>
      <h3>Sẵn sàng thám hiểm Trái Đất</h3>
      <p class="muted mt-sm">Xoay quả cầu bên trái và <b>bấm trực tiếp lên mảng lãnh thổ Châu lục</b> để phóng to, hoặc bấm lên <b>vùng biển Đại dương</b> để xem dữ liệu hải dương học.</p>`;
  }
  if(globeSelection.kind === "ocean"){
    const o = globeSelection;
    return `<span class="tag mb-sm">🌊 ĐẠI DƯƠNG</span>
      <h2 class="display-font">${escapeHTML(o.name)}</h2>
      <div class="dossier-meta">
        <div class="dossier-meta-item"><small>Diện tích</small><strong>${escapeHTML(o.area)}</strong></div>
        <div class="dossier-meta-item"><small>Độ sâu</small><strong>${escapeHTML(o.depth)}</strong></div>
      </div>
      <p>${escapeHTML(o.desc)}</p>`;
  }
  if(globeSelection.kind === "continent"){
    const c = globeSelection;
    return `<span class="tag tag-gold mb-sm">🗺️ CHÂU LỤC (ĐÃ PHÓNG TO)</span>
      <h2 class="display-font">${escapeHTML(c.name)}</h2>
      <div class="dossier-meta">
        <div class="dossier-meta-item"><small>Diện tích</small><strong>${escapeHTML(c.area)}</strong></div>
        <div class="dossier-meta-item"><small>Dân số</small><strong>${escapeHTML(c.pop)}</strong></div>
      </div>
      <p>${escapeHTML(c.desc)}</p>`;
  }
  const ct = globeSelection;
  return `<span class="tag tag-crimson mb-sm">🏳️ LÃNH THỔ QUỐC GIA</span>
    <h2 class="display-font">${escapeHTML(ct.name)}</h2>
    <div class="dossier-meta">
      <div class="dossier-meta-item"><small>Thủ đô</small><strong>${escapeHTML(ct.capital)}</strong></div>
      <div class="dossier-meta-item"><small>Vị trí</small><strong>${escapeHTML(ct.pos)}</strong></div>
    </div>
    <p><b>✨ Đặc điểm nổi bật:</b> ${escapeHTML(ct.feat)}</p>`;
}

function zoomToContinent(id){
  const c = continentsData.find(x => x.id === id);
  if(!c) return;
  globeZoomContinent = c;
  globeRot = [-c.center[0], -c.center[1], 0];
  globeSelection = Object.assign({kind:"continent"}, c);
  renderWorldGlobe($("mapWorkspace"));
}
function resetWorldGlobe(){
  globeZoomContinent = null;
  globeSelection = null;
  globeRot = [-100, -16, 0];
  renderWorldGlobe($("mapWorkspace"));
}
function selectOcean(id){
  const o = oceansData.find(x => x.id === id);
  if(!o) return;
  globeRot = [-o.lon, -o.lat, 0];
  globeSelection = Object.assign({kind:"ocean"}, o);
  renderWorldGlobe($("mapWorkspace"));
}
function selectCountryInContinent(idx){
  if(!globeZoomContinent) return;
  const ct = globeZoomContinent.countries[idx];
  globeRot = [-ct.lon, -ct.lat, 0];
  globeSelection = Object.assign({kind:"country"}, ct);
  renderWorldGlobe($("mapWorkspace"));
}

async function initAndDrawGlobe(){
  const canvas = $("globeCanvas");
  if(!canvas || typeof d3 === "undefined") return;
  if(!globeTopo){
    try {
      const res = await fetch("https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json");
      if(res.ok) globeTopo = await res.json();
    } catch(e) { globeTopo = null; }
  }

  let countriesGeo = null;
  if(globeTopo && typeof topojson !== "undefined"){
    countriesGeo = topojson.feature(globeTopo, globeTopo.objects.countries);
  }

  let currentProj = null;
  function draw(){
    const ctx = canvas.getContext("2d");
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    const baseScale = Math.min(w, h) * 0.43;
    const scale = globeZoomContinent ? baseScale * globeZoomContinent.scaleMul : baseScale;
    const proj = d3.geoOrthographic().scale(scale).translate([w/2, h/2]).rotate(globeRot).clipAngle(90);
    currentProj = proj;
    const path = d3.geoPath(proj, ctx);

    ctx.beginPath();
    path({type:"Sphere"});
    const grad = ctx.createRadialGradient(w*0.42, h*0.38, scale*0.15, w/2, h/2, scale);
    grad.addColorStop(0, "#348ca4");
    grad.addColorStop(0.7, "#124e66");
    grad.addColorStop(1, "#0a2733");
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#c89216";
    ctx.stroke();

    ctx.beginPath();
    path(d3.geoGraticule10());
    ctx.strokeStyle = "rgba(255,253,247,0.16)";
    ctx.lineWidth = 0.7;
    ctx.stroke();

    if(countriesGeo){
      countriesGeo.features.forEach((f, idx) => {
        const cid = isoToContinent[String(f.id)] || "asia";
        const isSelectedPoly = globeSelection && globeSelection.kind === "country" && globeSelection.isoId && String(globeSelection.isoId) === String(f.id);
        ctx.beginPath();
        path(f);
        if(isSelectedPoly) ctx.fillStyle = "#eab949";
        else if(!globeZoomContinent) ctx.fillStyle = continentColors[cid] || "#e5d2ab";
        else if(cid === globeZoomContinent.id) ctx.fillStyle = vnPalette[idx % vnPalette.length];
        else ctx.fillStyle = "rgba(220,200,165,0.4)";
        ctx.fill();
        ctx.strokeStyle = isSelectedPoly ? "#a63228" : (globeZoomContinent ? "#3c291b" : "rgba(60,41,27,0.35)");
        ctx.lineWidth = isSelectedPoly ? 2.1 : (globeZoomContinent ? 0.9 : 0.45);
        ctx.stroke();
      });
    }

    const centerGeo = [-globeRot[0], -globeRot[1]];
    const drawLabel = (lon, lat, text, bg, fg) => {
      if(d3.geoDistance([lon, lat], centerGeo) > Math.PI / 2 - 0.12) return;
      const p = proj([lon, lat]);
      if(!p) return;
      ctx.font = "700 11px 'Be Vietnam Pro', sans-serif";
      const tw = ctx.measureText(text).width;
      ctx.fillStyle = bg;
      ctx.fillRect(p[0] - tw/2 - 5, p[1] - 9, tw + 10, 17);
      ctx.strokeStyle = "rgba(60,41,27,0.45)";
      ctx.lineWidth = 0.8;
      ctx.strokeRect(p[0] - tw/2 - 5, p[1] - 9, tw + 10, 17);
      ctx.fillStyle = fg;
      ctx.textAlign = "center";
      ctx.fillText(text, p[0], p[1] + 4);
    };

    if(!globeZoomContinent){
      continentsData.forEach(c => drawLabel(c.center[0], c.center[1], c.name, "rgba(255,253,247,0.92)", "#23170f"));
      oceansData.forEach(o => drawLabel(o.lon, o.lat, o.name, "rgba(18,78,102,0.88)", "#fffdf7"));
    } else {
      globeZoomContinent.countries.forEach(ct => drawLabel(ct.lon, ct.lat, ct.name, "rgba(255,253,247,0.92)", "#8f281f"));
    }
  }

  draw();

  canvas.onpointerdown = (e) => {
    globeDragging = true;
    globeMoved = false;
    globeDragStart = {x:e.clientX, y:e.clientY, rot:[...globeRot]};
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = (e) => {
    if(!globeDragging || !globeDragStart) return;
    const dx = e.clientX - globeDragStart.x;
    const dy = e.clientY - globeDragStart.y;
    if(Math.abs(dx) > 4 || Math.abs(dy) > 4) globeMoved = true;
    const sens = globeZoomContinent ? 0.22 : 0.38;
    globeRot = [
      globeDragStart.rot[0] + dx * sens,
      Math.max(-85, Math.min(85, globeDragStart.rot[1] - dy * sens)),
      0
    ];
    draw();
  };
  canvas.onpointerup = (e) => {
    globeDragging = false;
    if(globeMoved || !currentProj) return;
    const rect = canvas.getBoundingClientRect();
    const sx = (e.clientX - rect.left) * (canvas.width / rect.width);
    const sy = (e.clientY - rect.top) * (canvas.height / rect.height);
    const lonLat = currentProj.invert([sx, sy]);
    if(!lonLat || !Number.isFinite(lonLat[0])) return;

    let hitFeat = null;
    if(countriesGeo){
      hitFeat = countriesGeo.features.find(f => d3.geoContains(f, lonLat));
    }

    if(!globeZoomContinent){
      if(hitFeat){
        const cid = isoToContinent[String(hitFeat.id)] || inferContinentFromLonLat(lonLat[0], lonLat[1]);
        zoomToContinent(cid);
      } else {
        const oid = inferOceanFromLonLat(lonLat[0], lonLat[1]);
        selectOcean(oid);
      }
    } else if(hitFeat){
      const rawName = (hitFeat.properties && hitFeat.properties.name) || "Quốc gia";
      const curated = globeZoomContinent.countries.find(ct =>
        rawName.toLowerCase().includes("viet") && ct.name.includes("Việt") ||
        rawName.toLowerCase().includes("japan") && ct.name.includes("Nhật") ||
        rawName.toLowerCase().includes("china") && ct.name.includes("Trung Quốc") ||
        rawName.toLowerCase().includes("india") && ct.name.includes("Ấn Độ") ||
        rawName.toLowerCase().includes("korea") && ct.name.includes("Hàn Quốc") ||
        rawName.toLowerCase().includes("saudi") && ct.name.includes("Ả Rập") ||
        rawName.toLowerCase().includes("france") && ct.name.includes("Pháp") ||
        rawName.toLowerCase().includes("germany") && ct.name.includes("Đức") ||
        rawName.toLowerCase().includes("russia") && ct.name.includes("Nga") ||
        rawName.toLowerCase().includes("united kingdom") && ct.name.includes("Anh") ||
        rawName.toLowerCase().includes("italy") && ct.name.includes("I-ta-li-a") ||
        rawName.toLowerCase().includes("united states") && ct.name.includes("Hoa Kỳ") ||
        rawName.toLowerCase().includes("canada") && ct.name.includes("Canada") ||
        rawName.toLowerCase().includes("mexico") && ct.name.includes("Mexico") ||
        rawName.toLowerCase().includes("brazil") && ct.name.includes("Brazil") ||
        rawName.toLowerCase().includes("argentina") && ct.name.includes("Argentina") ||
        rawName.toLowerCase().includes("chile") && ct.name.includes("Chile") ||
        rawName.toLowerCase().includes("australia") && ct.name.includes("Ô-xtrây-li-a") ||
        rawName.toLowerCase().includes("new zealand") && ct.name.includes("New Zealand") ||
        rawName.toLowerCase().includes("egypt") && ct.name.includes("Ai Cập") ||
        rawName.toLowerCase().includes("south africa") && ct.name.includes("Nam Phi") ||
        rawName.toLowerCase().includes("nigeria") && ct.name.includes("Nigeria") ||
        rawName.toLowerCase().includes("kenya") && ct.name.includes("Kenya")
      );
      if(curated){
        globeSelection = Object.assign({kind:"country", isoId:hitFeat.id}, curated);
      } else {
        const cid = isoToContinent[String(hitFeat.id)] || globeZoomContinent.id;
        const contObj = continentsData.find(c => c.id === cid) || globeZoomContinent;
        globeSelection = {
          kind:"country",
          isoId:hitFeat.id,
          name:rawName,
          capital:"Đang tra cứu trên hải đồ",
          pos:`${contObj.name} (${lonLat[1].toFixed(1)}°, ${lonLat[0].toFixed(1)}°)`,
          feat:`Lãnh thổ quốc gia ${rawName} nằm trong phạm vi địa lí của ${contObj.name}.`
        };
      }
      renderWorldGlobe($("mapWorkspace"));
    }
  };
}

/* ---- 3. BẢN ĐỒ CHUYÊN ĐỀ & LỚP CHỒNG TƯƠNG TÁC ---- */
function renderThematicMap(host){
  const themes = {
    climate:{title:"Hải đồ Khí hậu Việt Nam", icon:"🌦️",
      points:["Miền khí hậu phía Bắc (từ dãy Bạch Mã trở ra): nhiệt đới ẩm gió mùa có mùa đông lạnh (2–3 tháng dưới 18°C).",
              "Miền khí hậu phía Nam (từ dãy Bạch Mã trở vào): cận xích đạo gió mùa, nóng quanh năm, phân hóa 2 mùa mưa – khô rõ rệt.",
              "Khí hậu Biển Đông: mang tính hải dương điều hòa, chịu ảnh hưởng mạnh của bão nhiệt đới từ tháng 6 đến tháng 11."]},
    population:{title:"Hải đồ Mật độ Dân cư & Đô thị", icon:"👥",
      points:["Đồng bằng sông Hồng & Đồng bằng sông Cửu Long: mật độ dân số cao nhất cả nước (TP.HCM mở rộng 13,6 triệu dân và Hà Nội 8,8 triệu dân).",
              "Trung du miền núi Bắc Bộ & Tây Nguyên: mật độ thấp hơn nhưng giàu bản sắc đa dân tộc.",
              "Đô thị hóa tăng nhanh quanh 6 thành phố trực thuộc Trung ương sau sáp nhập 2025."]},
    economy:{title:"Hải đồ 7 Vùng Kinh tế - Xã hội", icon:"🏭",
      points:["Đông Nam Bộ: đầu tàu công nghiệp, cảng biển và dịch vụ công nghệ cao.",
              "Đồng bằng sông Hồng: trung tâm hành chính, giáo dục, công nghệ và nông nghiệp thâm canh.",
              "Đồng bằng sông Cửu Long: vùng trọng điểm sản xuất lương thực, trái cây và thủy sản xuất khẩu."]}
  };
  const t = themes[activeThematic];
  const canMultiLayer = typeof SketchMap !== "undefined" && typeof API !== "undefined";

  host.innerHTML = `
    ${canMultiLayer ? `<div id="multiLayerHost" class="mb-md"></div>` : ""}
    <div class="panel">
      <div class="panel-head">
        <h2>🧭 Kiến thức Chuyên đề Địa lí Việt Nam</h2>
        <div class="chip-scroll">
          <button type="button" class="chip-btn ${activeThematic==='climate'?'active':''}" onclick="activeThematic='climate';renderThematicMap($('mapWorkspace'))">🌦️ Khí hậu</button>
          <button type="button" class="chip-btn ${activeThematic==='population'?'active':''}" onclick="activeThematic='population';renderThematicMap($('mapWorkspace'))">👥 Dân cư</button>
          <button type="button" class="chip-btn ${activeThematic==='economy'?'active':''}" onclick="activeThematic='economy';renderThematicMap($('mapWorkspace'))">🏭 Vùng kinh tế</button>
        </div>
      </div>
      <div class="detail-head mb-md">
        <div class="card-icon">${t.icon}</div>
        <div>
          <h3>${t.title}</h3>
          <span class="muted">Tóm lược trọng tâm theo chương trình Địa lí 12</span>
        </div>
      </div>
      ${t.points.map((pt, i) => `<div class="activity"><div class="activity-icon tabular">${i+1}</div><div class="activity-body"><p>${pt}</p></div></div>`).join("")}
    </div>`;

  if(canMultiLayer){
    SketchMap.render($("multiLayerHost"), {mode:"layers"});
  }
}
