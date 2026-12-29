/* K-01 Trang chủ Khách: điều chỉnh nút phiên đăng nhập + 3 widget tương tác trực tiếp */
let homeCityId = "hanoi";
let homeQuizIdx = 0;
let homeQuizChoice = null;

function renderHomeCityExplorer(){
  const host = $("homeCityExplorer");
  if(!host || typeof vnUnits === "undefined") return;
  const cities = vnUnits.filter(u => u.type === "Thành phố TW");
  const cur = cities.find(c => c.id === homeCityId) || cities[0];
  host.innerHTML = `
    <div class="flex-between mb-sm">
      <span class="tag tag-crimson">🇻🇳 TRA CỨU NHANH 2025</span>
      <span class="muted tabular">6 TP trực thuộc TW</span>
    </div>
    <h3 class="mb-sm">Bản đồ hành chính mới sau sáp nhập</h3>
    <div class="chip-scroll mb-md">
      ${cities.map(c => `<button type="button" class="chip-btn ${c.id===cur.id?'active':''}" onclick="homeCityId='${c.id}';renderHomeCityExplorer()">${escapeHTML(c.name.replace('TP. ',''))}</button>`).join("")}
    </div>
    <div class="dossier-meta">
      <div class="dossier-meta-item"><small>Vùng kinh tế</small><strong>${escapeHTML(cur.region)}</strong></div>
      <div class="dossier-meta-item"><small>Diện tích / Dân số</small><strong class="tabular">${escapeHTML(cur.area)} · ${escapeHTML(cur.pop)}</strong></div>
    </div>
    <div class="notice notice-gold"><b>🔄 Sáp nhập 2025:</b> ${escapeHTML(cur.merged)}</div>
    <p class="muted" style="font-size:13.5px"><b>✨ Nét đặc trưng:</b> ${escapeHTML(cur.culture)} — <i>${escapeHTML(cur.specialty)}</i></p>`;
}

function renderHomeMiniQuiz(){
  const host = $("homeMiniQuiz");
  if(!host || typeof questions === "undefined") return;
  const miniList = [questions[12], questions[13], questions[0]].filter(Boolean);
  const q = miniList[homeQuizIdx] || questions[0];
  const answered = homeQuizChoice !== null;
  const ok = answered && homeQuizChoice === q.answer;
  host.innerHTML = `
    <div class="flex-between mb-sm">
      <span class="tag tag-gold">🪙 THỬ THÁCH 1 PHÚT</span>
      <span class="muted tabular">Câu ${homeQuizIdx + 1} / ${miniList.length}</span>
    </div>
    <h3 class="mb-sm" style="font-size:16.5px">${escapeHTML(q.q)}</h3>
    ${q.options.map((opt, i) => {
      let cls = "quiz-option";
      if(answered){
        if(i === q.answer) cls += " correct";
        else if(i === homeQuizChoice) cls += " wrong";
      }
      return `<button type="button" class="${cls}" style="padding:10px 13px;margin:6px 0;font-size:13.5px" onclick="answerHomeMiniQuiz(${i})" ${answered ? "disabled" : ""}>
        <span><b>${String.fromCharCode(65+i)}.</b> ${escapeHTML(opt)}</span>
        ${answered && i === q.answer ? "<span>✅</span>" : ""}
        ${answered && i === homeQuizChoice && i !== q.answer ? "<span>❌</span>" : ""}
      </button>`;
    }).join("")}
    ${answered ? `<div class="quiz-explain ${ok ? 'is-correct' : 'is-wrong'}" style="padding:11px 14px;font-size:13px">
      <b>${ok ? "🎉 Chính xác!" : "🧭 Chưa đúng!"}</b> ${escapeHTML(q.explain)}
    </div>` : ""}
    <div class="flex-between mt-sm">
      <button type="button" class="btn btn-outline btn-small" onclick="homeQuizIdx=(homeQuizIdx+1)%${miniList.length};homeQuizChoice=null;renderHomeMiniQuiz()">Câu hỏi khác →</button>
      <button type="button" class="btn btn-ocean btn-small" onclick="openLogin()">Luyện trọn bộ ${questions.length} câu</button>
    </div>`;
}
function answerHomeMiniQuiz(i){
  homeQuizChoice = i;
  const miniList = [questions[12], questions[13], questions[0]].filter(Boolean);
  if(miniList[homeQuizIdx] && i === miniList[homeQuizIdx].answer) celebrate(10);
  renderHomeMiniQuiz();
}

