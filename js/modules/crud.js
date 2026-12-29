/* Thành phần CRUD dùng lại: bảng + tìm kiếm + lọc trạng thái + biểu mẫu thêm/sửa có kiểm tra hợp lệ + lưu trữ/khôi phục.
   Dữ liệu đọc/ghi qua API (LocalStorage). Với dữ liệu nghiệp vụ, "Xóa" được thay bằng "Lưu trữ". */
const Crud = {
  inst:{},

  mount(hostId, opt){
    const inst = {id:hostId, opt, q:"", status:"active", page:1};
    opt = Object.assign({canCreate:true, canEdit:true, canArchive:true, searchKeys:[], defaults:{}, singular:"mục"}, opt);
    inst.opt = opt;
    this.inst[hostId] = inst;
    $(hostId).innerHTML = `
      <div class="panel-head">
        <h2>${opt.icon || ""} ${escapeHTML(opt.title)}</h2>
        ${opt.canCreate ? `<button class="btn btn-ocean btn-small" onclick="Crud.openForm('${hostId}')">+ Thêm ${escapeHTML(opt.singular)}</button>` : ""}
      </div>
      <div class="toolbar">
        <input class="form-control toolbar-search" placeholder="🔍 Tìm kiếm ${escapeHTML(opt.title.toLowerCase())}..." aria-label="Tìm kiếm ${escapeHTML(opt.title)}" oninput="Crud.search('${hostId}', this.value)">
        <div class="chip-scroll" id="${hostId}-chips"></div>
      </div>
      <div id="${hostId}-body"></div>`;
    this.renderBody(hostId);
  },

  rows(inst){
    const o = inst.opt;
    let rows = API.listSync(o.entity);
    if(o.filter) rows = rows.filter(o.filter);
    if(inst.status !== "all") rows = rows.filter(r => (r.status || "active") === inst.status);
    if(inst.q){
      const q = normSearch(inst.q);
      rows = rows.filter(r => o.searchKeys.some(k => normSearch(r[k] === undefined ? "" : r[k]).includes(q)));
    }
    return rows;
  },

  renderBody(hostId){
    const inst = this.inst[hostId], o = inst.opt;
    const chips = [["active", "Đang hoạt động"], ["archived", "Lưu trữ"], ["all", "Tất cả"]];
    $(hostId + "-chips").innerHTML = chips.map(([v, l]) =>
      `<button type="button" class="chip-btn ${inst.status === v ? "active" : ""}" onclick="Crud.setStatus('${hostId}','${v}')">${l}</button>`).join("");
    const rows = this.rows(inst);
    if(!rows.length){
      const act = inst.q
        ? `<button type="button" class="btn btn-outline btn-small" onclick="Crud.clearFilters('${hostId}')">Xóa bộ lọc</button>`
        : (o.canCreate && inst.status === "active" ? `<button type="button" class="btn btn-ocean btn-small" onclick="Crud.openForm('${hostId}')">+ Thêm ${escapeHTML(o.singular)}</button>` : "");
      $(hostId + "-body").innerHTML = emptyHTML(
        o.emptyText || ("Chưa có " + escapeHTML(o.singular) + " nào" + (inst.q ? " khớp từ khóa tìm kiếm" : "") + "."),
        act
      );
      return;
    }
    const head = o.columns.map(c => `<th>${escapeHTML(c.label)}</th>`).join("") + "<th>Trạng thái</th><th>Thao tác</th>";
    const body = rows.map(r => {
      const tds = o.columns.map(c => `<td>${c.render ? c.render(r) : escapeHTML(r[c.key])}</td>`).join("");
      const archived = r.status === "archived";
      const acts = (o.extraActions ? o.extraActions(r) : "")
        + (o.canEdit && !archived ? `<button class="btn btn-outline btn-small" onclick="Crud.openForm('${hostId}', ${r.id})">Sửa</button>` : "")
        + (o.canArchive ? (archived
          ? `<button class="btn btn-small btn-ocean" onclick="Crud.setArchived('${hostId}', ${r.id}, false)">Khôi phục</button>`
          : `<button class="btn btn-outline btn-small" onclick="Crud.confirmArchive('${hostId}', ${r.id})">Lưu trữ</button>`) : "");
      return `<tr>${tds}<td><span class="status ${archived ? "status-warn" : ""}">${archived ? "Lưu trữ" : "Đang hoạt động"}</span></td><td class="td-actions">${acts}</td></tr>`;
    }).join("");
    $(hostId + "-body").innerHTML = `<div class="table-wrap"><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>
      <p class="map-note tabular">Hiển thị ${rows.length} bản ghi</p>`;
  },

  search(hostId, v){ this.inst[hostId].q = v; this.renderBody(hostId); },
  setStatus(hostId, v){ this.inst[hostId].status = v; this.renderBody(hostId); },
  clearFilters(hostId){
    this.inst[hostId].q = "";
    this.inst[hostId].status = "active";
    const inp = $(hostId).querySelector(".toolbar-search");
    if(inp) inp.value = "";
    this.renderBody(hostId);
  },

  fieldHTML(f, val){
    const id = "cf_" + f.key, v = val === undefined || val === null ? "" : val;
    const req = f.required ? " *" : "";
    let input;
    if(f.type === "textarea"){
      input = `<textarea class="form-control" id="${id}" rows="${f.rows || 3}" placeholder="${escapeHTML(f.placeholder || "")}">${escapeHTML(v)}</textarea>`;
    } else if(f.type === "select"){
      const opts = (typeof f.options === "function" ? f.options() : f.options) || [];
      input = `<select class="form-control" id="${id}"><option value="">-- Chọn --</option>${opts.map(([ov, ol]) =>
        `<option value="${escapeHTML(ov)}" ${String(ov) === String(v) ? "selected" : ""}>${escapeHTML(ol)}</option>`).join("")}</select>`;
    } else {
      const extra = (f.min !== undefined ? ` min="${f.min}"` : "") + (f.max !== undefined ? ` max="${f.max}"` : "") + (f.step ? ` step="${f.step}"` : "");
      input = `<input class="form-control" id="${id}" type="${f.type || "text"}"${extra} value="${escapeHTML(v)}" placeholder="${escapeHTML(f.placeholder || "")}">`;
    }
    return `<label class="form-label" for="${id}">${escapeHTML(f.label)}${req}</label>${input}<small class="field-error" id="${id}_err" role="alert"></small>`;
  },

  openForm(hostId, id){
    const inst = this.inst[hostId], o = inst.opt;
    const row = id !== undefined ? API.get(o.entity, id) : Object.assign({}, o.defaults);
    openActionModal(`
      <h2>${id !== undefined ? "Sửa" : "Thêm"} ${escapeHTML(o.singular)}</h2>
      <p class="modal-sub">Các ô có dấu * là thông tin bắt buộc.</p>
      ${o.fields.map(f => this.fieldHTML(f, row[f.key])).join("")}
      <div class="modal-footer">
        <button class="btn btn-outline" onclick="closeModal('actionModal')">Hủy</button>
        <button class="btn btn-ocean" onclick="Crud.save('${hostId}', ${id === undefined ? "null" : id})">💾 Lưu</button>
      </div>`, o.wide);
  },

  save(hostId, id){
    const inst = this.inst[hostId], o = inst.opt;
    const out = {}; let ok = true;
    o.fields.forEach(f => {
      const el = $("cf_" + f.key); let v = el.value.trim(); let err = "";
      if(f.required && v === "") err = "Vui lòng nhập " + f.label.toLowerCase() + ".";
      else if(v !== "" && f.type === "number"){
        const n = Number(v);
        if(Number.isNaN(n)) err = "Giá trị phải là số.";
        else if(f.min !== undefined && n < f.min) err = "Giá trị tối thiểu là " + f.min + ".";
        else if(f.max !== undefined && n > f.max) err = "Giá trị tối đa là " + f.max + ".";
        else v = n;
      }
      else if(v !== "" && f.minLength && v.length < f.minLength) err = "Cần ít nhất " + f.minLength + " ký tự.";
      if(!err && f.validate) err = f.validate(v, id) || "";
      $("cf_" + f.key + "_err").textContent = err;
      el.setAttribute("aria-invalid", err ? "true" : "false");
      if(err) ok = false;
      out[f.key] = v;
    });
    if(!ok){ toast("Vui lòng kiểm tra lại các ô báo lỗi."); return; }
    if(o.transform) Object.assign(out, o.transform(out));
    if(id === null) API.add(o.entity, Object.assign({}, o.defaults, out));
    else API.update(o.entity, id, out);
    closeModal("actionModal");
    this.renderBody(hostId);
    toast(id === null ? "Đã thêm " + o.singular + "." : "Đã cập nhật " + o.singular + ".");
    if(o.onChange) o.onChange();
  },

  confirmArchive(hostId, id){
    const o = this.inst[hostId].opt;
    openActionModal(`
      <h2>Lưu trữ ${escapeHTML(o.singular)}?</h2>
      <p class="modal-sub">Mục này sẽ được chuyển sang trạng thái Lưu trữ và có thể khôi phục bất cứ lúc nào.</p>
      <div class="modal-footer">
        <button class="btn btn-outline" onclick="closeModal('actionModal')">Hủy</button>
        <button class="btn" onclick="Crud.setArchived('${hostId}', ${id}, true)">Lưu trữ</button>
      </div>`);
  },
  setArchived(hostId, id, flag){
    const o = this.inst[hostId].opt;
    API.setStatus(o.entity, id, flag ? "archived" : "active");
    closeModal("actionModal");
    this.renderBody(hostId);
    toast(flag ? "Đã chuyển vào lưu trữ." : "Đã khôi phục thành công.");
    if(o.onChange) o.onChange();
  }
};

function openActionModal(html, wide){
  const box = $("actionModalBox");
  box.classList.toggle("modal-wide", !!wide);
  $("actionModalBody").innerHTML = html;
  $("actionModal").classList.add("show");
}
