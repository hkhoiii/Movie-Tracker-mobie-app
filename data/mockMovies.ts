// DỮ LIỆU MẪU, chỉ dùng cho bản thử giao diện.
// Đóng vai "kho phim TMDB" khi app chưa nối mạng. Bước 2 sẽ thay bằng dữ liệu thật từ TMDB.
// Tên phim là phim thật; điểm, số tập, tóm tắt chỉ là dữ liệu mẫu.

import type { Movie } from '@/lib/types';

export const mockCatalog: Movie[] = [
  {
    id: 'dau-pha-thuong-khung', tmdbId: null, title: 'Đấu Phá Thương Khung', orig: '斗破苍穹', en: 'Battle Through the Heavens',
    year: 2017, country: 'Trung Quốc', genres: 'Hoạt hình 3D · Huyền huyễn', kind: 'phim_bo', group: 'hoat_hinh_3d', score: 8.6, total: 120,
    overview: 'Tiêu Viêm, thiên tài sa sút của gia tộc Tiêu, tu luyện đấu khí để lấy lại vị thế và bảo vệ người thân.',
    cast: '', color: '#2B3F73', ini: 'ĐP',
  },
  {
    id: 'hoa-thien-cot', tmdbId: null, title: 'Hoa Thiên Cốt', orig: '花千骨', en: 'The Journey of Flower',
    year: 2015, country: 'Trung Quốc', genres: 'Tiên hiệp · Tình cảm', kind: 'phim_bo', group: 'phim_bo', score: 7.9, total: 50,
    overview: 'Cô gái mang mệnh số đặc biệt bái Bạch Tử Họa làm sư phụ, cùng nhau đối mặt kiếp nạn của tiên giới.',
    cast: 'Triệu Lệ Dĩnh, Hoắc Kiến Hoa', color: '#6B2E4A', ini: 'HTC',
  },
  {
    id: 'truong-nguyet-tan-minh', tmdbId: null, title: 'Trường Nguyệt Tẫn Minh', orig: '长月烬明', en: 'Till the End of the Moon',
    year: 2023, country: 'Trung Quốc', genres: 'Tiên hiệp · Kỳ ảo', kind: 'phim_bo', group: 'phim_bo', score: 8.2, total: 40,
    overview: 'Lê Tô Tô quay về quá khứ với nhiệm vụ ngăn Ma Thần ra đời, nhưng mọi chuyện không như cô nghĩ.',
    cast: 'La Vân Hi, Bạch Lộc', color: '#3A2F6B', ini: 'TN',
  },
  {
    id: 'thon-phe-tinh-khong', tmdbId: null, title: 'Thôn Phệ Tinh Không', orig: '吞噬星空', en: 'Swallowed Star',
    year: 2020, country: 'Trung Quốc', genres: 'Hoạt hình 3D · Khoa học viễn tưởng', kind: 'phim_bo', group: 'hoat_hinh_3d', score: 8.5, total: 150,
    overview: 'La Phong rèn luyện để trở thành chiến binh bảo vệ Trái Đất trước làn sóng quái thú.',
    cast: '', color: '#1F5260', ini: 'TP',
  },
  {
    id: 'ky-sinh-trung', tmdbId: null, title: 'Ký Sinh Trùng', orig: '기생충', en: 'Parasite',
    year: 2019, country: 'Hàn Quốc', genres: 'Chính kịch · Giật gân', kind: 'phim_le', group: 'phim_le', score: 8.5, total: 1,
    overview: 'Một gia đình nghèo lần lượt len lỏi vào cuộc sống của một gia đình giàu có, kéo theo những hệ lụy bất ngờ.',
    cast: 'Song Kang-ho, Lee Sun-kyun, Cho Yeo-jeong', color: '#4A4A2A', ini: 'KST',
  },
  {
    id: 'tran-tinh-lenh', tmdbId: null, title: 'Trần Tình Lệnh', orig: '陈情令', en: 'The Untamed',
    year: 2019, country: 'Trung Quốc', genres: 'Cổ trang · Huyền huyễn', kind: 'phim_bo', group: 'phim_bo', score: 8.7, total: 50,
    overview: 'Ngụy Vô Tiện và Lam Vong Cơ cùng nhau lần theo những bí ẩn đằng sau chuỗi biến cố giang hồ.',
    cast: 'Tiêu Chiến, Vương Nhất Bác', color: '#2E4A3A', ini: 'TTL',
  },
  {
    id: 'ha-canh-noi-anh', tmdbId: null, title: 'Hạ Cánh Nơi Anh', orig: '사랑의 불시착', en: 'Crash Landing on You',
    year: 2019, country: 'Hàn Quốc', genres: 'Tình cảm · Hài', kind: 'phim_bo', group: 'phim_bo', score: 8.6, total: 16,
    overview: 'Nữ doanh nhân Hàn Quốc gặp tai nạn dù lượn, đáp xuống Bắc Triều Tiên và gặp một sĩ quan quân đội.',
    cast: 'Hyun Bin, Son Ye-jin', color: '#5A3A2A', ini: 'HC',
  },
  {
    id: 'pham-nhan-tu-tien', tmdbId: null, title: 'Phàm Nhân Tu Tiên', orig: '凡人修仙传', en: 'A Record of a Mortal’s Journey to Immortality',
    year: 2020, country: 'Trung Quốc', genres: 'Hoạt hình 3D · Tu tiên', kind: 'phim_bo', group: 'hoat_hinh_3d', score: 8.7, total: 120,
    overview: 'Hàn Lập, cậu bé nhà nghèo bình thường, từng bước bước vào con đường tu tiên đầy hiểm nguy.',
    cast: '', color: '#3B4A2A', ini: 'PN',
  },
  {
    id: 'loi-hoi-dap-1988', tmdbId: null, title: 'Lời Hồi Đáp 1988', orig: '응답하라 1988', en: 'Reply 1988',
    year: 2015, country: 'Hàn Quốc', genres: 'Gia đình · Hài · Tình cảm', kind: 'phim_bo', group: 'phim_bo', score: 8.9, total: 20,
    overview: 'Năm người bạn cùng lớn lên trong một con hẻm ở Seoul cuối những năm 1980.',
    cast: 'Lee Hye-ri, Park Bo-gum, Ryu Jun-yeol', color: '#4A2F5A', ini: 'LHĐ',
  },
  {
    id: 'mong-hoa-luc', tmdbId: null, title: 'Mộng Hoa Lục', orig: '梦华录', en: 'A Dream of Splendor',
    year: 2022, country: 'Trung Quốc', genres: 'Cổ trang · Tình cảm', kind: 'phim_bo', group: 'phim_bo', score: 8.0, total: 40,
    overview: 'Triệu Phán Nhi lên kinh thành lập nghiệp, cùng hai người bạn mở trà quán.',
    cast: 'Lưu Diệc Phi, Trần Hiểu', color: '#5C2F2F', ini: 'MHL',
  },
  {
    id: 'tro-choi-con-muc', tmdbId: null, title: 'Trò Chơi Con Mực', orig: '오징어 게임', en: 'Squid Game',
    year: 2021, country: 'Hàn Quốc', genres: 'Giật gân · Hành động', kind: 'phim_bo', group: 'phim_bo', score: 7.8, total: 22,
    overview: 'Những người nợ nần tham gia chuỗi trò chơi trẻ con với giải thưởng khổng lồ và cái giá sinh tử.',
    cast: 'Lee Jung-jae, Park Hae-soo', color: '#6B2F3F', ini: 'SG',
  },
  {
    id: 'lien-hoa-lau', tmdbId: null, title: 'Liên Hoa Lâu', orig: '莲花楼', en: 'Mysterious Lotus Casebook',
    year: 2023, country: 'Trung Quốc', genres: 'Kiếm hiệp · Trinh thám', kind: 'phim_bo', group: 'phim_bo', score: 8.3, total: 40,
    overview: 'Lý Liên Hoa, một cao thủ giang hồ đã ẩn danh, cùng bạn đồng hành phá giải những vụ án kỳ bí.',
    cast: 'Thành Nghị, Tằng Thuấn Hy', color: '#2A4F5C', ini: 'LHL',
  },
];

// Phim "Thịnh hành" giả lập. Bước 2.3 sẽ lấy danh sách thật từ TMDB (giữ tạm 1 ngày).
export const mockTrendingIds = [
  'thon-phe-tinh-khong',
  'ky-sinh-trung',
  'ha-canh-noi-anh',
  'mong-hoa-luc',
  'tro-choi-con-muc',
  'lien-hoa-lau',
];
