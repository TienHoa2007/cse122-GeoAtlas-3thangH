/* K-02 Xem thử bản đồ mẫu cho khách */
initAppPage("overview", {role:"guest"});

// Chế độ chỉ đọc cho khách: chỉ xem, không ghi dữ liệu.
window.GEOATLAS_GUEST_READ_ONLY = true;

// Chặn các thao tác ghi dữ liệu khi đang ở chế độ xem thử.
(function guardWriteActions(){
  ["saveNote", "saveProfile"].forEach(function(name){
    if (typeof window[name] === "function") {
      const original = window[name];
      window[name] = function(){
        if (window.GEOATLAS_GUEST_READ_ONLY) {
          if (typeof toast === "function") toast("Chế độ xem thử: cần đăng nhập để lưu dữ liệu.");
          return;
        }
        return original.apply(this, arguments);
      };
    }
  });
})();

// Dựng khung xem thử bản đồ mẫu (chỉ đọc, dành cho khách)
(function buildPreviewFrame(){
  const host = document.getElementById("appContent");
  if(!host) return;
  host.innerHTML = `
    <div class="welcome">
      <div><h1>Xem thử bản đồ mẫu ⛵</h1><p>Bản đồ mẫu cho khách xem trước khi đăng nhập.</p></div>
      <span class="tag">Chỉ đọc</span>
    </div>
    <section class="panel" aria-labelledby="previewMapTitle">
      <div class="panel-head"><h2 id="previewMapTitle">🗺️ Khung xem thử bản đồ</h2></div>
      <div id="previewMapWorkspace" aria-readonly="true"></div>
      <p class="map-note">Bản đồ mẫu hiển thị các tỉnh/thành Việt Nam sau sáp nhập 2025. Chế độ chỉ đọc: bạn có thể xem thông tin, không thể lưu ghi chú hay làm quiz. Đăng ký để mở đầy đủ tương tác.</p>
    </section>
  `;
  const ws = document.getElementById("previewMapWorkspace");
  if(!ws) return;
  if(typeof renderVietnamMap === "function"){
    renderVietnamMap(ws);
    // Giới hạn tương tác: khóa các nút, ô nhập và vùng bản đồ.
    const lockInteractions = function(){
      ws.querySelectorAll("button, input, select, textarea").forEach(function(el){ el.disabled = true; });
      ws.querySelectorAll(".map-stage, svg, svg path, svg g, svg circle, svg text").forEach(function(el){ el.style.pointerEvents = "none"; });
      ws.querySelectorAll("[onclick]").forEach(function(el){ el.removeAttribute("onclick"); });
    };
    lockInteractions();
    const observer = new MutationObserver(lockInteractions);
    observer.observe(ws, {childList: true, subtree: true});
  } else {
    ws.innerHTML = `<div class="state-box"><div class="state-icon">🗺️</div><p>Bản đồ mẫu đang được tải.</p></div>`;
  }
})();

// Gắn nút đăng ký và thông báo sau khung xem thử
(function buildSignupCallout(){
  const slot = document.getElementById("previewSignup");
  if(!slot) return;
  slot.innerHTML = `
    <section aria-labelledby="previewSignupTitle">
      <div class="notice" role="note">
        Bạn đang xem bản đồ ở chế độ khách. Đăng ký tài khoản để lưu ghi chú bài học, làm quiz và theo dõi tiến độ học tập.
      </div>
      <div class="panel">
        <div class="panel-head">
          <h2 id="previewSignupTitle">🚀 Sẵn sàng ra khơi cùng GeoAtlas?</h2>
          <span class="tag tag-gold">Miễn phí</span>
        </div>
        <p>Tạo tài khoản học sinh hoặc giáo viên để mở đầy đủ bản đồ, bài học và bài kiểm tra.</p>
        <div class="hero-actions">
          <a class="btn btn-gold" id="previewRegisterBtn" href="register.html">Đăng ký ngay</a>
          <a class="btn btn-outline" id="previewLoginBtn" href="login.html">Đã có tài khoản? Đăng nhập</a>
        </div>
      </div>
    </section>
  `;
  const registerBtn = document.getElementById("previewRegisterBtn");
  if(registerBtn && typeof toast === "function"){
    registerBtn.addEventListener("click", function(){
      toast("Đang mở trang đăng ký tài khoản...");
    });
  }
})();