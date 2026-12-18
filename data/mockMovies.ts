// DỮ LIỆU MẪU cho tài khoản thử "Phương Linh" (trước khi có tài khoản thật ở Bước 3–4).
// Đây là "bản chụp" thông tin các phim trong tủ phim mẫu, dùng mã TMDB thật,
// nên khi có mạng app sẽ lấy thông tin mới nhất từ TMDB đè lên.

import { movieId } from '@/lib/tmdb';
import type { Movie } from '@/lib/types';

// Mã TMDB của các phim mẫu (đã tra trên TMDB)
export const TMDB = {
  dauPha: 79481,
  hoaThienCot: 63011,
  truongNguyet: 137206,
  thonPhe: 101172,
  kySinhTrung: 496243,
  tranTinhLenh: 90761,
  haCanh: 94796,
  phamNhan: 106449,
  loiHoiDap: 64010,
  mongHoaLuc: 202876,
  troChoiConMuc: 93405,
  lienHoaLau: 230835,
};

// Mã phim trong app ("tv-…" phim bộ, "movie-…" phim lẻ)
export const ID = {
  dauPha: movieId('tv', TMDB.dauPha),
  hoaThienCot: movieId('tv', TMDB.hoaThienCot),
  truongNguyet: movieId('tv', TMDB.truongNguyet),
  thonPhe: movieId('tv', TMDB.thonPhe),
  kySinhTrung: movieId('movie', TMDB.kySinhTrung),
  tranTinhLenh: movieId('tv', TMDB.tranTinhLenh),
  haCanh: movieId('tv', TMDB.haCanh),
  phamNhan: movieId('tv', TMDB.phamNhan),
  loiHoiDap: movieId('tv', TMDB.loiHoiDap),
  mongHoaLuc: movieId('tv', TMDB.mongHoaLuc),
  troChoiConMuc: movieId('tv', TMDB.troChoiConMuc),
  lienHoaLau: movieId('tv', TMDB.lienHoaLau),
};

