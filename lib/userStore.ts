// "Cuốn sổ" của từng tài khoản trong bộ nhớ máy (AsyncStorage).
// Mỗi tài khoản một ngăn riêng, tên ngăn là mã tài khoản Firebase (uid):
//   mt:account:<uid>  →  tên, email, tủ phim, bản chụp thông tin phim, phim tự thêm, ghi chú, cài đặt
// Đăng xuất không xóa ngăn này, đăng nhập lại là đọc ra đầy đủ.

import AsyncStorage from '@react-native-async-storage/async-storage';

import { makeNewAccount } from '@/lib/account';
import type { Account } from '@/lib/types';

const PREFIX = 'mt:account:';
const VERSION = 1; // đổi số này nếu sau này đổi cách lưu

interface Saved {
  v: number;
  account: Account;
}

// Đọc cuốn sổ của một tài khoản; chưa có (hoặc hỏng) thì trả về null
export async function loadAccount(uid: string): Promise<Account | null> {
  try {
    const raw = await AsyncStorage.getItem(PREFIX + uid);
    if (!raw) return null;
    const saved = JSON.parse(raw) as Saved;
    const a = saved?.account;
    if (!a || a.id !== uid) return null;
    // Ghép với khuôn mặc định, phòng khi bản cũ thiếu ô nào
    const base = makeNewAccount(uid, a.name ?? '', a.email ?? '');
    return {
      ...base,
      ...a,
      shelf: a.shelf ?? {},
      snapshots: a.snapshots ?? {},
      customMovies: a.customMovies ?? [],
      notes: a.notes ?? [],
      settings: { ...base.settings, ...a.settings },
    };
  } catch {
    return null;
  }
}

// Ghi lần lượt từng lần (lần ghi sau luôn đè lên lần ghi trước, không bị đảo thứ tự)
let queue: Promise<void> = Promise.resolve();

export function saveAccount(a: Account): Promise<void> {
  const data: Saved = { v: VERSION, account: a };
  queue = queue
    .then(() => AsyncStorage.setItem(PREFIX + a.id, JSON.stringify(data)))
    .catch(() => {
      // Bộ nhớ máy đầy hoặc lỗi ghi: lần sửa sau sẽ thử ghi lại
    });
  return queue;
}
