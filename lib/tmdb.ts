// Nói chuyện với TMDB (kho thông tin phim).
// - Token chỉ đọc từ file .env (EXPO_PUBLIC_TMDB_TOKEN). Không bao giờ in token ra log hay màn hình.
// - Tên và tóm tắt: hỏi bằng tiếng Việt (vi-VN); thiếu thì lấy bản tiếng Anh (en-US).
// - Kết quả được cất tạm 1 ngày trên máy (xem lib/cache.ts).

import { S } from '@/constants/strings';
import { cached, ONE_DAY, type CachedResult } from '@/lib/cache';
import { initials } from '@/lib/format';
import type { Group, Kind, Movie } from '@/lib/types';

const BASE = 'https://api.themoviedb.org/3';
const IMG = 'https://image.tmdb.org/t/p/';
const TOKEN = (process.env.EXPO_PUBLIC_TMDB_TOKEN ?? '').trim();

export type TmdbErrorKind = 'no_token' | 'bad_token' | 'offline' | 'not_found' | 'server';

export class TmdbError extends Error {
  kind: TmdbErrorKind;
  constructor(kind: TmdbErrorKind) {
    super(kind); // chỉ ghi loại lỗi, không bao giờ kèm token
    this.kind = kind;
  }
}

// Câu báo lỗi dễ hiểu cho người dùng
export function errorText(e: unknown): string {
  const kind = e instanceof TmdbError ? e.kind : 'server';
  switch (kind) {
    case 'no_token':
      return S.loi.khongCoKey;
    case 'bad_token':
      return S.loi.keySai;
    case 'offline':
      return S.loi.matMang;
    case 'not_found':
      return S.loi.khongThay;
    default:
      return S.loi.mayChu;
  }
}

// Token TMDB (API Read Access Token) luôn bắt đầu bằng "eyJ"
function hasToken() {
  return TOKEN.startsWith('eyJ');
}

async function get<T>(path: string, params: Record<string, string> = {}): Promise<T> {
  if (!hasToken()) throw new TmdbError('no_token');
  const qs = new URLSearchParams(params).toString();
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 15000);
  let res: Response;
  try {
    res = await fetch(`${BASE}${path}${qs ? `?${qs}` : ''}`, {
      headers: { Authorization: `Bearer ${TOKEN}`, accept: 'application/json' },
      signal: ctrl.signal,
    });
  } catch {
    throw new TmdbError('offline');
  } finally {
    clearTimeout(timer);
  }
  if (res.status === 401) throw new TmdbError('bad_token');
  if (res.status === 404) throw new TmdbError('not_found');
  if (!res.ok) throw new TmdbError('server');
  return (await res.json()) as T;
}

// ---------------- Dữ liệu thô TMDB trả về ----------------
type MediaType = 'movie' | 'tv';

interface RawItem {
  id: number;
  media_type?: string;
  title?: string;
  name?: string;
  original_title?: string;
  original_name?: string;
  original_language?: string;
  overview?: string;
  poster_path?: string | null;
  release_date?: string;
  first_air_date?: string;
  genre_ids?: number[];
  genres?: { id: number; name: string }[];
  origin_country?: string[];
  production_countries?: { iso_3166_1: string }[];
  vote_average?: number;
  number_of_episodes?: number;
}

interface RawList {
  results: RawItem[];
}

interface RawDetail extends RawItem {
  credits?: { cast?: { name: string }[] };
  videos?: { results?: { site: string; type: string; key: string; iso_639_1?: string }[] };
  translations?: {
    translations?: { iso_639_1: string; data?: { title?: string; name?: string; overview?: string } }[];
  };
}

// ---------------- Chuyển dữ liệu TMDB thành "Movie" của app ----------------
export function movieId(type: MediaType, tmdbId: number) {
  return `${type}-${tmdbId}`;
}

export function parseMovieId(id: string): { type: MediaType; tmdbId: number } | null {
  const m = /^(movie|tv)-(\d+)$/.exec(id);
  return m ? { type: m[1] as MediaType, tmdbId: Number(m[2]) } : null;
}

const PALETTE = ['#2B3F73', '#6B2E4A', '#3A2F6B', '#1F5260', '#4A4A2A', '#2E4A3A', '#5A3A2A', '#3B4A2A', '#4A2F5A', '#5C2F2F'];
function colorFor(id: string) {
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return PALETTE[h % PALETTE.length];
}

const origTitle = (r: RawItem) => r.original_title ?? r.original_name ?? '';
const shownTitle = (r: RawItem) => r.title ?? r.name ?? '';

// Tên tiếng Việt nếu TMDB có; không có thì tên tiếng Anh; cuối cùng là tên gốc.
// (Khi thiếu bản tiếng Việt, TMDB tự trả tên gốc, nên so với tên gốc để biết.)
function pickTitle(vi: RawItem, en?: { title?: string; name?: string } | null) {
  const orig = origTitle(vi);
  const viT = shownTitle(vi);
  if (vi.original_language === 'vi') return orig || viT;
  if (viT && viT !== orig) return viT;
  const enT = en ? (en.title ?? en.name ?? '') : '';
  return enT || viT || orig;
}

function countryName(r: RawItem) {
  const code = r.origin_country?.[0] ?? r.production_countries?.[0]?.iso_3166_1 ?? '';
  return code ? (S.quocGia[code] ?? code) : '';
}

