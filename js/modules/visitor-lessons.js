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

// Bộ lọc theo khối lớp, thẻ bài học gọn và trạng thái rỗng cho trang bài học công khai.
(function buildPublicLessonBrowser(){
  const host = document.getElementById("lessonList");
  if(!host || typeof lessons === "undefined") return;
  const content = host.parentNode;
  const searchBox = document.getElementById("searchBox");
  const oldChips = content.querySelectorAll(".chip-btn");
  const oldFilterPanel = oldChips.length ? oldChips[0].closest(".panel") : null;
  const grades = [
    {value:"all", label:"Tất cả"},
    {value:"10", label:"Lớp 10"},
    {value:"11", label:"Lớp 11"},
    {value:"12", label:"Lớp 12"}
  ];
  let activeGrade = "all";

  host.setAttribute("role", "region");
  host.setAttribute("aria-label", "Danh sách bài học công khai");

  const countFor = function(value){
    return value === "all" ? lessons.length : lessons.filter(l => String(l.grade) === value).length;
  };
  const shortDesc = function(text, max){
    const s = String(text || "").trim();
    if(s.length <= max) return s;
    const cut = s.slice(0, max);
    const lastSpace = cut.lastIndexOf(" ");
    return (lastSpace > 0 ? cut.slice(0, lastSpace) : cut) + "…";
  };
  const searchText = function(){
    return searchBox ? searchBox.value.trim().toLowerCase() : "";
  };
  const escape = function(s){
    return typeof escapeHTML === "function"
      ? escapeHTML(String(s))
      : String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]));
  };

  const cardHTML = function(l, idx){
    const stage = l.stage || ("Lớp " + l.grade);
    return `<article class="card lesson-card" data-search="${escape(l.title + " " + (l.topic || "") + " lớp " + l.grade)}">
      <div class="lesson-cover cover-${escape(l.grade)}" aria-hidden="true">${escape(l.icon || "📜")}</div>
      <div class="lesson-content">
        <span class="tag">${escape(stage)} • LỚP ${escape(l.grade)}</span>
        <h3>${escape(l.title)}</h3>
        <p>${escape(shortDesc(l.desc, 130))}</p>
        <button type="button" class="btn btn-small" onclick="openLesson(${idx})">Khám phá chặng →</button>
      </div>
    </article>`;
  };

  const emptyState = function(message, withReset){
    return `<div class="panel state-box" role="status">
      <div class="state-icon" aria-hidden="true">🧭</div>
      <p>${escape(message)}</p>
      ${withReset ? '<button type="button" class="btn btn-outline btn-small" data-reset-lessons>Xem tất cả bài học</button>' : ''}
    </div>`;
  };

  const visibleItems = function(){
    const q = searchText();
    return lessons.filter(function(l){
      if(activeGrade !== "all" && String(l.grade) !== activeGrade) return false;
      if(!q) return true;
      return (l.title + " " + (l.topic || "") + " lớp " + l.grade).toLowerCase().includes(q);
    });
  };

  const renderList = function(){
    const items = visibleItems();
    if(!items.length){
      const q = searchText();
      const message = q
        ? 'Không tìm thấy bài học phù hợp với từ khóa "' + (searchBox ? searchBox.value.trim() : q) + '".'
        : "Khối lớp này chưa có bài học công khai.";
      host.innerHTML = emptyState(message, true);
      return;
    }
    host.innerHTML = `<div class="grid">${items.map(function(l){
      return cardHTML(l, lessons.indexOf(l));
    }).join("")}</div>`;
  };

  const syncButtons = function(){
    buttons.forEach(function(btn){
      const active = btn.dataset.grade === activeGrade;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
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
      activeGrade = g.value;
      syncButtons();
      renderList();
    });
    group.appendChild(btn);
    return btn;
  });

  panel.appendChild(group);
  if(oldFilterPanel){
    oldFilterPanel.replaceWith(panel);
  } else {
    content.insertBefore(panel, host);
  }

  // Nút "Xem tất cả bài học" trong trạng thái rỗng.
  host.addEventListener("click", function(ev){
    const resetBtn = ev.target.closest("[data-reset-lessons]");
    if(!resetBtn) return;
    activeGrade = "all";
    if(searchBox) searchBox.value = "";
    syncButtons();
    renderList();
  });

  // Lọc theo ô tìm kiếm ở thanh trên cùng (gõ tới đâu lọc tới đó).
  if(searchBox){
    searchBox.addEventListener("input", renderList);
  }

  renderList();
})();

// Nhắc khách đăng ký khi muốn lưu ghi chú bài học.
(function remindGuestToSaveNotes(){
  const isGuest = typeof getSession === "function" && getSession() === "guest";
  if(!isGuest) return;

  if(typeof window.openLesson === "function"){
    const originalOpenLesson = window.openLesson;
    window.openLesson = function(index){
      originalOpenLesson.apply(this, arguments);
      const notice = document.querySelector("#appContent .notice");
      if(notice){
        notice.textContent = "✍️ Sổ tay ghi chú cá nhân: bạn đang ở chế độ khách, cần đăng ký tài khoản để lưu ghi chú.";
      }
      const noteBox = document.getElementById("lessonNote");
      if(noteBox){
        noteBox.setAttribute("aria-describedby", "guestNoteHint");
        const hint = document.createElement("p");
        hint.id = "guestNoteHint";
        hint.className = "map-note";
        hint.textContent = "Khách chỉ xem trước bài học. Đăng ký để lưu ghi chú vào sổ tay hải trình.";
        noteBox.insertAdjacentElement("afterend", hint);
      }
    };
  }

  if(typeof window.saveNote === "function"){
    window.saveNote = function(){
      if(typeof openActionModal === "function"){
        openActionModal(`
          <h2 id="actionModalTitle">Đăng ký để lưu ghi chú ✍️</h2>
          <p>Bạn đang xem bài học ở chế độ khách nên ghi chú chưa được lưu. Hãy đăng ký tài khoản để lưu ghi chú và theo dõi tiến độ học tập.</p>
          <div class="hero-actions">
            <a class="btn btn-gold" id="guestNoteRegisterBtn" href="register.html">Đăng ký ngay</a>
            <a class="btn btn-outline" href="login.html">Đã có tài khoản? Đăng nhập</a>
            <button type="button" class="btn btn-small" id="guestNoteLaterBtn">Để sau</button>
          </div>
        `);
        const laterBtn = document.getElementById("guestNoteLaterBtn");
        if(laterBtn){
          laterBtn.addEventListener("click", function(){ closeModal("actionModal"); });
        }
        const registerBtn = document.getElementById("guestNoteRegisterBtn");
        if(registerBtn && typeof toast === "function"){
          registerBtn.addEventListener("click", function(){
            toast("Đang mở trang đăng ký tài khoản...");
          });
        }
      } else if(typeof toast === "function"){
        toast("Đăng ký tài khoản để lưu ghi chú bài học.");
      }
    };
  }
})();
