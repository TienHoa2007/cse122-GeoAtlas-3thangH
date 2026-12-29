initAppPage("lessons", {role:"guest"});

// Hiển thị danh sách bài học công khai cho khách (chỉ xem).
(function showPublicLessonList(){
  document.title = "Bài học công khai | GeoAtlas";
  const list = document.getElementById("lessonList");
  if(list && !document.getElementById("publicLessonNotice")){
    const notice = document.createElement("div");
    notice.id = "publicLessonNotice";
    notice.className = "notice";
    notice.textContent = "Bạn đang xem các bài học công khai. Đăng ký tài khoản để lưu ghi chú và theo dõi tiến độ.";
    list.parentNode.insertBefore(notice, list);
  }
})();

// Bộ lọc bài học công khai theo khối lớp 10/11/12.
(function buildGradeFilter(){
  const host = document.getElementById("lessonList");
  if(!host || typeof lessons === "undefined" || typeof lessonList !== "function") return;
  const content = host.parentNode;
  const oldChips = content.querySelectorAll(".chip-btn");
  const oldFilterPanel = oldChips.length ? oldChips[0].closest(".panel") : null;
  const grades = [
    {value:"all", label:"Tất cả"},
    {value:"10", label:"Lớp 10"},
    {value:"11", label:"Lớp 11"},
    {value:"12", label:"Lớp 12"}
  ];
  const countFor = function(value){
    return value === "all" ? lessons.length : lessons.filter(l => String(l.grade) === value).length;
  };

  const panel = document.createElement("section");
  panel.className = "panel";
  panel.setAttribute("aria-label", "Lọc bài học theo khối lớp");
  const group = document.createElement("div");
  group.className = "chip-group";
  group.setAttribute("role", "group");
  group.setAttribute("aria-label", "Chọn khối lớp");

  const label = document.createElement("span");
  label.className = "form-label";
  label.textContent = "Lọc theo khối:";
  group.appendChild(label);

  const buttons = grades.map(function(g){
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "chip-btn";
    btn.dataset.grade = g.value;
    btn.textContent = g.label + " (" + countFor(g.value) + ")";
    btn.setAttribute("aria-pressed", g.value === "all" ? "true" : "false");
    if(g.value === "all") btn.classList.add("active");
    btn.addEventListener("click", function(){
      applyFilter(g.value);
    });
    group.appendChild(btn);
    return btn;
  });

  function applyFilter(value){
    const filtered = value === "all" ? lessons : lessons.filter(l => String(l.grade) === value);
    host.innerHTML = lessonList(filtered);
    buttons.forEach(function(btn){
      const active = btn.dataset.grade === value;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  panel.appendChild(group);
  if(oldFilterPanel){
    oldFilterPanel.replaceWith(panel);
  } else {
    content.insertBefore(panel, host);
  }
})();
