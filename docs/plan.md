# Kế hoạch: Ứng dụng "Movie Tracker"

> Bản này viết lại theo `CLAUDE.md` mới và bản thiết kế **"Movie Tracker – Giao diện"** (canvas: https://claude.ai/artifact/Uesc8Z5sC4PSnJnFtthUyR). Chỗ nào plan và thiết kế khác nhau thì **theo thiết kế**.

## Bối cảnh

Người xem phim ở Việt Nam, nhất là phim bộ dài tập (Trung, Hàn, hoạt hình 3D), gặp 4 vấn đề:
1. Thấy phim hay trên TikTok/Facebook hoặc nghe bạn kể, rồi quên tên.
2. Phim 50–200 tập, xem rải rác trên nhiều trang web/app. Lịch sử trình duyệt bị xóa hoặc trang đổi tên miền là mất dấu.
3. Phim quá nhiều, phải xem thử vài tập mới biết dở.
4. Danh sách phim, tiến độ và cảm nhận không được lưu ở đâu cả.

**Giải pháp:** một cuốn sổ tay phim trên điện thoại. App ghép thông tin phim có sẵn trên mạng (TMDB) với dữ liệu riêng của người dùng. App **không phát phim**, chỉ giúp nhớ, chọn và theo dõi những phim người dùng xem ở bất kỳ đâu.

**Hai chế độ:**
- **Khách (chưa đăng nhập):** được xem Khám phá, Tìm kiếm, Chi tiết phim (kể cả trailer và phim tương tự). Không có tủ phim, ghi chú, nhật ký, theo dõi tập hay thông báo tập mới. Khi bấm Lưu, "Tự thêm" hoặc tính năng cần tài khoản, app hiện **hộp thoại mời đăng nhập** thân thiện, không báo lỗi.
- **Đã đăng nhập:** dùng đầy đủ tính năng. Dữ liệu ghi vào máy trước, có mạng thì đồng bộ lên cloud.

**Công nghệ** (giải thích đơn giản):
- **React Native + Expo**: viết app một lần, chạy được trên Android (sau này cả iPhone nếu cần).
- **Expo Router**: lo việc chuyển qua lại giữa các màn hình.
- **TMDB API**: "kho dữ liệu phim" miễn phí trên mạng, có poster, tóm tắt, số tập, điểm, trailer, phim thịnh hành. Luôn hỏi tiếng Việt (`vi-VN`) trước, thiếu thì lấy tiếng Anh (`en-US`).
- **AsyncStorage**: "ngăn kéo" lưu dữ liệu ngay trong điện thoại, không cần mạng.
- **Firebase Authentication**: dịch vụ của Google lo việc đăng ký và đăng nhập. Phần Email/mật khẩu chạy ngay trên Expo Go. Phần đăng nhập Google cần "development build" (giải thích ở Bước 8).
- **Firestore**: "tủ hồ sơ trên mạng" của Firebase, dùng để lưu tủ phim lên cloud và đồng bộ giữa các máy.
- **expo-notifications + expo-background-task**: hiện thông báo, và cho app tự kiểm tra tập mới khi đang đóng.
- **File chữ riêng `constants/strings.ts`**: mọi chữ tiếng Việt hiển thị trên màn hình nằm ở đây, không viết rải rác trong code.
- **File phim chọn sẵn `constants/featuredMovies.ts`**: danh sách "Gợi ý của Movie Tracker". Bạn tự mở ra sửa được, giống như sửa một danh sách trong sổ.

## Những gì bạn đã chọn

| Chủ đề | Quyết định |
|---|---|
| Phạm vi | Làm phần lõi trước, các tính năng khác thêm dần |
| Hai chế độ | **Khách**: Khám phá, Tìm kiếm, Chi tiết phim. **Đã đăng nhập**: đầy đủ. Khách bấm tính năng cần tài khoản thì hiện hộp thoại mời đăng nhập |
| Thanh dưới | **Khách, 3 nút**: Tài khoản · Khám phá · Tìm kiếm. **Đã đăng nhập, 5 nút**: Khám phá · Tìm kiếm · "+" · Tủ phim · Hồ sơ |
| Khám phá | 2 phần: **Gợi ý của Movie Tracker** (danh sách cố định, bạn tự sửa, mất mạng vẫn hiện) và **Thịnh hành** (lấy từ TMDB, giữ tạm 1 ngày). Nút lọc: Tất cả · Phim bộ · Hoạt hình 3D · Phim lẻ |
| Phim chưa rõ tên | **Ghi chú nhanh** (mô tả + link), sau này bấm "Tìm và gắn phim" để gắn vào phim thật |
| Nơi xem | Mỗi phim lưu **tên nơi xem + link**, bấm là mở |
| Màn chi tiết | Thể loại, diễn viên, năm, quốc gia, trailer, phim tương tự; phần "Của tôi" có ô **Ghi chú** (ai giới thiệu, vì sao muốn xem) |
| Trạng thái | 4 trạng thái: **Muốn xem · Đang xem · Đã xem · Bỏ dở** |
| Chấm điểm | **1–5 sao**, cho phép nửa sao, kèm cảm nhận |
| Hồ sơ | Tên + ảnh đại diện, thống kê trong năm, **Phim tâm đắc** (4,5–5 sao), **Nhật ký**. Cài đặt mở từ **nút bánh răng** trong Hồ sơ |
| Thông báo | Chỉ cho người đã đăng nhập: kiểm tra tập mới **khi mở app** và **chạy ngầm**, kèm **lịch nhắc tự đặt**; có **công tắc bật/tắt** trong Cài đặt |
| Tài khoản | **Email/Mật khẩu** làm trước (chạy trên Expo Go); **Google** làm sau cùng với đồng bộ cloud |
| Tên người dùng | Màn Đăng ký có ô **Tên hiển thị**; đăng nhập Google thì lấy tên từ tài khoản Google. Ảnh đại diện ở Hồ sơ và Cài đặt đều là chữ cái đầu của tên |
| Trạng thái đồng bộ | Trước Bước 8 (chưa có cloud) app ghi **"Chỉ lưu trên máy này"**; từ Bước 8 mới ghi "Đã đồng bộ lúc…" |
| Gộp dữ liệu | Gộp theo "thời điểm sửa cuối" của từng mục, **bản sửa gần nhất thắng**. Xóa phim thì đánh dấu đã xóa, không xóa hẳn |
| TMDB key | Đã có; bạn tự dán vào file `.env` tạo sẵn |
| Giao diện | Nền tối xanh đêm, nhấn màu cyan, font Be Vietnam Pro, theo đúng bản thiết kế trên canvas |

---

## 1. Các màn hình

### A. Màn hình của khách (chưa đăng nhập)

**Thanh dưới 3 nút:** Tài khoản (biểu tượng người có ổ khóa) · Khám phá · Tìm kiếm.

**① Khám phá** (màn hình mở đầu)
- Tiêu đề "Khám phá", hàng nút lọc kéo ngang: Tất cả · Phim bộ · Hoạt hình 3D · Phim lẻ. Nút lọc áp dụng cho cả hai phần bên dưới.
- **Gợi ý của Movie Tracker**: hàng poster kéo ngang, lấy từ file `featuredMovies.ts`. Mất mạng vẫn hiện tên và năm; có mạng thì thêm poster và thông tin từ TMDB.
- **Thịnh hành**: lưới 3 cột, mỗi phim có poster, điểm TMDB, tên, năm và quốc gia. Lấy từ TMDB, cập nhật mỗi ngày.
- Lọc mà không còn phim nào thì hiện "Chưa có phim phù hợp."
- Cuối trang ghi nguồn "Dữ liệu phim do TMDB cung cấp."
- Khách **không** thấy dấu ✓ "đã có trong tủ".

**② Tìm kiếm**
- Ô gõ tên phim: tiếng Việt, tiếng Anh hay tên gốc đều được, gõ không dấu cũng ra. Tìm cả phim lẻ lẫn phim bộ.
- Mỗi kết quả có: poster, tên (tiếng Việt nếu có), dòng tên gốc · tên tiếng Anh, dòng năm · loại · quốc gia.
- Cuối danh sách: "Không thấy phim? Tự thêm →". Khách bấm vào thì hiện hộp thoại mời đăng nhập.

**③ Chi tiết phim (bản của khách)**
- Poster lớn, tên Việt + tên gốc, năm, quốc gia, thể loại, điểm TMDB, tóm tắt, diễn viên chính, số tập.
- Nút **Xem trailer** (mở YouTube) và hàng **Phim tương tự** ở cuối.
- Có 4 nút trạng thái (Muốn xem / Đang xem / Đã xem / Bỏ dở). Khách bấm vào thì hiện hộp thoại mời đăng nhập.
- **Không có phần "Của tôi"**.

**④ Hộp thoại mời đăng nhập**
- Tiêu đề đổi theo việc khách vừa bấm, ví dụ "Đăng nhập để lưu phim" hoặc "Đăng nhập để tự thêm phim".
- 3 lợi ích ngắn: lưu phim với 4 trạng thái; theo dõi tập và nhận báo tập mới; ghi chú, chấm sao, nhật ký.
- 3 nút: **Đăng nhập** · **Tạo tài khoản** · **Để sau**.
- Đăng nhập xong thì quay lại đúng phim đang xem.

**⑤ Đăng nhập / Đăng ký** (mở từ nút Tài khoản hoặc từ hộp thoại mời)
- Hai mục chuyển qua lại: Đăng nhập / Đăng ký.
- **Đăng nhập**: Email, Mật khẩu, link "Quên mật khẩu?". Bấm vào thì gửi email đặt lại mật khẩu và báo "Đã gửi link…".
- **Đăng ký**: **Tên hiển thị**, Email, Mật khẩu, Nhập lại mật khẩu.
- Ba thứ sau có trong thiết kế nhưng **chỉ hiện từ Bước 8** (khi đã có cloud):
  - nút **"Đăng nhập bằng Google"**;
  - câu "Dữ liệu được sao lưu lên cloud." ở đầu màn;
  - dòng "Dùng nhiều máy? Dữ liệu tự gộp theo lần sửa gần nhất, không mất phim nào."
- Trên canvas: khung "Đăng nhập / Đăng ký" và khung "Đăng ký" (hàng 3), có ghi chú màu cam về bản trước Bước 8.

### B. Màn hình khi đã đăng nhập

**Thanh dưới 5 nút:** Khám phá · Tìm kiếm · **"+"** (nút tròn cyan ở giữa) · Tủ phim · Hồ sơ.

**① Khám phá** và **② Tìm kiếm**: giống bản của khách, có thêm dấu ✓ trên những phim đã có trong tủ.

**③ Nút "+"**: mở menu nhỏ gồm **Ghi chú nhanh** và **Tự thêm phim**.

**④ Tủ phim**
- Tiêu đề "Tủ phim", bên cạnh là trạng thái lưu: **"Chỉ lưu trên máy này"** từ Bước 4 đến Bước 7; từ Bước 8 là "Đã đồng bộ 20:15" (bản đang vẽ trên canvas).
- 5 nút lọc, **kéo ngang được** để thấy mục bị khuất: Đang xem (mặc định) · Muốn xem · Đã xem · Bỏ dở · Ghi chú. Mỗi nút có số đếm.
- Thẻ phim: poster nhỏ, tên, loại, năm, nhãn **"Tập mới"** nếu có.
  - Phim **Đang xem**: thanh tiến độ "85/120" và nút **"+1 tập"** ngay trên thẻ.
  - Phim **Muốn xem**: hiện câu ghi chú (ví dụ "Lan bảo hay").
  - Phim **Bỏ dở**: "Dừng ở tập 6/40".
- Mục **Ghi chú**: danh sách ghi chú nhanh của phim chưa rõ tên.
- Mục trống thì hiện "Chưa có phim nào ở mục này." (ví dụ tài khoản mới).
- Trên canvas, hàng 3 có sẵn các khung: Muốn xem, Bỏ dở, Ghi chú, tủ trống của tài khoản mới.

**⑤ Chi tiết phim (bản đã đăng nhập)**: giống bản của khách. Khi phim đã trong tủ thì hiện thêm phần **"Của tôi"**:
- **Tiến độ**: tập đang xem / tổng số tập, nút −1 / +1, hoặc gõ số tập.
- **Sửa số tập**: nhập tổng số tập đúng nếu TMDB ghi sai.
- **Xem ở đâu**: tên nơi xem + link, nút "Mở".
- **Ghi chú**: ai giới thiệu, vì sao muốn xem…
- **Lịch nhắc tập mới**: chọn thứ trong tuần + giờ.
- **Đánh giá của tôi**: số sao + cảm nhận (sau khi Đã xem hoặc Bỏ dở).
- Nút **Xóa khỏi tủ phim**.

**⑥ Hộp "Xem hết rồi!"**: tự hiện khi bấm "+1" tới tập cuối. Có hai nút "Chưa" và "Chuyển sang Đã xem" (bấm thì phim sang Đã xem và hiện popup chấm điểm).

**⑦ Popup chấm điểm**: tự hiện khi chuyển sang Đã xem hoặc Bỏ dở. Gồm câu hỏi "Bạn chấm phim này mấy sao?", 1–5 sao có nửa sao, ô cảm nhận, nút "Bỏ qua" và "Lưu". Phía sau popup, nút trạng thái đang sáng là **Đã xem** (hoặc **Bỏ dở**), vì phim đã được chuyển sang trạng thái đó.

**⑧ Ghi chú nhanh**: ô mô tả ("phim Trung, nữ chính làm thầy thuốc"), ô link TikTok/Facebook, nút "Lưu ghi chú".
- Khi mở lại một ghi chú, có thêm nút **"Tìm và gắn phim"**: tìm đúng phim rồi gắn vào tủ. Nội dung ghi chú chuyển vào ô "Ghi chú" của phim.
- Có nút "Xóa ghi chú".

**⑨ Tự thêm phim**: dành cho phim không có trên TMDB.
- Gồm: chọn ảnh poster từ máy, tên phim, loại (Phim lẻ / Phim bộ), tổng số tập, ghi chú.
- Nút "Lưu vào tủ (Muốn xem)".

**⑩ Hồ sơ** (tab 5)
- Đầu trang: **nút bánh răng** (mở Cài đặt) + **tên hiển thị**.
- Ảnh đại diện là chữ cái đầu của tên (chữ đầu của từ đầu và từ cuối, ví dụ "Phương Linh" → "PL"), email, trạng thái lưu: **"Chỉ lưu trên máy này"** trước Bước 8, "Đã đồng bộ lúc 20:15" từ Bước 8.
- **2 ô thống kê năm nay**: số phim đã xem, số tập đã xem.
- **Phim tâm đắc**: tối đa 4 poster, lấy các phim Đã xem được chấm 4,5–5 sao.
- **Nhật ký · Mới nhất**: phim Đã xem và Bỏ dở, mới nhất ở trên, kèm ngày, số sao và cảm nhận.

**⑪ Cài đặt** (mở từ bánh răng trong Hồ sơ, có nút quay lại)
- **Thông báo**: công tắc "Thông báo tập mới"; công tắc "Kiểm tra tập mới khi chạy ngầm" (tắt để tiết kiệm pin).
- **Tài khoản**: ảnh đại diện (giống hệt Hồ sơ), tên hiển thị, email, trạng thái lưu ("Chỉ lưu trên máy này" trước Bước 8, "Đã đồng bộ lúc…" từ Bước 8), nút **Đăng xuất**.
- **Giới thiệu**: Movie Tracker, phiên bản, câu "Ứng dụng không phát phim", câu ghi nguồn TMDB.

---

## 2. Dữ liệu cần lưu

**Nguyên tắc:**
- Thông tin phim lấy từ TMDB khi cần, không lưu hết.
- Chỉ lưu dữ liệu riêng của người dùng, cộng vài thông tin để hiện danh sách khi mất mạng.
- **Khách không lưu dữ liệu cá nhân nào.** Trên máy của khách chỉ có danh sách phim chọn sẵn (nằm sẵn trong app) và bộ nhớ tạm từ TMDB.

### a) Danh sách phim chọn sẵn ("Gợi ý của Movie Tracker"), có sẵn trong app
Nằm trong file `constants/featuredMovies.ts`, bạn tự sửa được. Mỗi phim một dòng:

| Thông tin | Ví dụ | Ghi chú |
|---|---|---|
| Mã TMDB | `61886` | Để lấy poster và chi tiết khi có mạng |
| Loại | `phim_bo` hoặc `phim_le` | TMDB tách hai loại này riêng, nên phải ghi rõ |
| Nhóm lọc | `phim_bo` / `hoat_hinh_3d` / `phim_le` | Để nút lọc vẫn chạy khi mất mạng |
| Tên, năm | "Hoa Thiên Cốt", 2015 | Hiện ngay cả khi không có mạng |
| Quốc gia | "Trung Quốc" | Để lúc mất mạng vẫn hiện "2015 · Trung Quốc" như thiết kế |

### b) Bộ nhớ tạm từ TMDB (không phải dữ liệu cá nhân, dùng chung cho khách và người đã đăng nhập)
- **Phim thịnh hành**: giữ khoảng **1 ngày**. Quá 1 ngày, nếu có mạng thì lấy danh sách mới.
- **Chi tiết phim vừa xem, poster và thông tin của phim chọn sẵn**: giữ khoảng 1 ngày, để mở lại nhanh và đỡ gọi mạng.

### c) Dữ liệu cá nhân: lưu **riêng theo từng tài khoản**
Mỗi tài khoản có một "ngăn kéo" riêng trên máy, đặt tên theo mã tài khoản. Ví dụ: tài khoản A và tài khoản B dùng chung một điện thoại thì không thấy tủ phim của nhau.

**Thông tin tài khoản:**
- Mã tài khoản, email, **tên hiển thị**. Lưu trong hồ sơ tài khoản của Firebase (nhập ở màn Đăng ký, hoặc lấy từ tài khoản Google), và lưu kèm một bản trên máy để mất mạng vẫn hiện tên.
- Ảnh đại diện không cần lưu: app tự lấy chữ cái đầu của tên.

**Phim trong tủ** (mỗi phim một mục):

| Thông tin | Ví dụ | Ghi chú |
|---|---|---|
| Mã riêng | `a1b2c3` | Do app tạo |
| Nguồn | `tmdb` hoặc `tu_them` | |
| Mã TMDB + loại | `12345`, `phim_bo` | Trống nếu tự thêm |
| Tên, tên gốc, năm | "Hoa Thiên Cốt", "花千骨", 2015 | Lưu sẵn để hiện khi mất mạng |
| Poster | link TMDB hoặc ảnh trong máy | |
| Tổng số tập (TMDB) | 50 | |
| Tổng số tập (người dùng sửa) | 58 | Nếu có thì ưu tiên số này |
| Trạng thái | `dang_xem` | `muon_xem` / `dang_xem` / `da_xem` / `bo_do` |
| Tập đang xem | 32 | |
| Nơi xem: tên + link | "Web ABC", `https://...` | |
| Ghi chú | "Lan bảo hay" | Ai giới thiệu, vì sao muốn xem |
| Số sao, cảm nhận | 4.5, "Đoạn cuối hơi dài" | |
| Ngày thêm / bắt đầu / xong | | Dùng cho Nhật ký, thống kê năm, Phim tâm đắc |
| Lịch nhắc | T4, T5 · 20:00 | Có thể trống |
| Số tập đã ra lần kiểm tra trước | 30 | Để so sánh, biết có tập mới |
| Có tập mới? | có/không | Hiện nhãn "Tập mới" |
| Thời điểm sửa cuối | | **Dùng để gộp dữ liệu khi đồng bộ** |
| Đã xóa? | có/không | Xóa phim chỉ đánh dấu, để máy khác cũng biết mà xóa theo |

**Ghi chú nhanh:** mã riêng · nội dung · link · ngày tạo · thời điểm sửa cuối · đã gắn với phim nào (nếu có) · đã xóa?

**Cài đặt (chỉ lưu trên máy, theo tài khoản):** bật thông báo? · bật chạy ngầm? · lần kiểm tra tập mới gần nhất · lần đồng bộ gần nhất.

### Lưu ở đâu
- **Trên máy (AsyncStorage)**: dữ liệu cá nhân luôn ghi vào đây trước, nên app vẫn chạy bình thường khi mất mạng.
- **Khi đăng xuất**: dữ liệu của tài khoản đó được **ẩn đi, không xóa**. Đăng nhập lại là thấy. Lý do: trước Bước 8 chưa có cloud, nếu xóa thì mất hẳn.
- **Trên cloud (Firestore, từ Bước 8)**: mỗi tài khoản một ngăn riêng, gồm danh sách phim và danh sách ghi chú. Quy tắc bảo mật: **chỉ chính chủ đọc và ghi được**.
- **Gộp dữ liệu**: so từng phim và từng ghi chú theo "thời điểm sửa cuối", bên nào sửa sau thì giữ bên đó. Không bao giờ ghi đè cả danh sách.
- **Ảnh poster tự chọn**: được thu nhỏ rồi lưu kèm để đồng bộ được. Nếu sau này thấy nặng thì chuyển sang chỉ lưu trên máy.

---

## 3. Thứ tự làm (từng bước nhỏ, bước nào xong cũng kiểm tra được)

Mỗi bước có mục **"✅ Kiểm tra"**: việc bạn tự làm trên máy ảo Android hoặc điện thoại để biết bước đó đã xong. Bạn xác nhận đạt thì mới sang bước sau.

Mình giữ thứ tự bạn đề xuất, chỉ xếp thêm 3 chi tiết vào chỗ hợp lý:
- "Sửa số tập" đi cùng Tự thêm phim ở Bước 5, vì cả hai đều sửa tổng số tập.
- Hộp "Xem hết rồi!" ở Bước 4, đi cùng phần tiến độ tập.
- Lịch nhắc ở Bước 7, đi cùng thông báo.

Lý do làm phần của khách trước: bạn thấy ngay app chạy với phim thật mà chưa cần tài khoản. Phần tài khoản làm xong trước Tủ phim, để ngay từ đầu tủ phim đã lưu riêng theo người, sau này không phải làm lại.

### Bước 0: Chuẩn bị
**0.1. Cài công cụ**: Node.js, VS Code, Android Studio, tạo một điện thoại ảo (Pixel, Android mới). Cài Expo Go trên điện thoại ảo.
✅ Kiểm tra: mở được điện thoại ảo, thấy màn hình chính Android và ứng dụng Expo Go.

**0.2. Dán TMDB key**: file `.env` đã có sẵn dòng `EXPO_PUBLIC_TMDB_TOKEN=dán_key_vào_đây`. Bạn thay `dán_key_vào_đây` bằng **API Read Access Token** (chuỗi dài bắt đầu bằng `eyJ...`). File `.env` đã nằm trong `.gitignore`, nên không bị đưa lên GitHub.
✅ Kiểm tra: ở Bước 2, tìm phim ra kết quả là key đúng. Nếu key sai, app báo "Key TMDB không hợp lệ" và không hiện key ra màn hình.

### Bước 1: Khung app, thanh 3 nút của khách, file chữ tiếng Việt
**1.1.** Tạo dự án Expo tên **Movie Tracker** ngay trong thư mục dự án (giữ nguyên `docs/`, `CLAUDE.md`, `.env`), có Expo Router, chạy lên điện thoại ảo.
✅ Kiểm tra: app mở được, tên dưới biểu tượng là "Movie Tracker".

**1.2.** Tạo file chữ `constants/strings.ts` và file màu theo thiết kế (nền xanh đêm, nhấn cyan, font Be Vietnam Pro). Dựng thanh dưới 3 nút của khách: Tài khoản · Khám phá · Tìm kiếm. Mỗi nút tạm mở một trang có tiêu đề.
✅ Kiểm tra: bấm qua lại cả 3 nút được; nút đang chọn sáng màu cyan; chữ tiếng Việt có dấu hiện đẹp. Mình sửa thử một chữ trong `strings.ts` thì chữ trên màn hình đổi theo.

### Bước 2: Xem phim không cần tài khoản
**2.1. Tìm kiếm**: gõ tên → danh sách kết quả (poster, tên tiếng Việt nếu có, loại, năm). Gõ không dấu cũng ra.
✅ Kiểm tra: gõ "Hoa Thiên Cốt", "hoa thien cot", "Squid Game", "Đấu Phá Thương Khung" đều ra kết quả. Tắt mạng thì hiện thông báo dễ hiểu, app không bị tắt đột ngột.

**2.2. Chi tiết phim**: poster, tên Việt + tên gốc, tóm tắt, thể loại, năm, quốc gia, diễn viên, điểm, số tập. Thêm nút **Xem trailer** và hàng **Phim tương tự**.
✅ Kiểm tra: mở một phim lẻ và một phim bộ, thông tin khớp trang TMDB. Trailer mở YouTube. Bấm phim tương tự thì mở chi tiết phim đó. Phim thiếu tóm tắt tiếng Việt thì hiện bản tiếng Anh.

**2.3. Khám phá, 2 nguồn + nút lọc**:
- Tạo `constants/featuredMovies.ts` với khoảng 6–10 phim mẫu, bạn sửa lại sau.
- Phần "Gợi ý của Movie Tracker" là hàng ngang kéo được.
- Phần "Thịnh hành" là lưới 3 cột, giữ tạm 1 ngày.
- Nút lọc Tất cả · Phim bộ · Hoạt hình 3D · Phim lẻ áp dụng cho cả hai phần.

✅ Kiểm tra:
1. Mở app, thấy đủ 2 phần.
2. Bấm "Phim lẻ" thì cả hai phần chỉ còn phim lẻ; không còn phim nào thì hiện "Chưa có phim phù hợp."
3. Thêm một phim vào `featuredMovies.ts` thì phim hiện ở hàng Gợi ý.
4. **Tắt mạng rồi mở lại app: vẫn thấy danh sách phim chọn sẵn** (tên, năm, quốc gia).

**2.4. Hộp thoại mời đăng nhập**: khách bấm 4 nút trạng thái trong Chi tiết, hoặc bấm "Tự thêm" ở Tìm kiếm, thì hiện hộp thoại. Nút "Đăng nhập" và "Tạo tài khoản" tạm mở trang Tài khoản; "Để sau" đóng hộp thoại.
✅ Kiểm tra: **khách bấm "Lưu" (Muốn xem) thì hiện hộp thoại mời đăng nhập, không có lỗi, nút không bị ẩn.** Bấm "Để sau" thì quay lại đúng phim. Chi tiết phim của khách không có phần "Của tôi"; Khám phá và Tìm kiếm không có dấu ✓.

> 🎉 **Mốc 1: khách đã dùng được app để tra cứu phim.**

### Bước 3: Tài khoản Email/mật khẩu (chạy trên Expo Go)
**3.1.** Mình hướng dẫn từng bước tạo dự án Firebase và bật đăng nhập Email/Mật khẩu. Mình thêm các dòng mẫu cho cấu hình Firebase vào `.env`, bạn tự dán giá trị vào (không gửi vào khung chat).
✅ Kiểm tra: dự án Firebase hiện trong trang quản lý Firebase; app vẫn chạy bình thường sau khi dán.

**3.2.** Màn **Đăng nhập / Đăng ký** theo thiết kế: đăng ký (có ô **Tên hiển thị**), đăng nhập, quên mật khẩu.
- Nút Tài khoản ở thanh 3 nút và hộp thoại mời đăng nhập đều mở màn này.
- Đăng nhập xong thì quay lại đúng phim đang xem.
- Ở bước này **chưa hiện** nút Google, câu "Dữ liệu được sao lưu lên cloud" và dòng "Dùng nhiều máy?…" (chưa có cloud, hiện ra sẽ hứa sai).

✅ Kiểm tra:
1. Đăng ký tài khoản mới với tên "Phương Linh"; tài khoản hiện trong trang quản lý Firebase. Màn đăng nhập không có nút Google và không nhắc tới cloud.
2. Gõ sai mật khẩu thì có thông báo tiếng Việt dễ hiểu.
3. Bấm "Quên mật khẩu?" thì nhận được email đặt lại mật khẩu.
4. Đang xem một phim → bấm Lưu → hộp thoại → đăng nhập → quay lại đúng phim đó.

**3.3.** Đổi thanh dưới theo trạng thái:
- Đã đăng nhập thì thanh có **5 nút**: Khám phá · Tìm kiếm · "+" · Tủ phim · Hồ sơ. Tủ phim, Hồ sơ và "+" tạm là trang trống.
- Hồ sơ hiện tên hiển thị, ảnh đại diện chữ cái đầu và email; có bánh răng mở Cài đặt; trong Cài đặt có mục Tài khoản và nút **Đăng xuất**.
- Chỗ trạng thái ở Hồ sơ và Cài đặt ghi **"Chỉ lưu trên máy này"** (từ Bước 3 đến Bước 7).
- Đăng xuất thì quay về thanh 3 nút. Mở lại app vẫn nhớ đã đăng nhập.

✅ Kiểm tra: đăng nhập → thanh đổi sang 5 nút. Hồ sơ hiện "Phương Linh" và ảnh đại diện "PL"; Cài đặt cũng hiện "PL", giống Hồ sơ; cả hai ghi "Chỉ lưu trên máy này". Tắt hẳn app rồi mở lại → vẫn 5 nút, vẫn đăng nhập. Hồ sơ → bánh răng → Đăng xuất → về 3 nút.

### Bước 4: Tủ phim (lưu trên máy, riêng theo tài khoản)
**4.1.** Nút 4 trạng thái trong Chi tiết hoạt động thật; tab Tủ phim có 5 nút lọc kéo ngang được, kèm số đếm; dấu ✓ ở Khám phá và Tìm kiếm. Cạnh tiêu đề Tủ phim ghi **"Chỉ lưu trên máy này"** (chưa có cloud).
✅ Kiểm tra: tài khoản mới mở Tủ phim thấy "Chưa có phim nào ở mục này.". Lưu 3 phim với 3 trạng thái khác nhau → tắt hẳn app rồi mở lại → phim vẫn đúng chỗ. Thẻ Muốn xem hiện câu ghi chú; thẻ Bỏ dở hiện "Dừng ở tập …". Kéo ngang hàng nút lọc thì thấy nút "Ghi chú".

**4.2.** Đổi trạng thái, xóa phim khỏi tủ (chỉ đánh dấu đã xóa).
✅ Kiểm tra: chuyển một phim từ Muốn xem sang Đang xem, phim nhảy sang đúng mục. Xóa phim thì phim biến mất khỏi tủ và dấu ✓ ở Tìm kiếm cũng mất.

**4.3.** Tiến độ tập: thanh "32/50" và nút "+1 tập" trên thẻ; trong Chi tiết có −1/+1 và ô gõ số tập. Tới tập cuối thì hiện hộp "Xem hết rồi!".
✅ Kiểm tra: bấm +1 ba lần thấy 35/50; tắt mở app vẫn là 35. Bấm tới tập cuối thì hộp "Xem hết rồi!" hiện ra; chọn "Chuyển sang Đã xem" thì phim sang mục Đã xem.

**4.4.** Phần "Của tôi": **Xem ở đâu** (tên + link, nút Mở) và **Ghi chú**.
✅ Kiểm tra: nhập link một trang web, bấm Mở thì trình duyệt mở đúng trang; ghi chú hiện trên thẻ phim Muốn xem.

**4.5.** Dữ liệu riêng theo tài khoản.
✅ Kiểm tra:
1. **Đăng xuất thì không còn thấy tủ phim của người vừa đăng xuất** (thanh về 3 nút, Khám phá không còn dấu ✓).
2. **Đăng nhập tài khoản khác thì thấy tủ phim riêng** của tài khoản đó (lúc đầu trống).
3. Đăng nhập lại tài khoản cũ thì tủ phim cũ hiện lại đầy đủ.
4. **Tắt mạng: người đã đăng nhập vẫn dùng tủ phim bình thường** (+1 tập, đổi trạng thái, mở chi tiết phim đã lưu).

### Bước 5: Nút "+": Tự thêm phim, Ghi chú nhanh, Tìm và gắn phim
**5.1.** Nút "+" mở menu Ghi chú nhanh / Tự thêm phim.
✅ Kiểm tra: bấm "+" thì menu hiện, bấm lại thì đóng. Bấm ra vùng tối phía sau hoặc bấm nút Back của Android thì menu cũng đóng.

**5.2.** Màn **Tự thêm phim** (ảnh từ máy, tên, loại, tổng số tập, ghi chú) và nút **Sửa số tập** cho phim TMDB.
✅ Kiểm tra: thêm một phim không có trên TMDB, có ảnh tự chọn, phim vào mục Muốn xem. Sửa một phim TMDB từ 50 thành 58 tập, thanh tiến độ hiện "/58".

**5.3.** **Ghi chú nhanh**: tạo, mở lại, sửa, xóa; ghi chú hiện ở mục "Ghi chú" trong Tủ phim.
✅ Kiểm tra: tạo ghi chú có dán link TikTok, tắt mở app vẫn còn; bấm link thì mở đúng trang.

**5.4.** **Tìm và gắn phim**: biến ghi chú thành phim trong tủ.
✅ Kiểm tra: ghi chú biến mất khỏi mục Ghi chú; phim xuất hiện ở Muốn xem; nội dung ghi chú nằm trong ô "Ghi chú" của phim.

> 🎉 **Mốc 2: phiên bản lõi dùng được hằng ngày.**

### Bước 6: Chấm điểm, Nhật ký, Hồ sơ
**6.1.** Popup chấm điểm tự hiện khi chuyển sang Đã xem hoặc Bỏ dở: chọn sao (có nửa sao), viết cảm nhận, có thể bỏ qua. Phần "Đánh giá của tôi" trong Chi tiết sửa lại được.
✅ Kiểm tra: chấm 4,5 sao, mở lại chi tiết phim thấy đúng 4,5 sao và đúng cảm nhận.

**6.2.** Màn **Hồ sơ** theo thiết kế:
- Bánh răng + tên, ảnh đại diện, email, trạng thái đồng bộ.
- 2 ô thống kê năm nay.
- **Phim tâm đắc** (tối đa 4 phim, 4,5–5 sao).
- **Nhật ký · Mới nhất**.

✅ Kiểm tra: phim vừa chấm nằm trên cùng Nhật ký. Số phim và số tập trong năm khớp với tủ phim. Chấm 5 sao một phim Đã xem thì phim đó vào Phim tâm đắc; hạ xuống 4 sao thì phim rời khỏi Phim tâm đắc.

### Bước 7: Tập mới và thông báo (chỉ khi đã đăng nhập)
**7.1.** Kiểm tra tập mới **khi mở app**:
- Chỉ hỏi TMDB về các phim bộ Đang xem có trên TMDB.
- Số tập đã ra tăng lên thì gắn nhãn "Tập mới" và hiện thông báo.
- Khách không bao giờ được kiểm tra.

✅ Kiểm tra: dùng một nút ẩn "giả lập" để hạ số tập đã biết của một phim, mở lại app thì thấy nhãn và thông báo. Đăng xuất rồi mở app thì không có thông báo nào.

**7.2.** **Cài đặt** đủ theo thiết kế: công tắc thông báo và công tắc chạy ngầm, mục Tài khoản, mục Giới thiệu + ghi nguồn TMDB.
- Tác vụ chạy ngầm gọn và có giới hạn: chỉ phim bộ Đang xem, tối đa một số phim mỗi lần, Android tự quyết giờ chạy (thường vài tiếng một lần).

✅ Kiểm tra: dùng lệnh thử của Expo để kích hoạt ngay tác vụ ngầm khi app đang đóng → thông báo hiện ra. Tắt công tắc thì không còn thông báo.

**7.3.** **Lịch nhắc tự đặt** cho từng phim (thứ + giờ). Dùng thông báo hẹn giờ có sẵn trên máy, không cần mạng.
✅ Kiểm tra: đặt nhắc 2 phút sau, thông báo hiện đúng giờ; bấm vào thông báo thì mở đúng phim. Đăng xuất thì các lịch nhắc của tài khoản đó tắt theo.

> Nếu phần chạy ngầm không chạy được trên Expo Go, mình chuyển phần kiểm tra 7.2 sang development build ở Bước 8.1, rồi quay lại thử.

> 🎉 **Mốc 3: đủ tính năng khi dùng trên một máy.**

### Bước 8: Development build, đăng nhập Google, đồng bộ Firestore
> **Development build** là một bản app riêng của Movie Tracker cài lên điện thoại ảo, thay cho Expo Go. Ví dụ đời thường: Expo Go như "máy chiếu dùng chung", còn development build là "máy chiếu riêng" lắp thêm được linh kiện, ở đây là đăng nhập Google. Mình sẽ hướng dẫn từng lệnh.

**8.1.** Tạo development build, chạy lại toàn bộ app trên bản này.
✅ Kiểm tra: mọi thứ của Mốc 3 vẫn chạy như cũ.

**8.2.** **Đăng nhập bằng Google**: hiện nút trên màn Đăng nhập theo thiết kế. Tên hiển thị lấy từ tài khoản Google.
✅ Kiểm tra: đăng nhập bằng tài khoản Google trên điện thoại ảo thành công; tên Google, chữ cái đầu và email hiện đúng ở Hồ sơ và Cài đặt.

**8.3.** **Đồng bộ Firestore**:
- Mỗi lần sửa thì ghi vào máy trước, có mạng thì tự đẩy lên cloud. Mở app thì kéo về.
- Gộp theo "thời điểm sửa cuối" của từng phim và từng ghi chú. Phim đã xóa chỉ được đánh dấu.
- Đặt quy tắc bảo mật "chỉ chính chủ".
- Đổi chữ trạng thái: Tủ phim, Hồ sơ, Cài đặt chuyển từ "Chỉ lưu trên máy này" sang **"Đã đồng bộ lúc…"**. Màn Đăng nhập/Đăng ký hiện câu "Dữ liệu được sao lưu lên cloud" và dòng "Dùng nhiều máy? Dữ liệu tự gộp…".

✅ Kiểm tra (quan trọng nhất):
1. **Đăng nhập, lưu 5 phim → xóa app, cài lại → đăng nhập lại thì thấy đủ 5 phim, đúng tiến độ.**
2. Sửa tập trên máy thành 85 trong khi cloud là 80 → sau đồng bộ, cả hai đều là 85.
3. Xóa một phim trên máy A → máy B (hoặc cài lại app) cũng không còn phim đó, các phim khác vẫn đủ.
4. Tắt mạng vẫn dùng tủ phim bình thường; bật mạng lại thì tự đồng bộ, "Đã đồng bộ lúc…" cập nhật giờ mới.
5. Tài khoản A không đọc được dữ liệu của tài khoản B (kiểm tra bằng công cụ thử quy tắc trong trang Firebase).
6. Không còn chỗ nào ghi "Chỉ lưu trên máy này"; màn Đăng nhập có nút Google và hai câu về cloud.

> 🎉 **Mốc 4: phiên bản hoàn chỉnh.**

### Bước 9: Hoàn thiện
Gồm biểu tượng app, màn hình chờ, trạng thái "đang tải" và "chưa có phim nào" cho từng màn. Rà lại để chắc mọi chữ đều nằm trong `strings.ts` và câu ghi nguồn TMDB có đủ.
✅ Kiểm tra: tự dùng app 1 tuần với phim thật, ghi lại chỗ khó chịu để sửa. Thử cả hai chế độ: khách và đã đăng nhập.

---

## 4. Những điều cần biết trước
- **Khách cần có mạng** để xem Thịnh hành, Tìm kiếm và Chi tiết phim. Khi mất mạng, khách chỉ thấy danh sách phim chọn sẵn (tên và năm), cộng những gì còn trong bộ nhớ tạm 1 ngày.
- **Trước Bước 8, tủ phim chỉ nằm trên máy.** Xóa app trong giai đoạn này là mất dữ liệu; app ghi rõ "Chỉ lưu trên máy này" để bạn không hiểu lầm. Từ Bước 8 trở đi dữ liệu mới có bản sao trên cloud.
- **Dữ liệu TMDB không hoàn hảo**: phim Trung và hoạt hình 3D đôi khi thiếu tên tiếng Việt hoặc cập nhật số tập chậm. Vì vậy app có nút "Sửa số tập" và lịch nhắc tự đặt.
- **Nút lọc "Hoạt hình 3D"** với phim Thịnh hành dựa vào thể loại "Hoạt hình" trên TMDB, nên đôi khi lẫn phim hoạt hình 2D. Với danh sách chọn sẵn thì bạn tự ghi nhóm, nên luôn đúng.
- **Thông báo chạy ngầm không đúng giờ tuyệt đối**: Android tự quyết thời điểm để tiết kiệm pin. Có máy còn chặn hẳn tác vụ ngầm.
- **TMDB key nằm trong app**: chấp nhận được với key miễn phí chỉ dùng để đọc dữ liệu phim. Key vẫn chỉ đọc từ `.env` và không bao giờ in ra màn hình.
- **Firebase gói miễn phí** đủ cho dùng cá nhân. Không dùng Firebase Storage (dịch vụ lưu ảnh, giờ phải trả phí) để giữ chi phí bằng 0.
