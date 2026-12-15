/* =================== BẢN ĐỒ VIỆT NAM (34 TỈNH/THÀNH 2025 + ĐẢO) & QUẢ CẦU 3D =================== */
function switchMapTab(tab){
  activeMapTab = tab;
  renderPage();
}
function renderMapWorkspace(){
  const host = document.getElementById("mapWorkspace");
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
  // 11 giữ nguyên
  hanoi:"hanoi", hue:"hue", thuathienhue:"hue", caobang:"caobang", laichau:"laichau",
  dienbien:"dienbien", sonla:"sonla", langson:"langson", quangninh:"quangninh",
  thanhhoa:"thanhhoa", nghean:"nghean", hatinh:"hatinh",
  // 23 sáp nhập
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
  "#e2b555", "#d97f6c", "#8cb678", "#a88ab0", "#df655b",
  "#6fa7a5", "#d59b42", "#b5c978", "#d68d76", "#83a7c4"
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
      const host = document.getElementById("mapWorkspace");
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

function renderVietnamMap(host){
  const allItems = [...vnUnits, ...vnIslands];
  const filtered = allItems.filter(u => u.name.toLowerCase().includes(vnSearchTerm.toLowerCase()));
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

    // Neighboring countries backdrop (China, Laos, Thailand, Cambodia)
    let neighborsSvg = "";
    if(globeTopo){
      const worldFeats = topojson.feature(globeTopo, globeTopo.objects.countries).features;
      const neighborIds = new Set(["156", "418", "764", "116", "104"]); // CN, LA, TH, KH, MM
      neighborsSvg = worldFeats.filter(f => neighborIds.has(String(f.id))).map(f => {
        const dStr = pathGen(f) || "";
        return `<path d="${dStr}" fill="#e6d6b8" stroke="#8c6d4f" stroke-width="0.9" stroke-dasharray="4,3"/>`;
      }).join("");
    }

    const [cnX, cnY] = proj([104.5, 23.3]);
    const [laX, laY] = proj([103.5, 18.8]);
    const [thX, thY] = proj([101.6, 15.6]);
    const [khX, khY] = proj([104.2, 12.6]);
    const [hnX, hnY] = proj([109.8, 19.2]);

    svgMapContent = `
      ${neighborsSvg}
      <text class="vn-bg-label" x="${cnX}" y="${cnY}" font-size="14">TRUNG QUỐC</text>
      <text class="vn-bg-label" x="${laX}" y="${laY}" font-size="13" transform="rotate(52 ${laX} ${laY})">LÀO</text>
      <text class="vn-bg-label" x="${thX}" y="${thY}" font-size="12">THÁI LAN</text>
      <text class="vn-bg-label" x="${khX}" y="${khY}" font-size="12">CAM PU CHIA</text>
      <text class="vn-bg-label" x="${hnX}" y="${hnY}" font-size="9" opacity="0.55">ĐẢO HẢI NAM</text>
      ${mergedFeatures.map(f => {
        const dStr = pathGen(f) || "";
        const [cx, cy] = pathGen.centroid(f);
        const isAct = f.id === selected.id;
        return `<g>
          <path class="vn-poly ${isAct?'active':''}" d="${dStr}" fill="${f.color}" onclick="selectVnUnit('${f.id}')">
            <title>${escapeHTML(f.properties.name)} (${escapeHTML(f.properties.merged)})</title>
          </path>
          ${Number.isFinite(cx) && Number.isFinite(cy) ? `<text class="vn-label" x="${cx}" y="${cy}">${escapeHTML(f.properties.name.replace('TP. ',''))}</text>` : ''}
        </g>`;
      }).join("")}
      ${vnIslands.map(isl => {
        const [ix, iy] = proj([isl.lon, isl.lat]);
        const isAct = isl.id === selected.id;
        const isArch = isl.type === "Quần đảo";
        return `<g class="vn-node ${isAct?'active':''}" onclick="selectVnUnit('${isl.id}')">
          ${isArch ? `<circle cx="${ix}" cy="${iy}" r="18" fill="rgba(212,160,23,.22)" stroke="#a93226" stroke-width="1.2" stroke-dasharray="3,2"/>` : ''}
          <circle cx="${ix}" cy="${iy}" r="5.5" fill="#d4a017" stroke="#2b1810" stroke-width="1.5"/>
          <text class="vn-label" x="${ix}" y="${iy+13}" fill="#7b241c">${escapeHTML(isl.name.replace('Quần đảo ','QĐ. '))}</text>
        </g>`;
      }).join("")}
    `;
  } else {
    svgMapContent = `<text x="300" y="360" text-anchor="middle" font-size="15" font-weight="700" fill="#164e63">🧭 Đang tải dữ liệu bản đồ địa phận 34 tỉnh thành...</text>`;
  }

  host.innerHTML = `
    <div class="panel">
      <div class="panel-head">
        <h2>🇻🇳 Bản đồ Địa phận Việt Nam — 34 Tỉnh/Thành (Sau sáp nhập 2025) &amp; Biển Đảo</h2>
        <input class="search" style="width:240px" placeholder="Tìm tỉnh, thành phố, đảo..." value="${escapeHTML(vnSearchTerm)}" oninput="vnSearchTerm=this.value;renderVietnamMap(document.getElementById('mapWorkspace'))">
      </div>
      <div class="map-workspace">
        <div class="map-stage" style="padding:10px;background:radial-gradient(circle at 60% 50%, #a5cbc5 0%, #83b4ae 100%)">
          <svg viewBox="0 0 600 730" style="width:100%;height:auto;display:block">
            <defs>
              <pattern id="gridSea" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(22,78,99,.14)" stroke-width="1"/>
              </pattern>
            </defs>
            <rect width="600" height="730" fill="url(#gridSea)"/>
            <g transform="translate(535,62)" opacity="0.88">
              <circle r="26" fill="#fdf6e7" stroke="#4a2c18" stroke-width="2"/>
              <polygon points="0,-22 5,-5 22,0 5,5 0,22 -5,5 -22,0 -5,-5" fill="#d4a017" stroke="#4a2c18" stroke-width="1"/>
              <text x="0" y="-29" text-anchor="middle" font-size="10" font-weight="800" fill="#2b1810">B</text>
            </g>
            ${svgMapContent}
            <text x="455" y="455" font-family="Cinzel,serif" font-size="20" font-weight="700" fill="#124254" opacity="0.55" transform="rotate(-24 455 455)" pointer-events="none">BIỂN ĐÔNG</text>
          </svg>
          <div style="display:flex;gap:14px;flex-wrap:wrap;padding:8px 12px;font-size:12px;background:rgba(253,246,231,.92);border-radius:10px;margin-top:6px;border:1px solid var(--border)">
            <span>🗺️ <b>Bấm trực tiếp vào mảng địa phận</b> từng tỉnh/thành hoặc đảo để xem thông tin chi tiết</span>
          </div>
        </div>

        <div>
          <div class="scroll-card" style="padding:20px;margin-bottom:16px">
            <span class="tag ${selected.type==='Thành phố TW'?'tag-crimson':(selected.type.includes('đảo')||selected.type.includes('Đảo')?'tag-gold':'')}">${escapeHTML(selected.type)}</span>
            <h2 style="margin:10px 0 6px;color:var(--wood);font-size:24px">${escapeHTML(selected.name)}</h2>
            ${selected.merged ? `
              <p style="font-size:13.5px;margin:8px 0"><b>📍 Vùng:</b> ${escapeHTML(selected.region)}</p>
              <p style="font-size:13.5px;margin:8px 0"><b>🔄 Thông tin sáp nhập (2025):</b> ${escapeHTML(selected.merged)}</p>
              <p style="font-size:13.5px;margin:8px 0"><b>🏛️ Trung tâm hành chính:</b> ${escapeHTML(selected.center)}</p>
              <p style="font-size:13.5px;margin:8px 0"><b>📐 Diện tích &amp; Dân số:</b> ${escapeHTML(selected.area)} • ${escapeHTML(selected.pop)}</p>
              <hr class="route-divider">
              <p style="font-size:13.5px;line-height:1.65;margin-bottom:8px"><b>🎭 Văn hóa đặc trưng:</b> ${escapeHTML(selected.culture)}</p>
              <p style="font-size:13.5px;line-height:1.65"><b>🍜 Đặc sản nổi tiếng:</b> ${escapeHTML(selected.specialty)}</p>
            ` : `
              <p style="font-size:13.5px;margin:8px 0"><b>🏛️ Đơn vị quản lí:</b> ${escapeHTML(selected.unit)}</p>
              <p style="font-size:13.5px;margin:8px 0"><b>📍 Vị trí địa lí:</b> ${escapeHTML(selected.pos)}</p>
              <hr class="route-divider">
              <p style="font-size:13.5px;line-height:1.65;margin-bottom:8px"><b>🌊 Đặc điểm nổi bật:</b> ${escapeHTML(selected.detail)}</p>
              <p style="font-size:13.5px;line-height:1.65"><b>🐚 Đặc sản &amp; Tài nguyên:</b> ${escapeHTML(selected.specialty)}</p>
            `}
          </div>

          <div class="scroll-card" style="padding:16px">
            <div style="font-weight:700;font-size:13px;margin-bottom:10px;color:var(--wood)">Chọn nhanh (${filtered.length} địa danh):</div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;max-height:210px;overflow-y:auto">
              ${filtered.map(u => `<button class="chip-btn ${u.id===selected.id?'active':''}" onclick="selectVnUnit('${u.id}')">${escapeHTML(u.name)}</button>`).join("")}
            </div>
          </div>
        </div>
      </div>
    </div>`;
}
function selectVnUnit(id){
  selectedVnId = id;
  renderVietnamMap(document.getElementById("mapWorkspace"));
}

