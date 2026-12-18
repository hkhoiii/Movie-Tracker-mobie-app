# Bản thiết kế "Movie Tracker – Giao diện"

Bản sao các file của canvas thiết kế, lưu ngày 05/12/2026 (phiên bản canvas `1796465021-6efe`).
Canvas gốc (bấm thử được): https://claude.ai/artifact/Uesc8Z5sC4PSnJnFtthUyR

Đây là **bản vẽ để tham khảo**, không phải code của app. Khi viết app, đọc file này để biết màn hình trông thế nào, có chữ gì, bấm vào đâu thì đi đâu. Chỗ nào `docs/plan.md` và thiết kế khác nhau thì làm theo thiết kế.

## File nào chứa gì
- **`Main.dc.html`**: toàn bộ app nằm trong file này.
  - Phần HTML ở trên: giao diện của mọi màn.
  - Phần script ở cuối: dữ liệu phim mẫu và cách các nút hoạt động.
  - Bảng màu và font nằm trong `style`: nền `#0B1020`, thẻ `#141B2F`, nhấn cyan `#22D3EE`, sao/"Tập mới" màu hổ phách `#FBBF24`, font Be Vietnam Pro.
- **Các file `.dc.html` còn lại**: mỗi file chỉ mở `Main` ở sẵn một màn (tham số `start`), để xem được nhiều màn cùng lúc trên canvas.
- **`canvas.json`**: vị trí và tên các khung trên canvas, cùng các ghi chú. Ghi chú màu cam cho biết app hiện khác đi thế nào trước Bước 8 (khi chưa có cloud).

## Các khung
| File | Màn | `start` |
|---|---|---|
| Main | Khám phá – khách (3 nút) | `home` |
| TrangChu | Khám phá – đã đăng nhập (5 nút) | `homeIn` |
| TimKiem | Tìm kiếm | `search` |
| TuPhim | Tủ phim – Đang xem | `shelf` |
| HoSo | Hồ sơ | `profile` |
| NhatKy | Hồ sơ – xem cả trang | `profile` |
| CaiDat | Cài đặt (bánh răng trong Hồ sơ) | `settings` |
| ChiTiet | Chi tiết phim (đã lưu) | `detail` |
| GhiChu | Ghi chú nhanh (mở lại) | `note` |
| TuThem | Tự thêm phim | `add` |
| ChamDiem | Popup chấm điểm | `rating` |
| DangNhap | Đăng nhập | `login` |
| MoiDangNhap | Khách bấm Lưu → mời đăng nhập | `invite` |
| KhamPhaLoc | Khám phá – lọc không còn phim | `homeEmpty` |
| TuMuonXem | Tủ phim – Muốn xem | `shelfWant` |
| TuBoDo | Tủ phim – Bỏ dở | `shelfDropped` |
| TuGhiChu | Tủ phim – Ghi chú | `shelfNotes` |
| TuTrong | Tủ phim – tài khoản mới (trống) | `shelfNew` |
| XemHet | Hộp "Xem hết rồi!" | `finish` |
| DangKy | Đăng ký | `register` |

## Lưu ý
- Tên phim là phim thật. Điểm, số tập, ngày tháng, ghi chú, tên "Phương Linh" và email chỉ là dữ liệu mẫu. Poster là khối màu tạm thay cho ảnh thật.
- Chữ trong thiết kế được viết thẳng trong file. Khi viết app, mọi chữ phải đưa vào `constants/strings.ts` (theo `CLAUDE.md`).
- Các file này mở được đầy đủ trên canvas. Mở trực tiếp bằng trình duyệt thì không chạy, vì thiếu phần hiển thị của canvas.
- Nếu sửa thiết kế trên canvas, nhớ chép lại vào thư mục này để hai bản khớp nhau.
