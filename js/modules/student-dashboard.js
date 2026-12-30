/* SV-01 Bảng điều khiển học sinh */
initAppPage("overview", {role:"student"});

// Dữ liệu dashboard đọc từ localStorage, dùng lại cho các mục sau.
let studentDashboardData = null;

function studentUsername(){
  return (currentUser && currentUser.username) || "guest";
}

// Đọc danh sách vùng đã học (mảng tên tỉnh/thành) của học sinh hiện tại.
function readLearnedRegions(){
  const raw = safeGet("geoatlas_learned_" + studentUsername(), []);
  if(!Array.isArray(raw)) return [];
  const seen = {};
  const list = [];
  raw.forEach(function(item){
    if(typeof item !== "string") return;
    const name = item.trim();
    if(!name || seen[name]) return;
    seen[name] = true;
    list.push(name);
  });
  return list;
}

// Đọc sổ tay ghi chú bài học, bỏ qua dữ liệu hỏng hoặc ghi chú rỗng.
function readStudentNotes(){
  const raw = safeGet("geoatlas_notes", {});
  if(!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const notes = {};
  Object.keys(raw).forEach(function(title){
    if(typeof raw[title] === "string" && raw[title].trim()) notes[title] = raw[title];
  });
  return notes;
}

// Đọc kết quả quiz đã lưu của học sinh hiện tại (mảng hoặc object theo chặng).
function readQuizResults(){
  const raw = safeGet("geoatlas_quiz_results_" + studentUsername(), []);
  let items = [];
  if(Array.isArray(raw)) items = raw;
  else if(raw && typeof raw === "object") items = Object.keys(raw).map(function(k){ return raw[k]; });
  return items.filter(function(item){ return item && typeof item === "object"; });
}

// Mỗi kết quả lấy phần trăm điểm (0-100); hỗ trợ {score,total} hoặc {percent}.
function quizResultPercent(item){
  if(typeof item.percent === "number" && isFinite(item.percent)){
    return Math.max(0, Math.min(100, item.percent));
  }
  const score = Number(item.score);
  const total = Number(item.total);
  if(!isFinite(score) || !isFinite(total) || total <= 0) return null;
  return Math.max(0, Math.min(100, (score / total) * 100));
}

// Tính điểm quiz trung bình (thang 100) từ các kết quả đã lưu; chưa có thì null.
function averageQuizScore(results){
  const list = results || readQuizResults();
  let sum = 0;
  let count = 0;
  list.forEach(function(item){
    const pct = quizResultPercent(item);
    if(pct === null) return;
    sum += pct;
    count++;
  });
  if(!count) return null;
  return Math.round((sum / count) * 10) / 10;
}

function loadStudentDashboardData(){
  const learnedRegions = readLearnedRegions();
  const notes = readStudentNotes();
  const quizResults = readQuizResults();
  return {
    learnedRegions: learnedRegions,
    learnedCount: learnedRegions.length,
    notes: notes,
    notesCount: Object.keys(notes).length,
    quizResults: quizResults,
    quizCount: quizResults.length,
    quizAverage: averageQuizScore(quizResults)
  };
}

// Tiến độ theo từng khối lớp 10/11/12: ưu tiên điểm quiz theo khối nếu có,
// nếu chưa có thì tính theo số bài học khối đó bạn đã ghi chú.
function studentGradeProgress(data){
  const allLessons = (typeof lessons !== "undefined" && Array.isArray(lessons)) ? lessons : [];
  const notes = (data && data.notes) || {};
  const results = (data && data.quizResults) || [];
  return [10, 11, 12].map(function(grade){
    const gradeLessons = allLessons.filter(function(l){ return Number(l.grade) === grade; });
    const noted = gradeLessons.filter(function(l){ return notes[l.title]; }).length;
    const gradeResults = results.filter(function(r){ return Number(r.grade) === grade; });
    const quizPct = averageQuizScore(gradeResults);
    let pct = 0;
    if(quizPct !== null){
      pct = quizPct;
    } else if(gradeLessons.length){
      pct = (noted / gradeLessons.length) * 100;
    }
    pct = Math.max(0, Math.min(100, Math.round(pct)));
    const label = grade === 10 ? "Lớp 10 • Địa lí đại cương"
      : grade === 11 ? "Lớp 11 • Địa lí thế giới"
      : "Lớp 12 • Địa lí Việt Nam";
    return { grade: grade, label: label, pct: pct, notedCount: noted, lessonCount: gradeLessons.length };
  });
}

// Học sinh đã có dữ liệu học tập (vùng đã học, ghi chú hoặc quiz) hay chưa.
function studentHasData(data){
  return !!(data && (data.learnedCount || data.notesCount || data.quizCount));
}

// Thẻ thống kê dùng helper stat() có sẵn trong main.js.
function renderStudentStats(data){
  const box = document.getElementById("studentStats");
  if(!box) return;
  const avgText = data.quizAverage === null ? "—" : data.quizAverage + "/100";
  box.innerHTML =
    stat("Vùng đã học", data.learnedCount, data.learnedCount ? "Tỉnh/thành đã khám phá" : "Chưa có vùng nào") +
    stat("Ghi chú hải trình", data.notesCount + " bài", "Lưu trong sổ tay cá nhân") +
    stat("Lượt quiz đã làm", data.quizCount, data.quizCount ? "Kết quả đã lưu" : "Chưa làm quiz nào") +
    stat("Điểm quiz trung bình", avgText, data.quizAverage === null ? "Chưa có kết quả" : "Thang 100 điểm");
}

function renderStudentProgress(data){
  const box = document.getElementById("studentProgress");
  if(!box) return;
  if(!studentHasData(data)){
    box.innerHTML = `<div class="panel state-box" role="status">
      <div class="state-icon" aria-hidden="true">🧭</div>
      <h2>Chưa có dữ liệu học tập</h2>
      <p>Bạn chưa học vùng nào, chưa ghi chú bài học và chưa làm quiz. Hãy bắt đầu bằng bản đồ hoặc một bài học trong kho.</p>
      <button type="button" class="btn btn-ocean btn-small" onclick="navigate('maps')">Mở bản đồ tương tác</button>
    </div>`;
    return;
  }
  const rows = studentGradeProgress(data).map(function(item){
    return `<div class="progress-row">
      <div class="progress-info"><span>${escapeHTML(item.label)}</span><b>${item.pct}%</b></div>
      <div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${item.pct}" aria-label="${escapeHTML(item.label)}"><span style="width:${item.pct}%"></span></div>
    </div>`;
  }).join("");
  box.innerHTML = panel("Tiến độ chinh phục 3 khối lớp", rows);
}

// Lối tắt nhanh tới bản đồ, bài học và quiz; dùng panel()/activity có sẵn.
function renderStudentQuickActions(data){
  const box = document.getElementById("studentQuickActions");
  if(!box) return;
  const learned = data && data.learnedCount ? data.learnedCount + " vùng đã học" : "Khám phá 34 tỉnh/thành";
  const notes = data && data.notesCount ? data.notesCount + " bài đã ghi chú" : "Đọc 21 chuyên đề";
  const quiz = data && data.quizCount ? "Đã làm " + data.quizCount + " lượt" : "Chưa làm câu nào";
  const item = function(icon, title, note, page, label, cls){
    return `<div class="activity">
      <div class="activity-icon">${icon}</div>
      <div>
        <p>${escapeHTML(title)}</p>
        <small>${escapeHTML(note)}</small>
        <button type="button" class="btn btn-small ${cls}" onclick="navigate('${page}')">${escapeHTML(label)}</button>
      </div>
    </div>`;
  };
  const rows =
    item("🗺️", "Bản đồ tương tác", learned, "maps", "Mở hải đồ", "btn-ocean") +
    item("📜", "Kho bài học", notes, "lessons", "Xem bài học", "") +
    item("🎯", "Quiz ôn tập", quiz, "practice", "Làm quiz", "btn-gold");
  box.innerHTML = panel("Lối tắt nhanh", rows);
}

// Dựng khung dashboard học sinh, lời chào theo tên người dùng.
function renderStudentDashboard(){
  document.title = "Bảng điều khiển học sinh | GeoAtlas";
  const content = document.getElementById("appContent");
  if(!content) return;
  studentDashboardData = loadStudentDashboardData();
  const name = (currentUser && currentUser.name) || "bạn";
  content.innerHTML = `
    <div class="welcome">
      <div>
        <span class="tag">Học sinh</span>
        <h1>Xin chào ${escapeHTML(name)} 🧭</h1>
        <p>Hải trình học tập hôm nay của bạn đã sẵn sàng.</p>
      </div>
      <div class="hero-actions">
        <button type="button" class="btn btn-ocean" onclick="navigate('maps')">🗺️ Mở Hải đồ &amp; Quả cầu</button>
        <button type="button" class="btn" onclick="navigate('lessons')">📜 Tiếp tục chặng học →</button>
      </div>
    </div>
    <div class="stats" id="studentStats"></div>
    <div class="dashboard-grid">
      <div>
        <div id="studentProgress"></div>
      </div>
      <div>
        <div id="studentQuickActions"></div>
      </div>
    </div>
  `;
  renderStudentStats(studentDashboardData);
  renderStudentProgress(studentDashboardData);
  renderStudentQuickActions(studentDashboardData);
}

// renderPage() của main.js vẽ sẵn dashboard chung; trang này dựng khung riêng của học sinh.
const __studentDashboardRender = renderPage;
renderPage = function(){
  if(currentUser && currentUser.role === "student"){
    renderStudentDashboard();
    return;
  }
  __studentDashboardRender();
};
renderPage();
