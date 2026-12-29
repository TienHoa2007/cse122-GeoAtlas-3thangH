/* K-05 Bản đồ 34 tỉnh/thành và quả cầu 3D cho khách */
initAppPage("maps", {role:"guest", tab:"vn"});

// Mở bản đồ 34 tỉnh/thành cho khách, kèm lời giới thiệu riêng.
(function openGuestVietnamMap(){
  document.title = "Bản đồ 34 tỉnh/thành | GeoAtlas";
  const content = document.getElementById("appContent");
  if(!content) return;

  const welcome = content.querySelector(".welcome");
  if(welcome){
    welcome.innerHTML = `
      <div>
        <h1>Bản đồ Việt Nam — 34 tỉnh/thành 🗺️</h1>
        <p>Khám phá 34 đơn vị hành chính sau sáp nhập 2025 và 8 đảo, quần đảo tiêu biểu.</p>
      </div>
      <span class="tag">Khách</span>
    `;
  }

  const workspace = document.getElementById("mapWorkspace");
  if(workspace && !document.getElementById("guestMapNotice")){
    const notice = document.createElement("div");
    notice.id = "guestMapNotice";
    notice.className = "notice";
    notice.setAttribute("role", "note");
    notice.textContent = "Bản đồ công khai dành cho khách. Bạn có thể xem thông tin của từng tỉnh/thành và các đảo, quần đảo.";
    workspace.parentNode.insertBefore(notice, workspace);
  }

  if(activeMapTab !== "vn"){
    activeMapTab = "vn";
    if(typeof renderMapWorkspace === "function") renderMapWorkspace();
  }
})();
