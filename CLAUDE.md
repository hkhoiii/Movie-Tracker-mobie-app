# Movie Tracker: Quy tắc bắt buộc của dự án

App React Native (Expo + Expo Router) giúp người xem phim ở Việt Nam tra cứu phim (TMDB), lưu tủ phim, theo dõi tiến độ tập và ghi nhật ký. App KHÔNG phát phim.
Kế hoạch chi tiết và thứ tự các bước: `docs/plan.md`.

## 1. Ngôn ngữ giao diện
- Giao diện mặc định là tiếng Việt tự nhiên.
- Tên phim và tóm tắt: gọi TMDB với `language=vi-VN`; nếu trống thì lấy bản tiếng Anh (`en-US`).
- Mọi chuỗi chữ hiển thị trên giao diện phải nằm trong file ngôn ngữ riêng (ví dụ `constants/strings.ts`). Không viết cứng chữ rải rác trong component.

## 2. Giải thích dễ hiểu trước khi làm
- Người phụ trách dự án không rành kỹ thuật.
- Trước mỗi thay đổi lớn hoặc khi tạo cấu trúc mới, giải thích bằng tiếng Việt đơn giản: sắp làm gì, tại sao làm vậy, dữ liệu chạy từ đâu đến đâu.
- Tránh thuật ngữ; nếu buộc phải dùng thì giải thích ngay bằng ví dụ đời thường.

## 3. Bảo mật tuyệt đối các key
- Không bao giờ đưa TMDB API Read Access Token, key/cấu hình Firebase hay mật khẩu vào thẳng code.
- Không in key ra log, console hay màn hình (kể cả khi debug).
- Mọi biến bí mật chỉ đọc từ file `.env` (ví dụ `EXPO_PUBLIC_TMDB_TOKEN`). Luôn đảm bảo `.env` có trong `.gitignore`.
- Khi cần key mới: thêm dòng mẫu vào `.env` và hướng dẫn người dùng tự dán. KHÔNG yêu cầu gửi key vào khung chat.

## 4. Nguyên tắc cốt lõi của app
- **Hai chế độ:**
  - **Khách (chưa đăng nhập):** được xem trang Khám phá (gồm danh sách phim chọn sẵn và phim thịnh hành từ TMDB), được Tìm kiếm và xem Chi tiết phim. Không lưu tủ phim, không ghi nhật ký, không theo dõi tập, không nhận thông báo tập mới, không có nút "+".
  - **Đã đăng nhập:** dùng đầy đủ mọi tính năng.
- Dữ liệu cá nhân lưu riêng theo từng tài khoản; đăng xuất thì ẩn, không xóa.
- Khi khách bấm vào tính năng cần tài khoản (Lưu vào tủ, Ghi chú, Theo dõi tập...), hiện hộp thoại mời đăng nhập thân thiện. Không báo lỗi, không ẩn nút đi.
- **Thanh điều hướng (dùng thống nhất tên "Khám phá"):**
  - Khách, 3 nút: Tài khoản · Khám phá · Tìm kiếm.
  - Đã đăng nhập, 5 nút: Khám phá · Tìm kiếm · "+" · Tủ phim · Hồ sơ.
- **Dùng được khi mất mạng (với người đã đăng nhập):** dữ liệu ghi vào máy trước (AsyncStorage), có mạng thì đồng bộ lên cloud (Firestore).
- **Đồng bộ không mất dữ liệu:** khi dùng nhiều máy, GỘP theo "thời điểm sửa cuối" của từng mục, bản sửa gần nhất thắng. Không ghi đè làm mất phim đã lưu. Xóa phim thì đánh dấu đã xóa (không xóa hẳn).
- **Tiết kiệm pin:** tác vụ chạy ngầm kiểm tra tập mới chỉ chạy cho người đã đăng nhập, chỉ hỏi các phim bộ Đang xem có trên TMDB, gọn, có giới hạn, và luôn có công tắc bật/tắt trong Cài đặt.

## 5. Làm từng bước nhỏ và kiểm tra
- Làm đúng thứ tự các bước trong `docs/plan.md`, mỗi lần chỉ MỘT bước.
- Xong mỗi bước thì dừng lại, đưa danh sách "Kiểm tra" cụ thể để người dùng tự thử trên máy ảo Android hoặc điện thoại.
- Chỉ sang bước tiếp theo khi người dùng xác nhận đã đạt.
