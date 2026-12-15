/* GV-02 Quản lý vùng và địa danh */
const regionOptions = () => API.listSync("regions").filter(r => r.status !== "archived").map(r => [r.id, r.name]);
const regionName = id => { const r = API.get("regions", id); return r ? r.name : "(chưa gắn vùng)"; };
const uniqueName = entity => (v, id) => API.listSync(entity).some(r => r.name.toLowerCase() === v.toLowerCase() && String(r.id) !== String(id)) ? "Tên này đã tồn tại." : "";
GeoPage.init({
  file:"teacher-region-manage.html", roles:["teacher"], title:"Vùng & địa danh",
  render: async () => {
    await API.list("regions");
    return `<div class="welcome"><div><h1>Vùng & địa danh 📍</h1><p>Nhập vùng, địa danh, tọa độ và đặc điểm. Dữ liệu này hiển thị trên bản đồ của học sinh.</p></div></div>
      <div class="panel" id="regionsCrud"></div><div class="panel" id="placesCrud"></div>`;
  },
  after: () => {
    Crud.mount("regionsCrud", {entity:"regions", title:"Vùng", singular:"vùng", icon:"🧭", searchKeys:["name", "desc"],
      columns:[{label:"Tên vùng", key:"name", render:r => `<b>${escapeHTML(r.name)}</b>`}, {label:"Mô tả", key:"desc"}],
      fields:[{key:"name", label:"Tên vùng", required:true, minLength:3, validate:uniqueName("regions")}, {key:"desc", label:"Mô tả đặc điểm", type:"textarea", required:true, minLength:10}],
      onChange:() => Crud.renderBody("placesCrud")});
    Crud.mount("placesCrud", {entity:"places", title:"Địa danh", singular:"địa danh", icon:"📌", searchKeys:["name", "desc"], wide:true,
      columns:[{label:"Địa danh", key:"name", render:r => `${escapeHTML(r.icon || "📍")} <b>${escapeHTML(r.name)}</b>`}, {label:"Vùng", key:"regionId", render:r => escapeHTML(regionName(r.regionId))},
        {label:"Tọa độ", key:"lat", render:r => `${Number(r.lat).toFixed(2)}, ${Number(r.lng).toFixed(2)}`}, {label:"Đặc điểm", key:"desc"}],
      fields:[{key:"name", label:"Tên địa danh", required:true, validate:uniqueName("places")},
        {key:"regionId", label:"Vùng", type:"select", options:regionOptions, required:true},
        {key:"lat", label:"Vĩ độ (8 đến 24)", type:"number", step:"0.01", min:8, max:24, required:true},
        {key:"lng", label:"Kinh độ (102 đến 115)", type:"number", step:"0.01", min:102, max:115, required:true},
        {key:"icon", label:"Biểu tượng (emoji)", placeholder:"🌲"},
        {key:"desc", label:"Đặc điểm", type:"textarea", required:true, minLength:10}],
      transform:o => ({regionId:Number(o.regionId)})});
  }
});
