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
