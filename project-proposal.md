# Đề xuất dự án: GeoAtlas

## 1. Lĩnh vựcs

Giáo dục trung học phổ thông, giảng dạy Địa lý.

## 2. Ngữ cảnh

Địa lý THPT yêu cầu đọc hiểu bản đồ, nắm đặc điểm địa hình, khí hậu, các vùng kinh tế. Bản đồ giấy/slide tĩnh khó chuyển tải sự phân bố và chồng ghép nhiều lớp thông tin. Học sinh khó hình dung quan hệ giữa địa hình - khí hậu - kinh tế. Giáo viên cần bản đồ tương tác và lớp chồng thông tin để dạy trực quan và kiểm tra nhanh.

## 3. Vấn đề

- P1: Bản đồ tĩnh khó thể hiện sự phân bố và quan hệ giữa các lớp thông tin.
- P2: Học sinh khó nắm đặc điểm từng vùng và ý nghĩa vị trí địa lý khi chỉ đọc slide.
- P3: Giáo viên tốn công dựng bản đồ minh họa, khó đồng bộ học liệu giữa các lớp.
- P4: Học sinh thiếu kênh tự ôn bằng câu hỏi trắc nghiệm có hình ảnh.

## 4. Mục tiêu

- O1: Xây dựng sản phẩm frontend có hành trình người dùng rõ ràng.
- O2: Thiết kế đủ giao diện cho từng vai trò.
- O3: Thể hiện CRUD và trạng thái nghiệp vụ cho vùng, địa danh, lớp bản đồ, bài học, quiz, bài nộp.
- O4: Dùng JavaScript/DOM cho bản đồ tương tác, lớp chồng, tooltip, tìm kiếm, lọc, kiểm tra biểu mẫu.
- O5: Dùng dữ liệu từ mock API hoặc LocalStorage.
- O6: Đề xuất ý tưởng AI mô phỏng (tùy chọn).
- O7: Làm việc nhóm bằng bảng công việc và Git/GitHub theo nhánh, PR.

## 5. Vai trò

| Vai trò       | Trách nhiệm                                                    |
| ------------- | -------------------------------------------------------------- |
| Khách         | Xem giới thiệu, xem bản đồ mẫu, đăng ký                        |
| Học sinh      | Khám phá bản đồ, xem lớp chồng, làm quiz, nộp bài, xem tiến độ |
| Giáo viên     | Dựng vùng, địa danh, lớp bản đồ, bài học; giao và chấm bài     |
| Quản trị viên | Quản lý tài khoản, vùng, loại lớp, cấu hình, báo cáo           |

## 6. Luồng nghiệp vụ chính

1. **Dạy học:** Giáo viên tạo vùng và địa danh → dựng lớp bản đồ → soạn bài học → học sinh xem bài cùng bản đồ.
2. **Giao bài:** Giáo viên giao bài → học sinh làm và nộp → giáo viên chấm, phản hồi → học sinh xem kết quả.
3. **Ôn tập:** Học sinh chọn quiz → trả lời → xem giải thích → xem tiến độ.
4. **Quản trị:** Admin tạo tài khoản → gán vai trò, lớp → vô hiệu hóa khi cần.

## 7. Cách truyền đạt kiến thức

| Cách                                             | Màn hình            | Lợi ích                         |
| ------------------------------------------------ | ------------------- | ------------------------------- |
| Bản đồ tương tác (click, phóng to, tooltip, lọc) | student-map.html    | Thấy vị trí và sự phân bố       |
| Lớp chồng khí hậu, địa hình, dân cư, kinh tế     | student-layers.html | So sánh quan hệ giữa các yếu tố |
| Quiz có hình ảnh và giải thích                   | student-quiz.html   | Sửa sai ngay, tự đánh giá       |
| Bài học gắn bản đồ                               | student-map.html    | Đọc và quan sát cùng lúc        |

## 8. Phạm vi

**Bắt buộc:** đủ vai trò và màn hình; điều hướng; responsive; CRUD mô phỏng; tìm kiếm, lọc, kiểm tra biểu mẫu; mock API/JSON; trực quan hóa kiến thức; minh chứng Git, bảng công việc, video OBS.

**Nên có:** biểu đồ, thông báo nổi, trạng thái rỗng/tải/lỗi, component dùng lại, chế độ sáng/tối.

**Tùy chọn:** AI nâng cao, LLM API thật, hoạt ảnh nhỏ, PWA, cá nhân hóa. Chỉ làm sau khi xong phần bắt buộc.

## 9. Công nghệ dự kiến

HTML, CSS, JavaScript; bản đồ SVG; JSON Server, MockAPI hoặc LocalStorage (nhóm chốt trước khi viết mã); Git/GitHub.

## 10. Dữ liệu

users, regions, places, mapLayers, layerData, lessons, quizQuestions, quizResults, assignments, submissions.