function genreIds(r: RawItem) {
  return r.genre_ids ?? r.genres?.map((g) => g.id) ?? [];
}

function toMovie(type: MediaType, vi: RawItem, en?: RawItem | null, enOverview?: string): Movie {
  const id = movieId(type, vi.id);
  const kind: Kind = type === 'tv' ? 'phim_bo' : 'phim_le';
  const gids = genreIds(vi);
  const group: Group = gids.includes(16) ? 'hoat_hinh_3d' : kind;
  const title = pickTitle(vi, en);
  const date = vi.release_date ?? vi.first_air_date ?? '';
  return {
    id,
    tmdbId: vi.id,
    title,
    orig: origTitle(vi),
    en: en ? shownTitle(en) : '',
    year: date ? Number(date.slice(0, 4)) : 0,
    country: countryName(vi),
    genres: gids
      .map((g) => S.theLoai[g])
      .filter(Boolean)
      .slice(0, 3)
      .join(' · '),
    kind,
    group,
    score: vi.vote_average ? Math.round(vi.vote_average * 10) / 10 : null,
    total: type === 'tv' ? (vi.number_of_episodes ?? 0) : 1,
    overview: vi.overview?.trim() || enOverview?.trim() || en?.overview?.trim() || '',
    cast: '',
    color: colorFor(id),
    ini: initials(title).slice(0, 3),
    posterUri: vi.poster_path ? `${IMG}w342${vi.poster_path}` : undefined,
  };
}

// Ghép danh sách tiếng Việt và tiếng Anh theo mã phim
function mergeLists(vi: RawItem[], en: RawItem[], fixedType?: MediaType): Movie[] {
  const enById = new Map(en.map((r) => [`${r.media_type ?? fixedType}-${r.id}`, r]));
  const out: Movie[] = [];
  for (const r of vi) {
    const type = (r.media_type ?? fixedType) as MediaType | undefined;
    if (type !== 'movie' && type !== 'tv') continue; // bỏ kết quả là diễn viên…
    out.push(toMovie(type, r, enById.get(`${type}-${r.id}`)));
  }
  return out;
}

// ---------------- Các câu hỏi gửi TMDB ----------------

// Tìm phim lẻ + phim bộ theo tên
export async function searchMovies(query: string): Promise<Movie[]> {
  const q = query.trim();
  if (!q) return [];
  const params = { query: q, include_adult: 'false', page: '1' };
  const [vi, en] = await Promise.all([
    get<RawList>('/search/multi', { ...params, language: 'vi-VN' }),
    get<RawList>('/search/multi', { ...params, language: 'en-US' }),
  ]);
  return mergeLists(vi.results, en.results);
}

// Phim thịnh hành trong tuần, giữ tạm 1 ngày
export function trending(): Promise<CachedResult<Movie[]>> {
  return cached('trending-week', ONE_DAY, async () => {
    const [vi, en] = await Promise.all([
      get<RawList>('/trending/all/week', { language: 'vi-VN' }),
      get<RawList>('/trending/all/week', { language: 'en-US' }),
    ]);
    return mergeLists(vi.results, en.results).slice(0, 18);
  });
}

export interface MovieDetail {
  movie: Movie;
  trailerUrl: string | null;
  similar: Movie[];
}

// Chi tiết một phim (kèm diễn viên, trailer, phim tương tự), giữ tạm 1 ngày
export function movieDetail(id: string): Promise<CachedResult<MovieDetail>> {
  const p = parseMovieId(id);
  if (!p) return Promise.reject(new TmdbError('not_found'));
  const { type, tmdbId } = p;
  return cached(`detail-${id}`, ONE_DAY, async () => {
    const [d, recVi, recEn] = await Promise.all([
      get<RawDetail>(`/${type}/${tmdbId}`, {
        language: 'vi-VN',
        append_to_response: 'credits,videos,translations',
        include_video_language: 'vi,en,null',
      }),
      get<RawList>(`/${type}/${tmdbId}/recommendations`, { language: 'vi-VN' }),
      get<RawList>(`/${type}/${tmdbId}/recommendations`, { language: 'en-US' }),
    ]);
    const enTr = d.translations?.translations?.find((t) => t.iso_639_1 === 'en')?.data;
    const movie = toMovie(type, d, enTr ? ({ title: enTr.title, name: enTr.name } as RawItem) : null, enTr?.overview);
    movie.cast = (d.credits?.cast ?? [])
      .slice(0, 4)
      .map((c) => c.name)
      .join(', ');

    const vids = (d.videos?.results ?? []).filter((v) => v.site === 'YouTube');
    const trailer = vids.find((v) => v.type === 'Trailer') ?? vids.find((v) => v.type === 'Teaser') ?? null;

    let similar = mergeLists(recVi.results, recEn.results, type);
    if (similar.length === 0) {
      const [sv, se] = await Promise.all([
        get<RawList>(`/${type}/${tmdbId}/similar`, { language: 'vi-VN' }),
        get<RawList>(`/${type}/${tmdbId}/similar`, { language: 'en-US' }),
      ]);
      similar = mergeLists(sv.results, se.results, type);
    }
    return {
      movie,
      trailerUrl: trailer ? `https://www.youtube.com/watch?v=${trailer.key}` : null,
      similar: similar.slice(0, 10),
    };
  });
}

// Link tìm trailer trên YouTube khi TMDB không có sẵn trailer
export function youtubeSearchUrl(m: Movie) {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(`${m.en || m.title} trailer`)}`;
}
