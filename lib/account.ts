// Tạo "ngăn kéo" dữ liệu cho một tài khoản và tạo một mục phim mới trong tủ.
// Mỗi tài khoản Firebase có một ngăn kéo riêng, đặt tên theo mã tài khoản (uid).

import { todayIso } from '@/lib/format';
import type { Account, ShelfItem, Status } from '@/lib/types';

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

export function makeShelfItem(movieId: string, status: Status, extra: Partial<ShelfItem> = {}): ShelfItem {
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
    addedAt: todayIso(),
    finishedAt: null,
    reminderDays: [],
    reminderTime: '20:00',
    knownEpisodes: 0,
    isNew: false,
    updatedAt: Date.now(),
    deleted: false,
    ...extra,
  };
}
