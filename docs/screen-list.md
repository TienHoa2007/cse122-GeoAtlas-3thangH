# Bảng kiểm kê màn hình: GeoAtlas

## Mục tiêu theo vai trò

| Vai trò   | Mục tiêu                                           |
| --------- | -------------------------------------------------- |
| Khách     | Tìm hiểu khóa học, xem thử và đăng ký              |
| Học sinh  | Khám phá bản đồ, ôn tập, nộp bài, theo dõi tiến độ |
| Giáo viên | Dựng học liệu, giao và chấm bài                    |
| Admin     | Quản trị tài khoản, nội dung và cấu hình           |

| Ký hiệu | Họ tên          | Mã SV      | Phụ trách           |
| ------- | --------------- | ---------- | ------------------- |
| SV1     | Ngô Quang Hoàn  | 2551261029 | K-01..03, SV-01..05 |
| SV2     | Trần Mạnh Hùng  | 2551261032 | GV-01..0            |
| SV3     | Nguyễn Tiến Hòa | 2551261027 | AD-01..03, C-01..07 |

## A. Màn hình nền tảng bắt buộc (16)

| Mã    | Vai trò   | Tệp                        | Màn hình              | Nhiệm vụ                                        | CRUD    | Người phụ trách |
| ----- | --------- | -------------------------- | --------------------- | ----------------------------------------------- | ------- | --------------- |
| K-01  | Khách     | index.html                 | Trang chủ Khách       | Giới thiệu khóa học, vùng nổi bật               | R       | SV1             |
| K-02  | Khách     | visitor-preview.html       | Preview bản đồ mẫu    | Xem thử bản đồ công khai                        | R       | SV1             |
| K-03  | Khách     | register.html              | Đăng ký               | Tạo tài khoản học sinh/giáo viên                | C       | SV1             |
| SV-01 | Học sinh  | student-dashboard.html     | Dashboard             | Vùng đã học, điểm quiz                          | R       | SV1             |
| SV-02 | Học sinh  | student-map.html           | Bản đồ tương tác      | Click địa danh, phóng to, lọc, bài học liên kết | R       | SV1             |
| SV-03 | Học sinh  | student-layers.html        | Lớp chồng             | Bật/tắt lớp khí hậu, địa hình, dân cư, kinh tế  | R       | SV1             |
| SV-04 | Học sinh  | student-quiz.html          | Quiz ôn tập           | Trắc nghiệm có hình, giải thích                 | C/R     | SV1             |
| SV-05 | Học sinh  | student-submission.html    | Nộp bài               | Làm, nộp, xem điểm và phản hồi                  | C/R     | SV1             |
| GV-01 | Giáo viên | teacher-dashboard.html     | Dashboard GV          | Học sinh, điểm, hoạt động                       | R       | SV2             |
| GV-02 | Giáo viên | teacher-region-manage.html | Quản lý vùng/địa danh | Nhập vùng, địa danh, đặc điểm                   | C/R/U/D | SV2             |
| GV-03 | Giáo viên | teacher-map-build.html     | Dựng bản đồ/lớp       | Dựng bản đồ, định nghĩa lớp chồng               | C/R/U/D | SV2             |
| GV-04 | Giáo viên | teacher-lesson-build.html  | Soạn bài học          | Bài học gắn bản đồ, địa danh                    | C/R/U/D | SV2             |
| GV-05 | Giáo viên | teacher-assignment.html    | Giao và chấm bài      | Hạn nộp, chấm, phản hồi                         | C/R/U   | SV2             |
| GV-06 | Giáo viên | teacher-questions.html     | Quản lý câu hỏi quiz  | Soạn câu hỏi, đáp án, giải thích               | C/R/U/D | SV2             |
| AD-01 | Admin     | admin-dashboard.html       | Dashboard Admin       | Người dùng, nội dung, hoạt động, báo cáo        | R       | SV3             |
| AD-02 | Admin     | admin-user-management.html | Quản lý tài khoản     | Tài khoản, vai trò, lớp, vô hiệu hóa            | C/R/U/D | SV3             |
| AD-03 | Admin     | admin-config.html          | Cấu hình              | Vùng, loại lớp bản đồ                           | C/R/U   | SV3             |

## B. Màn hình dùng chung (7)

| Mã   | Vai trò    | Tệp                  | Màn hình       | Nhiệm vụ                           | CRUD | Người phụ trách |
| ---- | ---------- | -------------------- | -------------- | ---------------------------------- | ---- | --------------- |
| C-01 | Dùng chung | login.html           | Đăng nhập      | Đăng nhập, điều hướng theo vai trò | R    | SV3             |
| C-02 | Dùng chung | forgot-password.html | Quên mật khẩu  | Mô phỏng yêu cầu đặt lại           | U    | SV3             |
| C-03 | Dùng chung | profile.html         | Hồ sơ          | Xem, sửa thông tin                 | R/U  | SV3             |
| C-04 | Dùng chung | settings.html        | Cài đặt        | Giao diện sáng/tối, tùy chọn       | R/U  | SV3             |
| C-05 | Dùng chung | notifications.html   | Thông báo      | Xem, đánh dấu đã đọc               | R/U  | SV3             |
| C-06 | Dùng chung | 403.html             | Không có quyền | Báo lỗi, quay lại                  | R    | SV3             |
| C-07 | Dùng chung | 404.html             | Không tìm thấy | Báo lỗi, về trang chủ              | R    | SV3             |

## C. Màn hình mở rộng đã đồng bộ (8)

| Mã    | Vai trò       | Tệp                        | Màn hình              | Nhiệm vụ                                        | CRUD    |
| ----- | ------------- | -------------------------- | --------------------- | ----------------------------------------------- | ------- |
| K-04  | Khách         | visitor-lessons.html       | Bài học công khai     | Xem thử bài học GDPT 2018/2025                  | R       |
| K-05  | Khách         | visitor-map.html           | Bản đồ công khai      | Xem bản đồ 34 tỉnh/thành & quả cầu 3D           | R       |
| SV-06 | Học sinh      | student-lessons.html       | Kho bài học           | Đọc 21 chuyên đề và lưu ghi chú cá nhân         | C/R/U   |
| SV-07 | Học sinh      | student-ai.html            | AI trợ giảng          | Hỏi đáp kiến thức Địa lí & kỹ năng biểu đồ      | R       |
| GV-07 | Giáo viên     | teacher-classes.html       | Quản lý lớp học       | Tạo/xóa lớp, xem danh sách học sinh & điểm số   | C/R/D   |
| GV-08 | Giáo viên     | teacher-ai.html            | AI hỗ trợ giáo viên   | Gợi ý phương pháp giảng dạy, phân tích biểu đồ  | R       |
| AD-04 | Admin         | admin-lessons.html         | Quản lý nội dung      | Theo dõi và duyệt học liệu THPT                 | R       |
| AD-05 | Admin         | admin-security.html        | Bảo mật & Phân quyền  | Ma trận phân quyền RBAC và nhật ký phiên        | R       |

## Trạng thái cần có (khi phù hợp)

Đang tải, rỗng, thành công, lỗi, vô hiệu hóa, đang chờ, bị từ chối, hoàn thành, đã hủy/lưu trữ.

Với dữ liệu nghiệp vụ, thao tác D nên là lưu trữ hoặc vô hiệu hóa.