function renderHomeRoleTab(roleKey, btn){
  const host = $("homeRoleCards");
  if(!host) return;
  if(btn){
    document.querySelectorAll("#homeRoleTabs .segmented-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
  }
  const map = {
    student: [
      {ico:"🗺️", title:"Hải đồ 34 Tỉnh & Quả cầu 3D", desc:"Tra cứu nhanh vị trí địa lí, diện tích, dân số, sáp nhập 2025 và so sánh 4 lớp chồng cùng lúc."},
      {ico:"✍️", title:"21 Chuyên đề + Sổ tay cá nhân", desc:"Đọc bài chuẩn GDPT 2018 song song sổ tay ghi chú tự lưu và liên kết thẳng tới bản đồ – quiz."},
      {ico:"🏆", title:"Tích lũy Xu & Nộp bài trực tuyến", desc:"Nhận điểm thưởng mỗi chặng quiz, nộp bài tập và xem phản hồi chi tiết của giáo viên."}
    ],
    teacher: [
      {ico:"🧩", title:"Dựng Vùng, Địa danh & Lớp chồng", desc:"Tự tạo vùng địa lí, ghim tọa độ, nhập chỉ số khí hậu/kinh tế và xem trước ngay trên bản đồ."},
      {ico:"📝", title:"Giao bài & Chấm bài có AI gợi ý", desc:"Tạo bài tập có hạn nộp, phân tích bài làm của học sinh bằng AI minh bạch trước khi công bố điểm."},
      {ico:"📊", title:"Sổ điểm & Tiến độ từng buổi dạy", desc:"Theo dõi sĩ số, danh sách học sinh từng lớp và cập nhật bài dạy hôm nay – buổi tiếp theo."}
    ],
    admin: [
      {ico:"👥", title:"Quản trị Tài khoản & Phân quyền", desc:"Tạo mới, đổi vai trò (HS/GV/Admin) hoặc vô hiệu hóa tài khoản nhanh chóng ngay trên bảng."},
      {ico:"📣", title:"Phát thông báo toàn Hải trình", desc:"Gửi thông báo tập trung tới tất cả người dùng kèm bộ đếm số thông báo chưa đọc."},
      {ico:"🔒", title:"Kiểm soát RBAC & Giám sát hệ thống", desc:"Theo dõi ma trận phân quyền, số lượng học liệu, phiên truy cập và trạng thái dữ liệu."}
    ]
  };
  const cards = map[roleKey] || map.student;
  host.innerHTML = `<div class="grid">${cards.map(c => `
    <article class="card">
      <div class="card-icon">${c.ico}</div>
      <h3>${c.title}</h3>
      <p>${c.desc}</p>
    </article>`).join("")}</div>`;
}

(function(){
  applySettings();
  renderHomeCityExplorer();
  renderHomeMiniQuiz();
  renderHomeRoleTab("student");

  const f = safeGet("geoatlas_flash", null);
  if(f){ safeSet("geoatlas_flash", null); toast(f); }

  const name = getSession();
  const u = name === "guest"
    ? {username:"guest", name:"Khách thám hiểm", role:"guest"}
    : users.find(x => x.username === name && x.active !== false);
  if(!u) return;
  const loginBtn = $("navLogin"), regBtn = $("navRegister");
  if(loginBtn){
    loginBtn.textContent = "Vào ứng dụng (" + u.name + ")";
    loginBtn.href = pageUrl(ROLE_HOME[u.role]);
  }
  if(regBtn){
    regBtn.textContent = "Đăng xuất";
    regBtn.href = "#";
    regBtn.addEventListener("click", e => { e.preventDefault(); clearSession(); location.reload(); });
  }
})();
