/* GeoAtlas - mock API đọc/ghi dữ liệu.
   Dữ liệu lưu bằng LocalStorage (key geoatlas_db_<entity>), lần đầu nạp từ SEED trong js/data.js.
   File db.json ở thư mục gốc có cùng cấu trúc, dùng khi muốn chạy bằng JSON Server. */
const API = (() => {
  const PREFIX = "geoatlas_db_";
  const memory = {};
  let latency = 0; // mili giây, dùng để mô phỏng trạng thái "đang tải"

  function readRaw(entity){
    try { const v = localStorage.getItem(PREFIX + entity); return v === null ? null : JSON.parse(v); }
    catch(e){ return memory[entity] === undefined ? null : memory[entity]; }
  }
  function writeRaw(entity, rows){
    memory[entity] = rows;
    try { localStorage.setItem(PREFIX + entity, JSON.stringify(rows)); } catch(e) {}
  }
  function listSync(entity){
    let rows = readRaw(entity);
    if(rows === null){
      rows = JSON.parse(JSON.stringify((typeof SEED !== "undefined" && SEED[entity]) || []));
      writeRaw(entity, rows);
    }
    return rows;
  }
  function wait(){
    if(location.search.includes("simulate=error")) return Promise.reject(new Error("Lỗi mô phỏng (simulate=error)."));
    return new Promise(res => setTimeout(res, latency));
  }
  function now(){ return new Date().toISOString().slice(0, 19); }

  return {
    setLatency(ms){ latency = ms; },
    listSync,
    list(entity){ return wait().then(() => listSync(entity)); },
    get(entity, id){ return listSync(entity).find(r => String(r.id) === String(id)) || null; },
    add(entity, row){
      const rows = listSync(entity);
      const id = rows.reduce((m, r) => Math.max(m, Number(r.id) || 0), 0) + 1;
      const item = Object.assign({status:"active"}, row, {id, createdAt:now(), updatedAt:now()});
      rows.push(item); writeRaw(entity, rows);
      return item;
    },
    update(entity, id, patch){
      const rows = listSync(entity);
      const i = rows.findIndex(r => String(r.id) === String(id));
      if(i < 0) return null;
      rows[i] = Object.assign({}, rows[i], patch, {updatedAt:now()});
      writeRaw(entity, rows);
      return rows[i];
    },
    setStatus(entity, id, status){ return this.update(entity, id, {status}); },
    reset(entity){
      try { localStorage.removeItem(PREFIX + entity); } catch(e) {}
      delete memory[entity];
    }
  };
})();