export const mockCatalog: Movie[] = [
  {
    id: ID.dauPha, tmdbId: TMDB.dauPha, title: 'Đấu Phá Thương Khung', orig: '斗破苍穹', en: 'Battle Through the Heavens',
    year: 2017, country: 'Trung Quốc', genres: 'Hoạt hình 3D · Huyền huyễn', kind: 'phim_bo', group: 'hoat_hinh_3d', score: 8.6, total: 120,
    overview: 'Tiêu Viêm, thiên tài sa sút của gia tộc Tiêu, tu luyện đấu khí để lấy lại vị thế và bảo vệ người thân.',
    cast: '', color: '#2B3F73', ini: 'ĐP',
  },
  {
    id: ID.hoaThienCot, tmdbId: TMDB.hoaThienCot, title: 'Hoa Thiên Cốt', orig: '花千骨', en: 'The Journey of Flower',
    year: 2015, country: 'Trung Quốc', genres: 'Tiên hiệp · Tình cảm', kind: 'phim_bo', group: 'phim_bo', score: 7.9, total: 50,
    overview: 'Cô gái mang mệnh số đặc biệt bái Bạch Tử Họa làm sư phụ, cùng nhau đối mặt kiếp nạn của tiên giới.',
    cast: 'Triệu Lệ Dĩnh, Hoắc Kiến Hoa', color: '#6B2E4A', ini: 'HTC',
  },
  {
    id: ID.truongNguyet, tmdbId: TMDB.truongNguyet, title: 'Trường Nguyệt Tẫn Minh', orig: '长月烬明', en: 'Till the End of the Moon',
    year: 2023, country: 'Trung Quốc', genres: 'Tiên hiệp · Kỳ ảo', kind: 'phim_bo', group: 'phim_bo', score: 8.2, total: 40,
    overview: 'Lê Tô Tô quay về quá khứ với nhiệm vụ ngăn Ma Thần ra đời, nhưng mọi chuyện không như cô nghĩ.',
    cast: 'La Vân Hi, Bạch Lộc', color: '#3A2F6B', ini: 'TN',
  },
  {
    id: ID.thonPhe, tmdbId: TMDB.thonPhe, title: 'Thôn Phệ Tinh Không', orig: '吞噬星空', en: 'Swallowed Star',
    year: 2020, country: 'Trung Quốc', genres: 'Hoạt hình 3D · Khoa học viễn tưởng', kind: 'phim_bo', group: 'hoat_hinh_3d', score: 8.5, total: 150,
    overview: 'La Phong rèn luyện để trở thành chiến binh bảo vệ Trái Đất trước làn sóng quái thú.',
    cast: '', color: '#1F5260', ini: 'TP',
  },
  {
    id: ID.kySinhTrung, tmdbId: TMDB.kySinhTrung, title: 'Ký Sinh Trùng', orig: '기생충', en: 'Parasite',
    year: 2019, country: 'Hàn Quốc', genres: 'Chính kịch · Giật gân', kind: 'phim_le', group: 'phim_le', score: 8.5, total: 1,
    overview: 'Một gia đình nghèo lần lượt len lỏi vào cuộc sống của một gia đình giàu có, kéo theo những hệ lụy bất ngờ.',
    cast: 'Song Kang-ho, Lee Sun-kyun, Cho Yeo-jeong', color: '#4A4A2A', ini: 'KST',
  },
  {
    id: ID.tranTinhLenh, tmdbId: TMDB.tranTinhLenh, title: 'Trần Tình Lệnh', orig: '陈情令', en: 'The Untamed',
    year: 2019, country: 'Trung Quốc', genres: 'Cổ trang · Huyền huyễn', kind: 'phim_bo', group: 'phim_bo', score: 8.7, total: 50,
    overview: 'Ngụy Vô Tiện và Lam Vong Cơ cùng nhau lần theo những bí ẩn đằng sau chuỗi biến cố giang hồ.',
    cast: 'Tiêu Chiến, Vương Nhất Bác', color: '#2E4A3A', ini: 'TTL',
  },
  {
    id: ID.haCanh, tmdbId: TMDB.haCanh, title: 'Hạ Cánh Nơi Anh', orig: '사랑의 불시착', en: 'Crash Landing on You',
    year: 2019, country: 'Hàn Quốc', genres: 'Tình cảm · Hài', kind: 'phim_bo', group: 'phim_bo', score: 8.6, total: 16,
    overview: 'Nữ doanh nhân Hàn Quốc gặp tai nạn dù lượn, đáp xuống Bắc Triều Tiên và gặp một sĩ quan quân đội.',
    cast: 'Hyun Bin, Son Ye-jin', color: '#5A3A2A', ini: 'HC',
  },
  {
    id: ID.phamNhan, tmdbId: TMDB.phamNhan, title: 'Phàm Nhân Tu Tiên', orig: '凡人修仙传', en: 'A Record of a Mortal’s Journey to Immortality',
    year: 2020, country: 'Trung Quốc', genres: 'Hoạt hình 3D · Tu tiên', kind: 'phim_bo', group: 'hoat_hinh_3d', score: 8.7, total: 120,
    overview: 'Hàn Lập, cậu bé nhà nghèo bình thường, từng bước bước vào con đường tu tiên đầy hiểm nguy.',
    cast: '', color: '#3B4A2A', ini: 'PN',
  },
  {
    id: ID.loiHoiDap, tmdbId: TMDB.loiHoiDap, title: 'Lời Hồi Đáp 1988', orig: '응답하라 1988', en: 'Reply 1988',
    year: 2015, country: 'Hàn Quốc', genres: 'Gia đình · Hài · Tình cảm', kind: 'phim_bo', group: 'phim_bo', score: 8.9, total: 20,
    overview: 'Năm người bạn cùng lớn lên trong một con hẻm ở Seoul cuối những năm 1980.',
    cast: 'Lee Hye-ri, Park Bo-gum, Ryu Jun-yeol', color: '#4A2F5A', ini: 'LHĐ',
  },
  {
    id: ID.mongHoaLuc, tmdbId: TMDB.mongHoaLuc, title: 'Mộng Hoa Lục', orig: '梦华录', en: 'A Dream of Splendor',
    year: 2022, country: 'Trung Quốc', genres: 'Cổ trang · Tình cảm', kind: 'phim_bo', group: 'phim_bo', score: 8.0, total: 40,
    overview: 'Triệu Phán Nhi lên kinh thành lập nghiệp, cùng hai người bạn mở trà quán.',
    cast: 'Lưu Diệc Phi, Trần Hiểu', color: '#5C2F2F', ini: 'MHL',
  },
  {
    id: ID.troChoiConMuc, tmdbId: TMDB.troChoiConMuc, title: 'Trò Chơi Con Mực', orig: '오징어 게임', en: 'Squid Game',
    year: 2021, country: 'Hàn Quốc', genres: 'Giật gân · Hành động', kind: 'phim_bo', group: 'phim_bo', score: 7.8, total: 22,
    overview: 'Những người nợ nần tham gia chuỗi trò chơi trẻ con với giải thưởng khổng lồ và cái giá sinh tử.',
    cast: 'Lee Jung-jae, Park Hae-soo', color: '#6B2F3F', ini: 'SG',
  },
  {
    id: ID.lienHoaLau, tmdbId: TMDB.lienHoaLau, title: 'Liên Hoa Lâu', orig: '莲花楼', en: 'Mysterious Lotus Casebook',
    year: 2023, country: 'Trung Quốc', genres: 'Kiếm hiệp · Trinh thám', kind: 'phim_bo', group: 'phim_bo', score: 8.3, total: 40,
    overview: 'Lý Liên Hoa, một cao thủ giang hồ đã ẩn danh, cùng bạn đồng hành phá giải những vụ án kỳ bí.',
    cast: 'Thành Nghị, Tằng Thuấn Hy', color: '#2A4F5C', ini: 'LHL',
  },
];
