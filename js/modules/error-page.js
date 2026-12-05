/* C-06 403 và C-07 404: nút quay lại hợp lý theo trạng thái đăng nhập */
(function(){
  const u = users.find(x => x.username === getSession() && x.active !== false);
  const a = document.getElementById("errHome");
  if(u){ a.href = pageUrl(ROLE_HOME[u.role]); a.textContent = "Về trang chính của bạn"; }
  else { a.href = ROOT + "index.html"; a.textContent = "Về trang chủ"; }
  const b = document.getElementById("errBack");
  if(b) b.addEventListener("click", () => history.length > 1 ? history.back() : (location.href = a.href));
})();
