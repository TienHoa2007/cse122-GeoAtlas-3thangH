/* C-05 Thông báo (có lọc Chưa đọc và cập nhật mượt không tải lại trang) */
let notiFilter = "all";
function notiRead(){ return safeGet("geoatlas_read_" + currentUser.username, []); }
function markRead(id){
  const r = notiRead();
  if(!r.includes(id)) r.push(id);
  safeSet("geoatlas_read_" + currentUser.username, r);
  toast("Đã đánh dấu thông báo là đã đọc.");
  renderPage();
}
function markAllRead(){
  safeSet("geoatlas_read_" + currentUser.username, API.listSync("notifications").map(n => n.id));
  toast("Đã đánh dấu tất cả thông báo là đã đọc.");
  renderPage();
}

GeoPage.init({
  file:"notifications.html", title:"Thông báo",
  render: async () => {
    const all = (await API.list("notifications"))
      .filter(n => n.status === "active" && (n.audience === "all" || n.audience === currentUser.role))
      .reverse();
    const read = notiRead();
    const unreadCount = all.filter(n => !read.includes(n.id)).length;
    const list = notiFilter === "unread" ? all.filter(n => !read.includes(n.id)) : all;

    return `
      <div class="welcome">
        <div>
          <h1>Thông báo Hải trình 🔔</h1>
          <p>Cập nhật dành cho vai trò <b>${escapeHTML(roles[currentUser.role].label)}</b> (${unreadCount} chưa đọc).</p>
        </div>
        <div class="btn-group">
          <div class="segmented">
            <button type="button" class="segmented-btn ${notiFilter==='all'?'active':''}" onclick="notiFilter='all';renderPage()">Tất cả (${all.length})</button>
            <button type="button" class="segmented-btn ${notiFilter==='unread'?'active':''}" onclick="notiFilter='unread';renderPage()">Chưa đọc (${unreadCount})</button>
          </div>
          ${unreadCount > 0 ? `<button type="button" class="btn btn-outline btn-small" onclick="markAllRead()">✓ Đọc tất cả</button>` : ""}
        </div>
      </div>
      <div class="panel">
        ${list.length ? list.map(n => {
          const isRead = read.includes(n.id);
          return `<div class="activity" data-search="${escapeHTML(normSearch(n.title + ' ' + n.body))}">
            <div class="activity-icon">${isRead ? "✓" : "🔔"}</div>
            <div class="activity-body">
              <p><b>${escapeHTML(n.title)}</b> ${isRead ? "" : '<span class="status status-warn">Mới</span>'}</p>
              <p class="muted">${escapeHTML(n.body)}</p>
              <small class="tabular">${escapeHTML(String(n.createdAt).replace("T", " "))}</small>
            </div>
            ${isRead ? "" : `<button type="button" class="btn btn-outline btn-small" onclick="markRead(${n.id})">Đã đọc</button>`}
          </div>`;
        }).join("") : emptyHTML(
          notiFilter === "unread" ? "Tuyệt vời! Bạn đã đọc hết toàn bộ thông báo." : "Chưa có thông báo nào.",
          notiFilter === "unread" ? `<button type="button" class="btn btn-outline btn-small" onclick="notiFilter='all';renderPage()">Xem tất cả thông báo</button>` : ""
        )}
      </div>`;
  }
});
