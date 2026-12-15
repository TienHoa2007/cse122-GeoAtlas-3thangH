/* SV-05 Nộp bài và xem phản hồi */
const SubUI = {
  mine(){ return API.listSync("submissions").filter(s => s.username === currentUser.username); },
  find(aid){ return this.mine().find(s => s.assignmentId === aid); },
  state(a){
    const s = this.find(a.id), overdue = a.due < new Date().toISOString().slice(0, 10);
    if(!s) return overdue ? ["Quá hạn, chưa nộp", "status-warn"] : ["Chưa nộp", "status-warn"];
    return ({draft:["Bản nháp", "status-warn"], submitted:["Đã nộp, chờ chấm", ""], returned:["Bị trả lại, cần nộp lại", "status-warn"], graded:["Đã chấm: " + s.score + "/10", ""]})[s.status];
  },
  open(aid){
    const a = API.get("assignments", aid), s = this.find(aid);
    const locked = s && (s.status === "submitted" || s.status === "graded");
    openActionModal(`<h2>${escapeHTML(a.title)}</h2><p>${escapeHTML(a.desc)} (Hạn nộp: ${escapeHTML(a.due)})</p>
      ${s && s.feedback ? `<div class="notice"><b>Phản hồi của giáo viên:</b> ${escapeHTML(s.feedback)}${s.status === "graded" ? `<br><b>Điểm: ${s.score}/10</b>` : ""}</div>` : ""}
      <label class="form-label" for="subContent">Bài làm của bạn *</label>
      <textarea class="form-control" id="subContent" rows="7" ${locked ? "readonly" : ""} placeholder="Nhập bài làm (ít nhất 30 ký tự)...">${escapeHTML(s ? s.content : "")}</textarea>
      <small class="field-error" id="subErr" role="alert"></small>
      <div style="display:flex;gap:10px;justify-content:flex-end;margin-top:10px">
        <button class="btn btn-outline" onclick="closeModal('actionModal')">Đóng</button>
        ${locked ? "" : `<button class="btn btn-outline" onclick="SubUI.save(${aid}, 'draft')">Lưu nháp</button><button class="btn" onclick="SubUI.confirm(${aid})">Nộp bài</button>`}
      </div>`, true);
  },
  valid(){
    const v = $("subContent").value.trim();
    if(v.length < 30){ $("subErr").textContent = "Bài làm cần ít nhất 30 ký tự (hiện có " + v.length + ")."; return null; }
    return v;
  },
  confirm(aid){
    if(this.valid() === null) return;
    this.pending = $("subContent").value;
    openActionModal(`<h2>Xác nhận nộp bài</h2><p>Sau khi nộp, bạn không thể sửa cho đến khi giáo viên chấm hoặc trả lại.</p>
      <div style="display:flex;gap:10px;justify-content:flex-end"><button class="btn btn-outline" onclick="SubUI.open(${aid})">Quay lại</button>
      <button class="btn" onclick="SubUI.commit(${aid}, 'submitted', SubUI.pending)">Nộp bài</button></div>`);
  },
  save(aid, status){
    const v = $("subContent").value.trim();
    if(!v){ $("subErr").textContent = "Chưa có nội dung để lưu."; return; }
    this.commit(aid, status, v);
  },
  commit(aid, status, content){
    const s = this.find(aid);
    const patch = {content:content.trim(), status, submittedAt:new Date().toISOString().slice(0, 19)};
    if(s) API.update("submissions", s.id, patch);
    else API.add("submissions", Object.assign({assignmentId:aid, username:currentUser.username, studentName:currentUser.name, score:null, feedback:""}, patch));
    closeModal("actionModal");
    toast(status === "submitted" ? "Đã nộp bài thành công." : "Đã lưu bản nháp.");
    renderPage();
  }
};
GeoPage.init({
  file:"student-submission.html", roles:["student"], title:"Nộp bài",
  render: async () => {
    const asg = (await API.list("assignments")).filter(a => a.status === "active");
    const mine = SubUI.mine();
    const graded = mine.filter(s => s.status === "graded");
    const avg = graded.length ? (graded.reduce((t, s) => t + Number(s.score), 0) / graded.length).toFixed(1) : "-";
    const cards = asg.length ? `<div class="grid">${asg.map(a => { const [txt, cls] = SubUI.state(a); const s = SubUI.find(a.id);
      return `<div class="card" data-search="${escapeHTML(a.title)}"><span class="status ${cls}">${txt}</span>
        <h3>${escapeHTML(a.title)}</h3><p>${escapeHTML(a.desc)}</p><p style="margin-top:8px"><b>Hạn nộp:</b> ${escapeHTML(a.due)}</p>
        <button class="btn btn-small" style="margin-top:10px" onclick="SubUI.open(${a.id})">${!s || s.status === "draft" || s.status === "returned" ? "Làm bài / nộp" : "Xem bài & phản hồi"}</button></div>`; }).join("")}</div>`
      : `<div class="panel">${emptyHTML("Giáo viên chưa giao bài nào.")}</div>`;
    return `<div class="welcome"><div><h1>Nộp bài & xem phản hồi 📝</h1><p>Làm bài, lưu nháp, nộp và xem điểm cùng nhận xét của giáo viên.</p></div></div>
      <div class="stats">${stat("Bài được giao", asg.length, "Đang mở")}${stat("Đã nộp", mine.filter(s => s.status !== "draft").length, "Gồm chờ chấm và đã chấm")}${stat("Đã chấm", graded.length, "Có điểm và phản hồi")}${stat("Điểm trung bình", avg, "Trên thang 10")}</div>${cards}`;
  }
});
