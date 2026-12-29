/* GV-03 Dựng bản đồ và lớp chồng */
const layerOptions = () => API.listSync("mapLayers").filter(l => l.status !== "archived").map(l => [l.id, l.name]);
const placeOptions = () => API.listSync("places").filter(p => p.status !== "archived").map(p => [p.id, p.name]);
const typeOptions = () => API.listSync("layerTypes").filter(t => t.status !== "archived").map(t => [t.code, t.name]);
const refresh = () => SketchMap.render($("previewHost"), {mode:"layers", noLessons:true});

GeoPage.init({
  file:"teacher-map-build.html", roles:["teacher"], title:"Dựng bản đồ & lớp",
  render: async () => {
    await API.list("mapLayers");
    return `
      <div class="welcome">
        <div>
          <h1>Dựng Bản đồ &amp; Lớp chồng 🧩</h1>
          <p>Tạo lớp bản đồ chuyên đề, nhập giá trị theo từng địa danh và xem trước kết quả trực tiếp bên dưới.</p>
        </div>
      </div>
      <div class="panel" id="layersCrud"></div>
      <div class="panel" id="layerDataCrud"></div>
      <div class="panel-head mt-md">
        <h2>👁️ Xem trước Bản đồ Lớp chồng trực tiếp</h2>
        <span class="tag tag-gold">Cập nhật tự động khi sửa bảng</span>
      </div>
      <div id="previewHost"></div>`;
  },
  after: () => {
    Crud.mount("layersCrud", {
      entity:"mapLayers", title:"Lớp bản đồ", singular:"lớp", icon:"🧩", searchKeys:["name", "mapName", "typeCode"],
      columns:[
        {label:"Bản đồ", key:"mapName"},
        {label:"Tên lớp", key:"name", render:r => `<span class="swatch" style="background:${escapeHTML(r.color)}"></span> <b>${escapeHTML(r.name)}</b>`},
        {label:"Loại", key:"typeCode", render:r => `<span class="tag">${escapeHTML(r.typeCode)}</span>`}
      ],
      fields:[
        {key:"mapName", label:"Tên bản đồ", required:true},
        {key:"typeCode", label:"Loại lớp", type:"select", options:typeOptions, required:true},
        {key:"name", label:"Tên lớp", required:true, minLength:3},
        {key:"color", label:"Màu hiển thị", type:"color", required:true}
      ],
      defaults:{color:"#124e66", mapName:"Bản đồ Việt Nam"},
      onChange:refresh
    });
    Crud.mount("layerDataCrud", {
      entity:"layerData", title:"Dữ liệu theo địa danh", singular:"dữ liệu", icon:"📊", searchKeys:["value"],
      columns:[
        {label:"Lớp", key:"layerId", render:r => { const l = API.get("mapLayers", r.layerId); return escapeHTML(l ? l.name : "?"); }},
        {label:"Địa danh", key:"placeId", render:r => { const p = API.get("places", r.placeId); return escapeHTML(p ? p.name : "?"); }},
        {label:"Giá trị", key:"value"},
        {label:"Mức", key:"level", render:r => `<span class="tag tabular">${escapeHTML(r.level)}/5</span>`}
      ],
      fields:[
        {key:"layerId", label:"Lớp", type:"select", options:layerOptions, required:true},
        {key:"placeId", label:"Địa danh", type:"select", options:placeOptions, required:true},
        {key:"value", label:"Giá trị hiển thị", required:true},
        {key:"level", label:"Mức độ (1 đến 5)", type:"number", min:1, max:5, required:true}
      ],
      transform:o => ({layerId:Number(o.layerId), placeId:Number(o.placeId)}),
      onChange:refresh
    });
    refresh();
  }
});
