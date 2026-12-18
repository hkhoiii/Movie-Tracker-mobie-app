// Bộ nhớ tạm trên máy cho dữ liệu TMDB (không phải dữ liệu cá nhân).
// Mỗi mục cất kèm thời điểm lấy về. Còn "mới" (dưới 1 ngày) thì dùng luôn, khỏi gọi mạng.
// Hết hạn mà gọi mạng không được (mất mạng) thì vẫn dùng bản cũ, để app không trống trơn.

import AsyncStorage from '@react-native-async-storage/async-storage';

export const ONE_DAY = 24 * 60 * 60 * 1000;
const PREFIX = 'tmdb-cache:';

interface Entry<T> {
  t: number; // thời điểm lấy về
  v: T;
}

// Lớp nhớ nhanh trong lúc app đang mở (đỡ phải đọc máy nhiều lần)
const memory = new Map<string, Entry<unknown>>();

async function read<T>(key: string): Promise<Entry<T> | null> {
  const m = memory.get(key);
  if (m) return m as Entry<T>;
  try {
    const raw = await AsyncStorage.getItem(PREFIX + key);
    if (!raw) return null;
    const e = JSON.parse(raw) as Entry<T>;
    memory.set(key, e);
    return e;
  } catch {
    return null;
  }
}

async function write<T>(key: string, v: T) {
  const e: Entry<T> = { t: Date.now(), v };
  memory.set(key, e);
  try {
    await AsyncStorage.setItem(PREFIX + key, JSON.stringify(e));
  } catch {
    // Máy hết chỗ hoặc lỗi ghi: bỏ qua, lần sau gọi mạng lại
  }
}

export interface CachedResult<T> {
  value: T;
  stale: boolean; // true = đang dùng bản cũ vì không lấy được bản mới
}

// Lấy dữ liệu: ưu tiên bản còn hạn trên máy, không có thì gọi `fetcher`.
// `fetcher` lỗi mà trên máy còn bản cũ thì trả bản cũ (stale = true); không có gì thì báo lỗi.
export async function cached<T>(key: string, ttl: number, fetcher: () => Promise<T>): Promise<CachedResult<T>> {
  const e = await read<T>(key);
  if (e && Date.now() - e.t < ttl) return { value: e.v, stale: false };
  try {
    const v = await fetcher();
    await write(key, v);
    return { value: v, stale: false };
  } catch (err) {
    if (e) return { value: e.v, stale: true };
    throw err;
  }
}

// Chỉ đọc bản trên máy (dùng khi muốn hiện ngay, không chờ mạng)
export async function peek<T>(key: string): Promise<T | null> {
  const e = await read<T>(key);
  return e ? e.v : null;
}
