/* GeoAtlas - Mock API đọc/ghi dữ liệu trên LocalStorage (key geoatlas_db_<entity>).
   Lần đầu tự nạp từ SEED trong js/data.js. Hỗ trợ mô phỏng trạng thái lỗi và khôi phục mẫu. */
const API = (() => {
  const PREFIX = "geoatlas_db_";
  const memory = {};
  let latency = 0;
  let forceNextError = false;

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
    if(forceNextError || location.search.includes("simulate=error")){
      forceNextError = false;
      return Promise.reject(new Error("Kết nối Hải đồ tạm gián đoạn (trạng thái lỗi mô phỏng)."));
    }
    return new Promise(res => setTimeout(res, latency));
  }
  function now(){ return new Date().toISOString().slice(0, 19); }

  return {
    setLatency(ms){ latency = ms; },
    simulateError(){ forceNextError = true; },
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
    },
    resetAll(){
      if(typeof SEED !== "undefined"){
        Object.keys(SEED).forEach(k => this.reset(k));
      }
    }
  };
})();
