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
        <h1>Xin chào ${escapeHTML(name)} 🧭</h1>
        <p>Hải trình học tập hôm nay của bạn đã sẵn sàng.</p>
      </div>
      <span class="tag">Học sinh</span>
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
