/* C-04 Cài đặt giao diện & trợ năng */
function saveSettings(){
  const s = {
    theme:$("setTheme").value,
    fontSize:$("setFont").value,
    notify:$("setNotify").checked,
    reducedMotion:$("setMotion").checked
  };
  safeSet("geoatlas_settings", s);
  applySettings();
  buildSidebar("settings");
  toast("Đã lưu cài đặt giao diện & trợ năng.");
}

GeoPage.init({
  file:"settings.html", title:"Cài đặt",
  render: async () => {
    const s = getSettings();
    return `
      <div class="welcome">
        <div>
          <h1>Cài đặt Hải trình ⚙️</h1>
          <p>Tùy chỉnh chế độ màu Sáng/Tối, cỡ chữ, hiệu ứng chuyển động và thông báo. Đồng bộ trên mọi vai trò.</p>
        </div>
      </div>
      <div class="dashboard-grid">
        ${panel("🎨 Giao diện &amp; Trợ năng", `
          <label class="form-label" for="setTheme">Chế độ màu sắc</label>
          <select class="form-control" id="setTheme" onchange="saveSettings()">
            <option value="light" ${s.theme === "light" ? "selected" : ""}>☀️ Nhật ký Ban ngày (Sáng)</option>
            <option value="dark" ${s.theme === "dark" ? "selected" : ""}>🌙 Hải đồ Đêm (Tối)</option>
          </select>

          <label class="form-label" for="setFont">Cỡ chữ hiển thị</label>
          <select class="form-control" id="setFont" onchange="saveSettings()">
            <option value="normal" ${s.fontSize === "normal" ? "selected" : ""}>Tiêu chuẩn (15px)</option>
            <option value="large" ${s.fontSize === "large" ? "selected" : ""}>Chữ lớn dễ đọc (+12.5%)</option>
          </select>

          <label class="layer-toggle mb-sm" style="width:100%;justify-content:flex-start;padding:10px 14px">
            <input type="checkbox" id="setNotify" ${s.notify ? "checked" : ""} onchange="saveSettings()">
            <span>🔔 Hiển thị huy hiệu số thông báo chưa đọc trên thanh điều hướng</span>
          </label>

          <label class="layer-toggle mb-md" style="width:100%;justify-content:flex-start;padding:10px 14px">
            <input type="checkbox" id="setMotion" ${s.reducedMotion ? "checked" : ""} onchange="saveSettings()">
            <span>✨ Giảm hiệu ứng chuyển động (Reduced Motion)</span>
          </label>

          <button type="button" class="btn btn-ocean" onclick="saveSettings()">💾 Lưu cài đặt</button>
        `)}
        ${panel("🧭 Dữ liệu cục bộ", `
          <p class="muted mb-md">Các ghi chú bài học, bài nộp, điểm chấm và bản đồ tự tạo đang được lưu cục bộ trong trình duyệt này.</p>
          <button type="button" class="btn btn-outline" onclick="confirmResetDemoData()">↺ Khôi phục dữ liệu mẫu ban đầu</button>
        `)}
      </div>`;
  }
});
