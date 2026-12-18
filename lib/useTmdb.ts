// Các "móc" giúp màn hình lấy dữ liệu TMDB: tự hiện trạng thái đang tải, báo lỗi dễ hiểu, nút Thử lại.

import { useEffect, useRef, useState } from 'react';

import { featuredMovies } from '@/constants/featuredMovies';
import { peek } from '@/lib/cache';
import { remember } from '@/lib/movieStore';
import { movieDetail, movieId, searchMovies, trending, type MovieDetail } from '@/lib/tmdb';
import type { Movie } from '@/lib/types';

export interface Loadable<T> {
  data: T | null;
  loading: boolean;
  error: unknown; // null = không lỗi
  stale: boolean; // đang hiện bản cũ trên máy vì không có mạng
  retry: () => void;
}

// Phim thịnh hành (giữ tạm 1 ngày)
export function useTrending(): Loadable<Movie[]> {
  const [n, setN] = useState(0);
  const [st, setSt] = useState<Omit<Loadable<Movie[]>, 'retry'>>({ data: null, loading: true, error: null, stale: false });
  useEffect(() => {
    let alive = true;
    setSt((s) => ({ ...s, loading: true, error: null }));
    trending()
      .then((r) => {
        remember(r.value);
        if (alive) setSt({ data: r.value, loading: false, error: null, stale: r.stale });
      })
      .catch((e) => alive && setSt({ data: null, loading: false, error: e, stale: false }));
    return () => {
      alive = false;
    };
  }, [n]);
  return { ...st, retry: () => setN((x) => x + 1) };
}

// Chi tiết một phim (giữ tạm 1 ngày)
export function useMovieDetail(id: string | undefined, enabled = true): Loadable<MovieDetail> {
  const [n, setN] = useState(0);
  const [st, setSt] = useState<Omit<Loadable<MovieDetail>, 'retry'>>({ data: null, loading: enabled, error: null, stale: false });
  useEffect(() => {
    if (!id || !enabled) return;
    let alive = true;
    setSt((s) => ({ ...s, loading: true, error: null }));
    movieDetail(id)
      .then((r) => {
        remember([r.value.movie, ...r.value.similar]);
        if (alive) setSt({ data: r.value, loading: false, error: null, stale: r.stale });
      })
      .catch((e) => alive && setSt({ data: null, loading: false, error: e, stale: false }));
    return () => {
      alive = false;
    };
  }, [id, enabled, n]);
  return { ...st, retry: () => setN((x) => x + 1) };
}

// Thông tin TMDB (poster, điểm…) của danh sách phim chọn sẵn.
// Phim nào chưa lấy được (mất mạng) thì màn hình dùng tên / năm / quốc gia trong featuredMovies.ts.
export function useFeaturedInfo(): Record<string, Movie> {
  const [info, setInfo] = useState<Record<string, Movie>>({});
  useEffect(() => {
    let alive = true;
    const ids = featuredMovies.map((f) => movieId(f.loai === 'phim_bo' ? 'tv' : 'movie', f.tmdbId));
    const put = (m: Movie) => {
      remember([m]);
      if (alive) setInfo((old) => ({ ...old, [m.id]: m }));
    };
    // Hiện ngay bản trên máy (nếu có), rồi mới hỏi TMDB
    ids.forEach((id) => {
      peek<MovieDetail>(`detail-${id}`).then((d) => d && put(d.movie));
      movieDetail(id)
        .then((r) => put(r.value.movie))
        .catch(() => {
          // Mất mạng / chưa có key: giữ thông tin trong featuredMovies.ts
        });
    });
    return () => {
      alive = false;
    };
  }, []);
  return info;
}

// Tìm kiếm: chờ bạn ngừng gõ một chút (0,45 giây) rồi mới hỏi TMDB, đỡ tốn mạng
export function useSearch(query: string): Loadable<Movie[]> {
  const [n, setN] = useState(0);
  const [st, setSt] = useState<Omit<Loadable<Movie[]>, 'retry'>>({ data: null, loading: false, error: null, stale: false });
  const latest = useRef('');
  useEffect(() => {
    const q = query.trim();
    latest.current = q;
    if (!q) {
      setSt({ data: null, loading: false, error: null, stale: false });
      return;
    }
    setSt((s) => ({ ...s, loading: true, error: null }));
    const timer = setTimeout(() => {
      searchMovies(q)
        .then((list) => {
          remember(list);
          if (latest.current === q) setSt({ data: list, loading: false, error: null, stale: false });
        })
        .catch((e) => {
          if (latest.current === q) setSt({ data: null, loading: false, error: e, stale: false });
        });
    }, 450);
    return () => clearTimeout(timer);
  }, [query, n]);
  return { ...st, retry: () => setN((x) => x + 1) };
}
