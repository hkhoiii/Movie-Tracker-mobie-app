// Sổ nhớ tạm các phim đã lấy từ TMDB trong lúc app đang mở
// (kết quả tìm kiếm, thịnh hành, chi tiết…), để màn nào cũng tra được thông tin phim theo mã.

import type { Movie } from '@/lib/types';

const store = new Map<string, Movie>();

export function remember(movies: Movie[]) {
  for (const m of movies) {
    const old = store.get(m.id);
    // Giữ lại diễn viên / số tập đã biết nếu bản mới (từ danh sách) thiếu
    store.set(m.id, old ? { ...old, ...m, cast: m.cast || old.cast, total: m.total || old.total, overview: m.overview || old.overview } : m);
  }
}

export function recall(id: string): Movie | undefined {
  return store.get(id);
}
