/* C-04 Cài đặt giao diện */
function saveSettings(){
  const s = {theme:$("setTheme").value, fontSize:$("setFont").value, notify:$("setNotify").checked};
  safeSet("geoatlas_settings", s); applySettings(); toast("Đã lưu cài đặt.");
}
GeoPage.init({
  file:"settings.html", title:"Cài đặt",
  render: async () => { const s = getSettings(); return `<div class="welcome"><div><h1>Cài đặt ⚙️</h1><p>Tùy chỉnh giao diện. Cài đặt được lưu trên trình duyệt này.</p></div></div>
    ${panel("Giao diện", `<label class="form-label" for="setTheme">Chế độ màu</label>
      <select class="form-control" id="setTheme"><option value="light" ${s.theme === "light" ? "selected" : ""}>Sáng</option><option value="dark" ${s.theme === "dark" ? "selected" : ""}>Tối</option></select>
      <label class="form-label" for="setFont">Cỡ chữ</label>
      <select class="form-control" id="setFont"><option value="normal" ${s.fontSize === "normal" ? "selected" : ""}>Bình thường</option><option value="large" ${s.fontSize === "large" ? "selected" : ""}>Lớn</option></select>
      <label style="display:flex;gap:8px;align-items:center;margin:12px 0"><input type="checkbox" id="setNotify" ${s.notify ? "checked" : ""}> Hiện số thông báo chưa đọc</label>
      <button class="btn" onclick="saveSettings()">Lưu cài đặt</button>`)}`; }
});
