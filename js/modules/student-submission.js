/* SV-05 Nộp bài & xem phản hồi (Master-Detail Split View với bộ đếm ký tự trực tiếp) */
const SubUI = {
  activeAsgId: null,
  mine(){ return API.listSync("submissions").filter(s => s.username === currentUser.username); },
  find(aid){ return this.mine().find(s => s.assignmentId === aid); },
  state(a){
    const s = this.find(a.id), overdue = a.due < new Date().toISOString().slice(0, 10);
    if(!s) return overdue ? ["Quá hạn, chưa nộp", "status-danger"] : ["Chưa nộp", "status-warn"];
    return ({
      draft:["Bản nháp", "status-warn"],
      submitted:["Đã nộp, chờ chấm", "status-info"],
      returned:["Bị trả lại, cần nộp lại", "status-danger"],
      graded:["Đã chấm: " + s.score + "/10", ""]
    })[s.status] || ["Đang xử lý", "status-info"];
  },
  select(aid){
    this.activeAsgId = aid;
    renderPage();
  },
  updateCounter(){
    const el = $("subContent"), cnt = $("subCharCount");
    if(!el || !cnt) return;
    const len = el.value.trim().length;
    cnt.textContent = len + " / tối thiểu 30 ký tự";
    cnt.className = "tag tabular " + (len >= 30 ? "tag-emerald" : "tag-gold");
  },
  valid(){
    const v = $("subContent").value.trim();
    if(v.length < 30){
      $("subErr").textContent = "Bài làm cần ít nhất 30 ký tự (hiện có " + v.length + " ký tự).";
      nudge($("subContent"));
      return null;
    }
    $("subErr").textContent = "";
    return v;
  },
  confirm(aid){
    if(this.valid() === null) return;
    this.pending = $("subContent").value;
    openActionModal(`
      <h2>Xác nhận nộp bài?</h2>
      <p class="modal-sub">Sau khi nộp, bài sẽ chuyển sang giáo viên chấm và không thể sửa trừ khi giáo viên yêu cầu bổ sung.</p>
      <div class="modal-footer">
        <button type="button" class="btn btn-outline" onclick="closeModal('actionModal')">Xem lại bài</button>
        <button type="button" class="btn btn-ocean" onclick="SubUI.commit(${aid}, 'submitted', SubUI.pending)">📤 Xác nhận nộp bài</button>
      </div>`);
  },
  save(aid, status){
    const v = $("subContent").value.trim();
    if(!v){ $("subErr").textContent = "Chưa có nội dung để lưu nháp."; nudge($("subContent")); return; }
    this.commit(aid, status, v);
  },
  commit(aid, status, content){
    const s = this.find(aid);
    const patch = {content:content.trim(), status, submittedAt:new Date().toISOString().slice(0, 19)};
    if(s) API.update("submissions", s.id, patch);
    else API.add("submissions", Object.assign({assignmentId:aid, username:currentUser.username, studentName:currentUser.name, score:null, feedback:""}, patch));
    closeModal("actionModal");
    if(status === "submitted") celebrate(14);
    toast(status === "submitted" ? "Đã nộp bài thành công! Giáo viên sẽ sớm chấm điểm." : "Đã lưu bản nháp bài làm.");
    renderPage();
  },
  detailHTML(a){
    if(!a) return emptyHTML("Chọn một bài tập ở cột bên trái để bắt đầu làm bài hoặc xem nhận xét của giáo viên.");
    const s = this.find(a.id);
    const [txt, cls] = this.state(a);
    const locked = s && (s.status === "submitted" || s.status === "graded");
    const contentVal = s ? s.content : "";
    return `
      <section class="panel" style="margin:0">
        <div class="flex-between mb-sm">
          <span class="status ${cls}">${txt}</span>
          <span class="tag tag-gold tabular">⏰ Hạn nộp: ${escapeHTML(a.due)}</span>
        </div>
        <h2 class="mb-sm">${escapeHTML(a.title)}</h2>
        <div class="notice">${escapeHTML(a.desc)}</div>

        ${s && s.feedback ? `
          <div class="notice ${s.status==='graded'?'notice-emerald':'notice-gold'}">
            <div class="flex-between mb-sm">
              <b>🎓 Phản hồi chính thức từ Giáo viên</b>
              ${s.status === "graded" ? `<span class="tag tag-emerald tabular">Điểm: ${s.score} / 10</span>` : ""}
            </div>
            <p>${escapeHTML(s.feedback)}</p>
          </div>` : ""}

        <div class="flex-between mt-md mb-sm">
          <label class="form-label" for="subContent" style="margin:0">✍️ Bài làm của bạn *</label>
          <span id="subCharCount" class="tag tabular ${contentVal.trim().length >= 30 ? 'tag-emerald' : 'tag-gold'}">${contentVal.trim().length} / tối thiểu 30 ký tự</span>
        </div>
        <textarea class="form-control" id="subContent" rows="8" ${locked ? "readonly" : ""} oninput="SubUI.updateCounter()" placeholder="Trình bày câu trả lời rõ ràng, có dẫn chứng địa danh và số liệu cập nhật 2025...">${escapeHTML(contentVal)}</textarea>
        <small class="field-error" id="subErr" role="alert"></small>

        <div class="flex-between mt-sm">
          <small class="muted">${s && s.submittedAt ? "Cập nhật gần nhất: " + escapeHTML(s.submittedAt.replace("T"," ")) : "Chưa có bản lưu nào"}</small>
          ${locked
            ? `<span class="muted">🔒 Bài đã khóa sau khi nộp</span>`
            : `<div class="btn-group">
                <button type="button" class="btn btn-outline" onclick="SubUI.save(${a.id}, 'draft')">💾 Lưu nháp</button>
                <button type="button" class="btn btn-ocean" onclick="SubUI.confirm(${a.id})">📤 Nộp bài →</button>
              </div>`}
        </div>
      </section>`;
  }
};