/* ---- 2. QUẢ CẦU THẾ GIỚI 3D XOAY ĐƯỢC (TƯƠNG TÁC TRỰC TIẾP TRÊN MẢNG ĐỊA PHẬN) ---- */
const continentColors = {
  asia:"#e2b555", europe:"#d97f6c", africa:"#8cb678",
  north_america:"#a88ab0", south_america:"#b5c978",
  oceania:"#6fa7a5", antarctica:"#f0ece1"
};
const isoToContinent = {
  // Asia
  "004":"asia","031":"asia","048":"asia","050":"asia","051":"asia","064":"asia","096":"asia","104":"asia","116":"asia","144":"asia","156":"asia","158":"asia","196":"asia","268":"asia","356":"asia","360":"asia","364":"asia","368":"asia","376":"asia","392":"asia","398":"asia","400":"asia","408":"asia","410":"asia","414":"asia","417":"asia","418":"asia","422":"asia","458":"asia","462":"asia","496":"asia","512":"asia","524":"asia","586":"asia","608":"asia","626":"asia","634":"asia","682":"asia","702":"asia","704":"asia","760":"asia","762":"asia","764":"asia","784":"asia","792":"asia","795":"asia","860":"asia","887":"asia","275":"asia",
  // Europe
  "008":"europe","020":"europe","040":"europe","056":"europe","070":"europe","100":"europe","112":"europe","191":"europe","203":"europe","208":"europe","233":"europe","246":"europe","250":"europe","276":"europe","300":"europe","348":"europe","352":"europe","372":"europe","380":"europe","428":"europe","440":"europe","442":"europe","498":"europe","499":"europe","528":"europe","578":"europe","616":"europe","620":"europe","642":"europe","643":"europe","688":"europe","703":"europe","705":"europe","724":"europe","752":"europe","756":"europe","804":"europe","807":"europe","826":"europe","-99":"europe",
  // Africa
  "012":"africa","024":"africa","072":"africa","108":"africa","120":"africa","140":"africa","148":"africa","174":"africa","178":"africa","180":"africa","204":"africa","226":"africa","231":"africa","232":"africa","262":"africa","266":"africa","270":"africa","288":"africa","324":"africa","384":"africa","404":"africa","426":"africa","430":"africa","434":"africa","450":"africa","454":"africa","466":"africa","478":"africa","504":"africa","508":"africa","516":"africa","562":"africa","566":"africa","624":"africa","646":"africa","686":"africa","694":"africa","706":"africa","710":"africa","716":"africa","728":"africa","729":"africa","732":"africa","748":"africa","768":"africa","788":"africa","800":"africa","818":"africa","834":"africa","854":"africa","894":"africa",
  // North America
  "044":"north_america","084":"north_america","124":"north_america","188":"north_america","192":"north_america","214":"north_america","222":"north_america","304":"north_america","320":"north_america","332":"north_america","340":"north_america","388":"north_america","484":"north_america","558":"north_america","591":"north_america","630":"north_america","840":"north_america",
  // South America
  "032":"south_america","068":"south_america","076":"south_america","152":"south_america","170":"south_america","218":"south_america","238":"south_america","328":"south_america","600":"south_america","604":"south_america","740":"south_america","858":"south_america","862":"south_america",
  // Oceania
  "036":"oceania","090":"oceania","242":"oceania","540":"oceania","548":"oceania","554":"oceania","598":"oceania",
  // Antarctica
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
    <div class="panel">
      <div class="panel-head">
        <h2>🌍 ${isZoomed ? 'Khám phá: ' + escapeHTML(globeZoomContinent.name) : 'Quả cầu Địa lí Thế giới 3D (Kéo để xoay 360°)'}</h2>
        ${isZoomed ? `<button class="btn btn-small" onclick="resetWorldGlobe()">← Quay lại bản đồ thế giới</button>` : `<span class="tag">Chế độ Toàn cầu: 7 Châu lục &amp; 5 Đại dương</span>`}
      </div>
      <div class="map-workspace">
        <div class="map-stage" style="padding:12px;text-align:center">
          <canvas id="globeCanvas" width="560" height="460" style="width:100%;max-width:560px;height:auto;cursor:grab;touch-action:none;display:block;margin:0 auto"></canvas>
          <div style="margin-top:8px;font-size:12.5px;color:#103847;font-weight:600;background:rgba(253,246,231,.9);padding:7px 12px;border-radius:10px;display:inline-block">
            ${isZoomed
              ? '🗺️ Bấm trực tiếp vào <b>mảng lãnh thổ quốc gia</b> bất kỳ trên quả cầu để xem thông tin chi tiết.'
              : '🖱️ Kéo để xoay 360° • Bấm trực tiếp vào <b>mảng Châu lục</b> để phóng to hoặc vùng <b>Đại dương</b> để xem thông tin.'}
          </div>
        </div>

        <div>
          <div class="scroll-card" style="padding:20px;margin-bottom:16px" id="globeInfoPanel">
            ${renderGlobeInfoHTML()}
          </div>
          <div class="scroll-card" style="padding:16px">
            ${!isZoomed ? `
              <div style="font-weight:700;font-size:13px;margin-bottom:8px;color:var(--wood)">🧭 Chọn nhanh Châu lục (Phóng to):</div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px">
                ${continentsData.map(c => `<button class="chip-btn" onclick="zoomToContinent('${c.id}')">${escapeHTML(c.name)}</button>`).join("")}
              </div>
              <div style="font-weight:700;font-size:13px;margin-bottom:8px;color:var(--ocean)">🌊 Chọn nhanh Đại dương:</div>
              <div style="display:flex;gap:6px;flex-wrap:wrap">
                ${oceansData.map(o => `<button class="chip-btn ${globeSelection && globeSelection.id===o.id?'active':''}" onclick="selectOcean('${o.id}')">${escapeHTML(o.name)}</button>`).join("")}
              </div>
            ` : `
              <div style="font-weight:700;font-size:13px;margin-bottom:8px;color:var(--wood)">🏳️ Các quốc gia tiêu biểu tại ${escapeHTML(globeZoomContinent.name)}:</div>
              <div style="display:flex;gap:6px;flex-wrap:wrap">
                ${globeZoomContinent.countries.map((ct, idx) => `<button class="chip-btn ${globeSelection && globeSelection.name===ct.name?'active':''}" onclick="selectCountryInContinent(${idx})">${escapeHTML(ct.name)}</button>`).join("")}
              </div>
            `}
          </div>
        </div>
      </div>
    </div>`;

  initAndDrawGlobe();
}

function renderGlobeInfoHTML(){
  if(!globeSelection){
    return `<span class="tag tag-gold">HẢI TRÌNH TOÀN CẦU</span>
      <h3 style="margin:10px 0 6px;color:var(--wood)">Sẵn sàng thám hiểm Trái Đất</h3>
      <p style="font-size:14px;color:var(--muted);line-height:1.65">Xoay quả cầu bên trái và <b>bấm trực tiếp lên mảng lãnh thổ Châu lục</b> để phóng to, hoặc bấm lên <b>vùng biển Đại dương</b> để xem dữ liệu hải dương học.</p>`;
  }
  if(globeSelection.kind === "ocean"){
    const o = globeSelection;
    return `<span class="tag">🌊 ĐẠI DƯƠNG</span>
      <h2 style="margin:10px 0 6px;color:var(--ocean)">${escapeHTML(o.name)}</h2>
      <p style="font-size:13.5px;margin:6px 0"><b>📐 Diện tích:</b> ${escapeHTML(o.area)}</p>
      <p style="font-size:13.5px;margin:6px 0"><b>⚓ Độ sâu:</b> ${escapeHTML(o.depth)}</p>
      <hr class="route-divider">
      <p style="font-size:13.5px;line-height:1.65">${escapeHTML(o.desc)}</p>`;
  }
  if(globeSelection.kind === "continent"){
    const c = globeSelection;
    return `<span class="tag tag-gold">🗺️ CHÂU LỤC (ĐÃ PHÓNG TO)</span>
      <h2 style="margin:10px 0 6px;color:var(--wood)">${escapeHTML(c.name)}</h2>
      <p style="font-size:13.5px;margin:6px 0"><b>📐 Diện tích:</b> ${escapeHTML(c.area)} • <b>👥 Dân số:</b> ${escapeHTML(c.pop)}</p>
      <hr class="route-divider">
      <p style="font-size:13.5px;line-height:1.65">${escapeHTML(c.desc)}</p>`;
  }
  const ct = globeSelection;
  return `<span class="tag tag-crimson">🏳️ LÃNH THỔ QUỐC GIA</span>
    <h2 style="margin:10px 0 6px;color:var(--wood)">${escapeHTML(ct.name)}</h2>
    <p style="font-size:13.5px;margin:6px 0"><b>🏛️ Thủ đô:</b> ${escapeHTML(ct.capital)}</p>
    <p style="font-size:13.5px;margin:6px 0"><b>📍 Vị trí:</b> ${escapeHTML(ct.pos)}</p>
    <hr class="route-divider">
    <p style="font-size:13.5px;line-height:1.65"><b>✨ Đặc điểm nổi bật:</b> ${escapeHTML(ct.feat)}</p>`;
}

function zoomToContinent(id){
  const c = continentsData.find(x => x.id === id);
  if(!c) return;
  globeZoomContinent = c;
  globeRot = [-c.center[0], -c.center[1], 0];
  globeSelection = Object.assign({kind:"continent"}, c);
  renderWorldGlobe(document.getElementById("mapWorkspace"));
}
function resetWorldGlobe(){
  globeZoomContinent = null;
  globeSelection = null;
  globeRot = [-100, -16, 0];
  renderWorldGlobe(document.getElementById("mapWorkspace"));
}
function selectOcean(id){
  const o = oceansData.find(x => x.id === id);
  if(!o) return;
  globeRot = [-o.lon, -o.lat, 0];
  globeSelection = Object.assign({kind:"ocean"}, o);
  renderWorldGlobe(document.getElementById("mapWorkspace"));
}
function selectCountryInContinent(idx){
  if(!globeZoomContinent) return;
  const ct = globeZoomContinent.countries[idx];
  globeRot = [-ct.lon, -ct.lat, 0];
  globeSelection = Object.assign({kind:"country"}, ct);
  renderWorldGlobe(document.getElementById("mapWorkspace"));
}

async function initAndDrawGlobe(){
  const canvas = document.getElementById("globeCanvas");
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

    // Ocean Sphere
    ctx.beginPath();
    path({type:"Sphere"});
    const grad = ctx.createRadialGradient(w*0.42, h*0.38, scale*0.15, w/2, h/2, scale);
    grad.addColorStop(0, "#3b8fa3");
    grad.addColorStop(0.7, "#164e63");
    grad.addColorStop(1, "#0b2c3a");
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = "#d4a017";
    ctx.stroke();

    // Graticule
    ctx.beginPath();
    path(d3.geoGraticule10());
    ctx.strokeStyle = "rgba(253,246,231,0.16)";
    ctx.lineWidth = 0.8;
    ctx.stroke();

    // Country Polygons colored by Continent / Highlighted Country
    if(countriesGeo){
      countriesGeo.features.forEach((f, idx) => {
        const cid = isoToContinent[String(f.id)] || "asia";
        const isSelectedPoly = globeSelection && globeSelection.kind === "country" && globeSelection.isoId && String(globeSelection.isoId) === String(f.id);
        ctx.beginPath();
        path(f);
        if(isSelectedPoly){
          ctx.fillStyle = "#f5c542";
        } else if(!globeZoomContinent){
          ctx.fillStyle = continentColors[cid] || "#e8d2a6";
        } else if(cid === globeZoomContinent.id){
          ctx.fillStyle = vnPalette[idx % vnPalette.length];
        } else {
          ctx.fillStyle = "rgba(220,200,165,0.45)";
        }
        ctx.fill();
        ctx.strokeStyle = isSelectedPoly ? "#a93226" : (globeZoomContinent ? "#4a2c18" : "rgba(74,44,24,0.35)");
        ctx.lineWidth = isSelectedPoly ? 2.2 : (globeZoomContinent ? 1.0 : 0.45);
        ctx.stroke();
      });
    }

    // Labels for Continents/Oceans (global) or Key Countries (zoomed)
    const centerGeo = [-globeRot[0], -globeRot[1]];
    const drawLabel = (lon, lat, text, bg, fg) => {
      if(d3.geoDistance([lon, lat], centerGeo) > Math.PI / 2 - 0.12) return;
      const p = proj([lon, lat]);
      if(!p) return;
      ctx.font = "700 11.5px 'Be Vietnam Pro', sans-serif";
      const tw = ctx.measureText(text).width;
      ctx.fillStyle = bg;
      ctx.fillRect(p[0] - tw/2 - 5, p[1] - 9, tw + 10, 17);
      ctx.strokeStyle = "#6e472b";
      ctx.lineWidth = 0.9;
      ctx.strokeRect(p[0] - tw/2 - 5, p[1] - 9, tw + 10, 17);
      ctx.fillStyle = fg;
      ctx.textAlign = "center";
      ctx.fillText(text, p[0], p[1] + 4);
    };

    if(!globeZoomContinent){
      continentsData.forEach(c => drawLabel(c.center[0], c.center[1], c.name, "rgba(253,246,231,0.92)", "#2b1810"));
      oceansData.forEach(o => drawLabel(o.lon, o.lat, o.name, "rgba(22,78,99,0.88)", "#fdf6e7"));
    } else {
      globeZoomContinent.countries.forEach(ct => drawLabel(ct.lon, ct.lat, ct.name, "rgba(253,246,231,0.9)", "#7b241c"));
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

    // Check if click landed inside any country polygon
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
    } else {
      if(hitFeat){
        const rawName = (hitFeat.properties && hitFeat.properties.name) || "Quốc gia";
        // Match with curated Vietnamese country list if available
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
            pos:`Thuộc khu vực ${contObj.name} (Tọa độ tâm ~ ${lonLat[1].toFixed(1)}°, ${lonLat[0].toFixed(1)}°)`,
            feat:`Lãnh thổ quốc gia ${rawName} nằm trong phạm vi địa lí của ${contObj.name}.`
          };
        }
        renderWorldGlobe(document.getElementById("mapWorkspace"));
      }
    }
  };
}

/* ---- 3. BẢN ĐỒ CHUYÊN ĐỀ ---- */
function renderThematicMap(host){
  const themes = {
    climate:{title:"Hải đồ Khí hậu Việt Nam", icon:"🌦️",
      points:["Miền khí hậu phía Bắc (từ dãy Bạch Mã trở ra): nhiệt đới ẩm gió mùa có mùa đông lạnh (2–3 tháng dưới 18°C).",
              "Miền khí hậu phía Nam (từ dãy Bạch Mã trở vào): cận xích đạo gió mùa, nóng quanh năm, phân hóa 2 mùa mưa - khô rõ rệt.",
              "Khí hậu Biển Đông: mang tính hải dương điều hòa, chịu ảnh hưởng mạnh của bão nhiệt đới từ tháng 6 đến tháng 11."]},
    population:{title:"Hải đồ Mật độ Dân cư & Đô thị", icon:"👥",
      points:["Đồng bằng sông Hồng & Đồng bằng sông Cửu Long: mật độ dân số cao nhất cả nước (đặc biệt TP.HCM mở rộng 13,6 triệu dân và Hà Nội 8,8 triệu dân).",
              "Trung du miền núi Bắc Bộ & Tây Nguyên: mật độ thấp hơn nhưng giàu bản sắc đa dân tộc.",
              "Đô thị hóa tăng nhanh quanh 6 thành phố trực thuộc Trung ương sau sáp nhập 2025."]},
    economy:{title:"Hải đồ 7 Vùng Kinh tế - Xã hội", icon:"🏭",
      points:["Đông Nam Bộ: đầu tàu công nghiệp, cảng biển và dịch vụ công nghệ cao.",
              "Đồng bằng sông Hồng: trung tâm hành chính, giáo dục, công nghệ và nông nghiệp thâm canh.",
              "Đồng bằng sông Cửu Long: vùng trọng điểm sản xuất lương thực, trái cây và thủy sản xuất khẩu."]}
  };
  const t = themes[activeThematic];
  host.innerHTML = `
    <div class="panel">
      <div class="panel-head">
        <h2>🧭 Bản đồ Chuyên đề Việt Nam</h2>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="chip-btn ${activeThematic==='climate'?'active':''}" onclick="activeThematic='climate';renderThematicMap(document.getElementById('mapWorkspace'))">🌦️ Khí hậu</button>
          <button class="chip-btn ${activeThematic==='population'?'active':''}" onclick="activeThematic='population';renderThematicMap(document.getElementById('mapWorkspace'))">👥 Dân cư</button>
          <button class="chip-btn ${activeThematic==='economy'?'active':''}" onclick="activeThematic='economy';renderThematicMap(document.getElementById('mapWorkspace'))">🏭 Vùng kinh tế</button>
        </div>
      </div>
      <div class="scroll-card" style="padding:24px">
        <div style="display:flex;align-items:center;gap:14px;margin-bottom:14px">
          <div class="card-icon" style="font-size:28px">${t.icon}</div>
          <h3 style="margin:0;color:var(--wood);font-size:22px">${t.title}</h3>
        </div>
        ${t.points.map((pt, i) => `<div class="activity"><div class="activity-icon">${i+1}</div><p>${pt}</p></div>`).join("")}
      </div>
    </div>`;
}

