/* SV-01 Bảng điều khiển học sinh */
initAppPage("overview", {role:"student"});

// Dựng khung dashboard học sinh, lời chào theo tên người dùng.
function renderStudentDashboard(){
  document.title = "Bảng điều khiển học sinh | GeoAtlas";
  const content = document.getElementById("appContent");
  if(!content) return;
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
