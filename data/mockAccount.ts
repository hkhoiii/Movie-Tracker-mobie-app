// DỮ LIỆU MẪU: tài khoản thử "Phương Linh" với tủ phim và ghi chú có sẵn,
// để bấm thử toàn bộ giao diện khi chưa có Firebase. Bước 8 sẽ thay bằng tài khoản thật.

import { ID, mockCatalog } from '@/data/mockMovies';
import type { Account, ShelfItem, Status } from '@/lib/types';

const T0 = Date.UTC(2026, 11, 1); // mốc "thời điểm sửa cuối" của dữ liệu mẫu

function item(movieId: string, status: Status, extra: Partial<ShelfItem> = {}): ShelfItem {
  return {
    movieId,
    status,
    ep: 0,
    fixTotal: null,
    place: '',
    link: '',
    note: '',
    rating: 0,
    review: '',
    addedAt: '2026-10-01',
    finishedAt: null,
    reminderDays: [],
    reminderTime: '20:00',
    knownEpisodes: 0,
    isNew: false,
    updatedAt: T0,
    deleted: false,
    ...extra,
  };
}

export const DEMO_ACCOUNT_ID = 'demo';

export function makeDemoAccount(): Account {
  const shelf: ShelfItem[] = [
    item(ID.dauPha, 'dang_xem', {
      ep: 85, place: 'Web phim A', link: 'https://example.com/dau-pha',
      note: 'Thấy trên TikTok', isNew: true, knownEpisodes: 86,
      reminderDays: ['T7'], reminderTime: '10:00', addedAt: '2026-07-12', updatedAt: T0 + 9,
    }),
    item(ID.hoaThienCot, 'dang_xem', {
      ep: 32, place: 'Ứng dụng B', link: 'https://example.com/hoa-thien-cot', reminderDays: ['T4', 'T5'], note: 'Chị Lan giới thiệu', addedAt: '2026-10-20', updatedAt: T0 + 8,
    }),
    item(ID.truongNguyet, 'dang_xem', {
      ep: 12, place: 'Web phim A', link: 'https://example.com/truong-nguyet', isNew: true, knownEpisodes: 13, addedAt: '2026-11-25', updatedAt: T0 + 7,
    }),
    item(ID.thonPhe, 'muon_xem', {
      note: 'Bạn Tuấn bảo hay, nhân vật chính mạnh dần đều', addedAt: '2026-11-30', updatedAt: T0 + 6,
    }),
    item(ID.kySinhTrung, 'muon_xem', {
      note: 'Xem review trên Facebook', addedAt: '2026-11-18', updatedAt: T0 + 5,
    }),
    item(ID.tranTinhLenh, 'da_xem', {
      ep: 50, rating: 4.5, finishedAt: '2026-11-20',
      review: 'Nhạc phim hay, tình bạn của hai nhân vật chính rất cảm động. Mấy tập giữa hơi chậm.',
      place: 'Ứng dụng B', updatedAt: T0 + 4,
    }),
    item(ID.haCanh, 'da_xem', {
      ep: 16, rating: 4.5, finishedAt: '2026-09-02',
      review: 'Dễ thương, xem rất cuốn. Kết hơi vội.', updatedAt: T0 + 3,
    }),
    item(ID.phamNhan, 'da_xem', {
      ep: 120, rating: 5, finishedAt: '2026-08-15',
      review: 'Hoạt hình 3D đẹp, cốt truyện chắc, nhân vật chính khôn ngoan.', updatedAt: T0 + 2,
    }),
    item(ID.loiHoiDap, 'da_xem', {
      ep: 20, rating: 5, finishedAt: '2026-06-03',
      review: 'Ấm áp, xem xong chỉ muốn gọi điện cho bố mẹ.', updatedAt: T0 + 1,
    }),
    item(ID.mongHoaLuc, 'bo_do', {
      ep: 6, rating: 2.5, finishedAt: '2026-10-11',
      review: 'Chưa hợp gu mình, nhịp phim chậm.', updatedAt: T0,
    }),
  ];

  return {
    id: DEMO_ACCOUNT_ID,
    name: 'Phương Linh',
    email: 'ban@example.com',
    shelf: Object.fromEntries(shelf.map((s) => [s.movieId, s])),
    snapshots: Object.fromEntries(
      mockCatalog.filter((m) => shelf.some((s) => s.movieId === m.id)).map((m) => [m.id, m]),
    ),
    customMovies: [],
    notes: [
      {
        id: 'n1',
        text: 'Phim Trung cổ trang, nữ chính làm thầy thuốc, có cảnh rừng hoa đào. Thấy trên TikTok tối thứ 7.',
        link: 'https://www.tiktok.com/@phimhay/video/123',
        createdAt: '2026-12-03',
        updatedAt: T0 + 20,
        linkedMovieId: null,
        deleted: false,
      },
      {
        id: 'n2',
        text: 'Phim hoạt hình 3D tu tiên Tuấn kể, nhân vật chính dùng lửa xanh.',
        link: '',
        createdAt: '2026-11-28',
        updatedAt: T0 + 19,
        linkedMovieId: null,
        deleted: false,
      },
    ],
    settings: { notifOn: true, bgOn: true },
  };
}

export function makeNewAccount(id: string, name: string, email: string): Account {
  return {
    id,
    name,
    email,
    shelf: {},
    snapshots: {},
    customMovies: [],
    notes: [],
    settings: { notifOn: true, bgOn: true },
  };
}

export { item as makeShelfItem };
