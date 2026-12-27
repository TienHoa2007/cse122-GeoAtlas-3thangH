/* K-01 Trang chủ khách: hiển thị thông báo flash và đổi nút khi đã đăng nhập */
(function(){
  const flashMsg = safeGet("geoatlas_flash", null);
  if(flashMsg){
    safeSet("geoatlas_flash", null);
    toast(flashMsg);
  }

  const previewList = [
    { icon: "🔍", title: "Xem thử bản đồ mẫu", desc: "Bản đồ mẫu cho khách xem trước khi đăng nhập.", file: "visitor-preview.html", action: "Xem thử bản đồ" },
    { icon: "📚", title: "Bài học công khai", desc: "Danh sách bài học mở cho khách theo khối lớp 10, 11, 12.", file: "visitor-lessons.html", action: "Xem bài học" },
    { icon: "🗺️", title: "Bản đồ 34 tỉnh/thành", desc: "Bản đồ Việt Nam và quả cầu 3D ở chế độ chỉ đọc.", file: "visitor-map.html", action: "Mở bản đồ" }
  ];
  const previewBox = $("guestPreviewLinks");
  if(previewBox){
    previewList.forEach(item => {
      const card = document.createElement("div");
      card.className = "card";

      const icon = document.createElement("div");
      icon.className = "card-icon";
      icon.textContent = item.icon;
      card.appendChild(icon);

      const title = document.createElement("h3");
      title.textContent = item.title;
      card.appendChild(title);

      const desc = document.createElement("p");
      desc.textContent = item.desc;
      card.appendChild(desc);

      const link = document.createElement("a");
      link.className = "btn btn-outline btn-small";
      link.href = pageUrl(item.file);
      link.textContent = item.action;
      card.appendChild(link);

      previewBox.appendChild(card);
    });
  }

  const guestBtn = $("guestExploreBtn");
  if (guestBtn) {
    guestBtn.addEventListener("click", function () {
      if (guestBtn.disabled) return;
      guestBtn.disabled = true;
      guestBtn.setAttribute("aria-busy", "true");
      try {
        loginGuest();
      } catch (e) {
        guestBtn.disabled = false;
        guestBtn.removeAttribute("aria-busy");
        toast("Không thể mở chế độ khách. Vui lòng thử lại.");
      }
    });
  }

  const name = getSession();
  const u = users.find(x => x.username === name && x.active !== false);
  if(!u) return;
  const login = $("navLogin"), reg = $("navRegister");
  login.textContent = "Vào ứng dụng (" + u.name + ")";
  login.href = pageUrl(ROLE_HOME[u.role]);
  reg.textContent = "Đăng xuất";
  reg.href = "#";
  reg.addEventListener("click", e => { e.preventDefault(); clearSession(); location.reload(); });
})();
