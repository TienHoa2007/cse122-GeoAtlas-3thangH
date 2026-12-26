/* K-01 Trang chủ khách: hiển thị thông báo flash và đổi nút khi đã đăng nhập */
(function(){
  const flashMsg = safeGet("geoatlas_flash", null);
  if(flashMsg){
    safeSet("geoatlas_flash", null);
    toast(flashMsg);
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
