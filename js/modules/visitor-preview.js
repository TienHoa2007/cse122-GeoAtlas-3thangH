/* K-02 Xem thử bản đồ mẫu cho khách */
initAppPage("overview", {role:"guest"});

// Dựng khung xem thử bản đồ mẫu (chỉ đọc, dành cho khách)
(function buildPreviewFrame(){
  const host = document.getElementById("appContent");
  if(!host) return;
  host.innerHTML = `
    <div class="welcome">
      <div><h1>Xem thử bản đồ mẫu ⛵</h1><p>Bản đồ mẫu cho khách xem trước khi đăng nhập.</p></div>
    </div>
    <div class="panel">
      <div class="panel-head"><h2>🗺️ Bản đồ mẫu (chế độ xem thử)</h2></div>
      <div id="previewMapWorkspace" class="map-workspace"></div>
      <p style="margin-top:10px;font-size:13px;color:var(--muted)">Bản đồ mẫu hiển thị các tỉnh/thành Việt Nam sau sáp nhập 2025. Đăng ký để mở đầy đủ tương tác.</p>
    </div>
  `;
  if(typeof renderVietnamMap === "function"){
    const ws = document.getElementById("previewMapWorkspace");
    if(ws) renderVietnamMap(ws);
  }
})();
