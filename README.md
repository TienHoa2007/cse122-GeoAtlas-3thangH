# 🌍 GeoAtlas

Hệ thống hỗ trợ giảng dạy và học tập môn Địa lý THPT.  
**Học phần:** Phát triển ứng dụng Web cơ bản (CSE122).

## Giới thiệu

**GeoAtlas** là sản phẩm Web Frontend đa vai trò giúp giáo viên dựng học liệu trực quan (bản đồ tương tác, lớp chồng khí hậu/địa hình/dân cư/kinh tế, bài học gắn bản đồ) và giúp học sinh tiếp thu kiến thức Địa lý THPT sinh động qua bản đồ tương tác, quiz ôn tập có giải thích tức thì và nộp bài tập trực tuyến.

## Thành viên & Phân công

| Ký hiệu | Họ tên | Mã SV | Phụ trách chính |
| :--- | :--- | :--- | :--- |
| **SV1** | Ngô Quang Hoàn | `2551261029` | Khách (`index.html`, `visitor-*`, `register`), Học sinh (`student-*`) |
| **SV2** | Trần Mạnh Hùng | `2551261032` | Giáo viên (`teacher-*`), Dữ liệu & Mock API (`data.js`, `api.js`, `crud.js`, `sketchmap.js`) |
| **SV3** | Nguyễn Tiến Hòa | `2551261027` | Admin (`admin-*`), Dùng chung (`login`, `forgot-password`, `profile`, `settings`, `notifications`, `403`, `404`), CSS/Core/Docs |

## Tài liệu & Thiết kế

* [Đề xuất dự án](docs/project-proposal.md)
* [Phân công nhóm](docs/team-assignment.md)
* [Bảng kiểm kê màn hình](docs/screen-list.md)
* [Khai báo sử dụng AI](docs/ai-usage-report.md)
* [Link thiết kế Canva / Figma](design/canva-link.txt)

## Quy trình Git

* **Nhánh:** `main` (ổn định), `dev` (tích hợp), `feature/...` (phát triển theo thành viên/chức năng)
* **Luồng làm việc:** `task → branch → code → commit → push → PR → review → merge dev → test → merge main`
* **Chuẩn commit (Conventional Commit):** `feat:`, `fix:`, `style:`, `refactor:`, `docs:`

## Tiến độ thực hiện

| Mốc | Nội dung | Trạng thái | Ghi chú |
| :--- | :--- | :---: | :--- |
| **Mốc 1** | Chốt đề tài, Phân tích nghiệp vụ & Thiết kế Figma/Canva | **Hoàn thành (100%)** | Đã nộp, chờ duyệt |
| **Mốc 2** | Giao diện HTML/CSS chuẩn ngữ nghĩa, Responsive & Design System | **Đang thực hiện** | Đã chuẩn hóa CSS/Responsive (không inline CSS) và hoàn thiện HTML đa vai trò; đang tách commit trên `feature/...` để tạo PR vào `dev` |
| **Mốc 3+** | Tích hợp JS/DOM, Mock API, kiểm thử & video OBS | **Sắp tới** | — |
