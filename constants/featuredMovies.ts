// Danh sách "Gợi ý của Movie Tracker" ở màn Khám phá.
// Đây là danh sách cố định nằm sẵn trong app, bạn tự sửa được:
//   - thêm một phim: chép một dòng { ... } rồi sửa thông tin;
//   - bỏ một phim: xóa dòng đó;
//   - đổi thứ tự: đổi chỗ các dòng.
// Không có mạng thì app vẫn hiện tên, năm và quốc gia từ file này.
// Có mạng thì app lấy thêm poster và thông tin từ TMDB nhờ "mã TMDB".
//
// Ý nghĩa từng ô:
//   tmdbId  : mã phim trên TMDB: dãy số ngay sau /tv/ hoặc /movie/ trong địa chỉ trang phim,
//             ví dụ themoviedb.org/tv/12345-ten-phim → 12345. Không trùng nhau.
//   loai    : 'phim_bo' (địa chỉ có /tv/) hoặc 'phim_le' (địa chỉ có /movie/)
//   nhom    : nhóm cho nút lọc: 'phim_bo' | 'hoat_hinh_3d' | 'phim_le'
//   ten     : tên phim tiếng Việt
//   nam     : năm phát hành
//   quocGia : quốc gia

import type { Group, Kind } from '@/lib/types';

export interface FeaturedMovie {
  tmdbId: number;
  loai: Kind;
  nhom: Group;
  ten: string;
  nam: number;
  quocGia: string;
}

export const featuredMovies: FeaturedMovie[] = [
  { tmdbId: 63011, loai: 'phim_bo', nhom: 'phim_bo', ten: 'Hoa Thiên Cốt', nam: 2015, quocGia: 'Trung Quốc' },
  { tmdbId: 79481, loai: 'phim_bo', nhom: 'hoat_hinh_3d', ten: 'Đấu Phá Thương Khung', nam: 2017, quocGia: 'Trung Quốc' },
  { tmdbId: 106449, loai: 'phim_bo', nhom: 'hoat_hinh_3d', ten: 'Phàm Nhân Tu Tiên', nam: 2020, quocGia: 'Trung Quốc' },
  { tmdbId: 137206, loai: 'phim_bo', nhom: 'phim_bo', ten: 'Trường Nguyệt Tẫn Minh', nam: 2023, quocGia: 'Trung Quốc' },
  { tmdbId: 64010, loai: 'phim_bo', nhom: 'phim_bo', ten: 'Lời Hồi Đáp 1988', nam: 2015, quocGia: 'Hàn Quốc' },
  { tmdbId: 90761, loai: 'phim_bo', nhom: 'phim_bo', ten: 'Trần Tình Lệnh', nam: 2019, quocGia: 'Trung Quốc' },
];