GeoPage.init({
  file:"student-submission.html", roles:["student"], title:"Nộp bài & Phản hồi",
  render: async () => {
    const asg = (await API.list("assignments")).filter(a => a.status === "active");
    if(!SubUI.activeAsgId && asg.length) SubUI.activeAsgId = asg[0].id;
    const active = asg.find(a => a.id === SubUI.activeAsgId) || asg[0] || null;
    const mine = SubUI.mine();
    const graded = mine.filter(s => s.status === "graded");
    const avg = graded.length ? (graded.reduce((t, s) => t + Number(s.score), 0) / graded.length).toFixed(1) : "—";

    const masterHTML = asg.length ? asg.map(a => {
      const [txt, cls] = SubUI.state(a);
      return `<button type="button" class="master-item ${active && active.id === a.id ? 'active' : ''}" data-search="${escapeHTML(normSearch(a.title + ' ' + a.desc))}" onclick="SubUI.select(${a.id})">
        <div class="flex-between">
          <span class="status ${cls}">${txt}</span>
          <small class="muted tabular">${escapeHTML(a.due)}</small>
        </div>
        <h4>${escapeHTML(a.title)}</h4>
        <p>${escapeHTML(a.desc.slice(0, 88))}${a.desc.length > 88 ? "…" : ""}</p>
      </button>`;
    }).join("") : emptyHTML("Giáo viên chưa giao bài tập nào. Hãy quay lại sau hoặc ôn luyện Quiz nhé!");

    return `
      <div class="welcome">
        <div>
          <h1>Nộp bài &amp; Xem phản hồi 📝</h1>
          <p>Chọn bài tập bên trái để soạn nháp, nộp bài và xem điểm chấm cùng nhận xét từ giáo viên.</p>
        </div>
      </div>
      <div class="stats">
        ${stat("Bài được giao", asg.length, "Đang mở nộp")}
        ${stat("Đã nộp", mine.filter(s => s.status !== "draft").length, "Gồm chờ chấm & đã chấm")}
        ${stat("Đã chấm điểm", graded.length, "Có điểm và phản hồi")}
        ${stat("Điểm trung bình", avg, "Trên thang 10")}
      </div>
      <div class="master-detail">
        <div class="master-col">${masterHTML}</div>
        <div>${SubUI.detailHTML(active)}</div>
      </div>`;
  }
});
