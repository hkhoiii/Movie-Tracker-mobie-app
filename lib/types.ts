// Các "khuôn" dữ liệu của app, khớp với mục 2 "Dữ liệu cần lưu" trong docs/plan.md.

export type Kind = 'phim_le' | 'phim_bo';
export type Group = 'phim_bo' | 'hoat_hinh_3d' | 'phim_le'; // nhóm cho nút lọc ở Khám phá
export type Status = 'muon_xem' | 'dang_xem' | 'da_xem' | 'bo_do';
export type ShelfFilter = Status | 'ghi_chu';

// Thông tin một bộ phim. Bản thật sẽ lấy từ TMDB; ở bản thử giao diện là dữ liệu mẫu.
export interface Movie {
  id: string; // phim TMDB: "tv-12345" (phim bộ) hoặc "movie-12345" (phim lẻ); phim tự thêm: "tu-them-…"
  tmdbId: number | null;
  title: string; // tên tiếng Việt
  orig: string; // tên gốc
  en: string; // tên tiếng Anh
  year: number;
  country: string;
  genres: string;
  kind: Kind;
  group: Group;
  score: number | null; // điểm TMDB (thang 10)
  total: number; // tổng số tập theo TMDB (phim lẻ = 1)
  overview: string;
  cast: string;
  color: string; // màu khối poster tạm
  ini: string; // chữ viết tắt trên poster tạm
  posterUri?: string; // ảnh poster tự chọn (phim tự thêm)
  manual?: boolean; // phim tự thêm
}

// Một phim trong tủ phim của một tài khoản.
export interface ShelfItem {
  movieId: string;
  status: Status;
  ep: number; // tập đang xem
  fixTotal: number | null; // tổng số tập người dùng sửa lại
  place: string; // tên nơi xem
  link: string; // link nơi xem
  note: string; // ghi chú: ai giới thiệu, vì sao muốn xem
  rating: number; // 0 = chưa chấm, 0.5 → 5
  review: string;
  addedAt: string; // ngày thêm (YYYY-MM-DD)
  finishedAt: string | null; // ngày xem xong / bỏ dở
  reminderDays: string[]; // ví dụ ['T4', 'T5']
  reminderTime: string; // ví dụ '20:00'
  knownEpisodes: number; // số tập đã ra lần kiểm tra trước
  isNew: boolean; // có tập mới
  updatedAt: number; // thời điểm sửa cuối (dùng khi đồng bộ)
  deleted: boolean; // xóa phim chỉ đánh dấu, không xóa hẳn
}

export interface QuickNote {
  id: string;
  text: string;
  link: string;
  createdAt: string; // YYYY-MM-DD
  updatedAt: number;
  linkedMovieId: string | null;
  deleted: boolean;
}

export interface Settings {
  notifOn: boolean;
  bgOn: boolean;
}

// Dữ liệu riêng của một tài khoản. Đăng xuất thì ẩn đi, không xóa.
export interface Account {
  id: string;
  name: string;
  email: string;
  shelf: Record<string, ShelfItem>;
  // Bản chụp thông tin phim đã lưu vào tủ (tên, năm, poster…), để mất mạng vẫn hiện được
  snapshots: Record<string, Movie>;
  customMovies: Movie[];
  notes: QuickNote[];
  settings: Settings;
}
