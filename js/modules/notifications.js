/* C-05 Thông báo */
function notiRead(){ return safeGet("geoatlas_read_" + currentUser.username, []); }
function markRead(id){ const r = notiRead(); if(!r.includes(id)) r.push(id); safeSet("geoatlas_read_" + currentUser.username, r); location.reload(); }
function markAllRead(){ safeSet("geoatlas_read_" + currentUser.username, API.listSync("notifications").map(n => n.id)); toast("Đã đánh dấu tất cả là đã đọc."); location.reload(); }
GeoPage.init({
  file:"notifications.html", title:"Thông báo",
  render: async () => {
    const list = (await API.list("notifications")).filter(n => n.status === "active" && (n.audience === "all" || n.audience === currentUser.role)).reverse();
    const read = notiRead();
    return `<div class="welcome"><div><h1>Thông báo 🔔</h1><p>Thông báo dành cho vai trò ${roles[currentUser.role].label}.</p></div>
      ${list.length ? `<button class="btn btn-outline" onclick="markAllRead()">Đánh dấu tất cả đã đọc</button>` : ""}</div>
      <div class="panel">${list.length ? list.map(n => `<div class="activity"><div class="activity-icon">${read.includes(n.id) ? "✔" : "●"}</div><div style="flex:1">
        <p><b>${escapeHTML(n.title)}</b> ${read.includes(n.id) ? "" : '<span class="status status-warn">Mới</span>'}</p><p style="color:var(--muted)">${escapeHTML(n.body)}</p>
        <small>${escapeHTML(String(n.createdAt).replace("T", " "))}</small></div>
        ${read.includes(n.id) ? "" : `<button class="btn btn-small btn-outline" onclick="markRead(${n.id})">Đã đọc</button>`}</div>`).join("") : emptyHTML("Chưa có thông báo nào.")}</div>`;
  }
});
