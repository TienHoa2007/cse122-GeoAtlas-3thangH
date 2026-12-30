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

function loadStudentDashboardData(){
  const learnedRegions = readLearnedRegions();
  const notes = readStudentNotes();
  return {
    learnedRegions: learnedRegions,
    learnedCount: learnedRegions.length,
    notes: notes,
    notesCount: Object.keys(notes).length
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
