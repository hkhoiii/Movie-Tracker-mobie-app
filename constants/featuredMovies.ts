// Danh sách "Gợi ý của Movie Tracker" ở màn Khám phá.
// Đây là danh sách cố định nằm sẵn trong app, bạn tự sửa được:
//   - thêm một phim: chép một dòng { ... } rồi sửa thông tin;
//   - bỏ một phim: xóa dòng đó;
//   - đổi thứ tự: đổi chỗ các dòng.
// Không có mạng thì app vẫn hiện tên, năm và quốc gia từ file này.
// Có mạng thì app lấy thêm poster và thông tin từ TMDB nhờ "mã TMDB".
//
// Ý nghĩa từng ô:
//   id      : mã riêng trong app (chữ thường, không dấu, không trùng nhau)
//   tmdbId  : mã phim trên TMDB. Tạm để null ở bản thử giao diện;
//             Bước 2.3 sẽ tra đúng mã trên TMDB rồi điền vào.
//   loai    : 'phim_bo' hoặc 'phim_le' (TMDB tách hai loại này riêng)
//   nhom    : nhóm cho nút lọc: 'phim_bo' | 'hoat_hinh_3d' | 'phim_le'
//   ten     : tên phim tiếng Việt
//   nam     : năm phát hành
//   quocGia : quốc gia

import type { Group, Kind } from '@/lib/types';

export interface FeaturedMovie {
  id: string;
  tmdbId: number | null;
  loai: Kind;
  nhom: Group;
  ten: string;
  nam: number;
  quocGia: string;
}

export const featuredMovies: FeaturedMovie[] = [
  { id: 'hoa-thien-cot', tmdbId: null, loai: 'phim_bo', nhom: 'phim_bo', ten: 'Hoa Thiên Cốt', nam: 2015, quocGia: 'Trung Quốc' },
  { id: 'dau-pha-thuong-khung', tmdbId: null, loai: 'phim_bo', nhom: 'hoat_hinh_3d', ten: 'Đấu Phá Thương Khung', nam: 2017, quocGia: 'Trung Quốc' },
  { id: 'pham-nhan-tu-tien', tmdbId: null, loai: 'phim_bo', nhom: 'hoat_hinh_3d', ten: 'Phàm Nhân Tu Tiên', nam: 2020, quocGia: 'Trung Quốc' },
  { id: 'truong-nguyet-tan-minh', tmdbId: null, loai: 'phim_bo', nhom: 'phim_bo', ten: 'Trường Nguyệt Tẫn Minh', nam: 2023, quocGia: 'Trung Quốc' },
  { id: 'loi-hoi-dap-1988', tmdbId: null, loai: 'phim_bo', nhom: 'phim_bo', ten: 'Lời Hồi Đáp 1988', nam: 2015, quocGia: 'Hàn Quốc' },
  { id: 'tran-tinh-lenh', tmdbId: null, loai: 'phim_bo', nhom: 'phim_bo', ten: 'Trần Tình Lệnh', nam: 2019, quocGia: 'Trung Quốc' },
];
