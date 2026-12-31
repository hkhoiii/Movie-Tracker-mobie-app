// "Bộ não" của app: nhớ ai đang đăng nhập, tủ phim, ghi chú, cài đặt
// và hộp thoại nào đang mở. Mọi màn hình đọc và sửa dữ liệu qua đây.
// Thông tin phim lấy từ TMDB (lib/tmdb.ts). Tài khoản là tài khoản Firebase thật (lib/auth.ts).
// Tủ phim, ghi chú, cài đặt được ghi vào máy ngay mỗi lần sửa, riêng theo từng tài khoản
// (lib/userStore.ts). Bước 8 sẽ đồng bộ thêm lên cloud.

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

import { makeNewAccount, makeShelfItem } from '@/lib/account';
import { resetPassword, signIn, signOutUser, signUp, watchUser, type User } from '@/lib/auth';
import { initials, todayIso } from '@/lib/format';
import { recall, remember } from '@/lib/movieStore';
import { movieDetail } from '@/lib/tmdb';
import { loadAccount, saveAccount } from '@/lib/userStore';
import type { Account, Kind, Movie, QuickNote, Settings, ShelfFilter, ShelfItem, Status } from '@/lib/types';

export type Modal =
  | { type: 'invite'; reason: 'save' | 'add'; movieId?: string; status?: Status }
  | { type: 'rating'; movieId: string }
  | { type: 'finish'; movieId: string };

interface State {
  authReady: boolean; // đã biết ai đang đăng nhập chưa (lúc mở app cần đọc phiên đăng nhập cũ)
  currentId: string | null;
  accounts: Record<string, Account>;
  modal: Modal | null;
  fabOpen: boolean;
  shelfFilter: ShelfFilter;
  attachNoteId: string | null;
  // Việc khách định làm trước khi đăng nhập (ví dụ bấm "Muốn xem"); đăng nhập xong sẽ tự làm tiếp
  pending: { movieId: string; status: Status } | null;
  seq: number;
}

export interface CustomMovieInput {
  title: string;
  kind: Kind;
  total: number;
  note: string;
  posterUri?: string;
}

function initialState(): State {
  return {
    authReady: false,
    currentId: null, // chưa đăng nhập = chế độ Khách
    accounts: {},
    modal: null,
    fabOpen: false,
    shelfFilter: 'dang_xem',
    attachNoteId: null,
    pending: null,
    seq: 1,
  };
}

export function totalOf(movie: Movie, item?: ShelfItem | null): number {
  return item?.fixTotal ?? movie.total;
}

function useAppState() {
  const [state, setState] = useState(initialState);
  // Tên vừa gõ ở màn Đăng ký (Firebase báo "đã đăng nhập" trước khi kịp lưu tên)
  const nameHint = useRef('');
  // Mã tài khoản Firebase mới nhất (để bỏ qua kết quả đọc sổ đã cũ nếu bạn vừa đăng xuất)
  const authUid = useRef<string | null>(null);

  const account = state.currentId ? state.accounts[state.currentId] : null;
  const loggedIn = !!account;
  const customMovies: Movie[] = account ? account.customMovies : [];

  // Tra thông tin phim theo mã: bản chụp trong tủ → phim tự thêm → phim vừa lấy từ TMDB
  const getMovie = (id: string): Movie | undefined =>
    account?.snapshots[id] ?? account?.customMovies.find((m) => m.id === id) ?? recall(id);
  const getItem = (id: string): ShelfItem | null => {
    const it = account?.shelf[id];
    return it && !it.deleted ? it : null;
  };
  const shelfItems: ShelfItem[] = account ? Object.values(account.shelf).filter((i) => !i.deleted) : [];
  const notes: QuickNote[] = account
    ? account.notes.filter((n) => !n.deleted).sort((a, b) => b.updatedAt - a.updatedAt)
    : [];

  // Sửa tài khoản đang đăng nhập
  const editAccount = (fn: (a: Account, s: State) => Partial<Account>, extra: Partial<State> = {}) => {
    setState((s) => {
      if (!s.currentId) return s;
      const a = s.accounts[s.currentId];
      return { ...s, ...extra, accounts: { ...s.accounts, [a.id]: { ...a, ...fn(a, s) } } };
    });
  };

  const findMovieIn = (a: Account, id: string) =>
    a.customMovies.find((m) => m.id === id) ?? recall(id) ?? a.snapshots[id];

  // Cập nhật bản chụp thông tin phim TMDB khi phim được lưu / sửa trong tủ
  const snapshotsWith = (a: Account, id: string): Record<string, Movie> => {
    const fresh = recall(id);
    if (!fresh || fresh.manual) return a.snapshots;
    const old = a.snapshots[id];
    return { ...a.snapshots, [id]: old ? { ...old, ...fresh, cast: fresh.cast || old.cast } : fresh };
  };

  // Sửa một phim trong tủ (tạo mới nếu chưa có hoặc đã bị đánh dấu xóa)
  const patchItem = (
    a: Account,
    movieId: string,
    fn: (it: ShelfItem, movie: Movie) => Partial<ShelfItem>,
    fresh: Status = 'muon_xem',
  ): Record<string, ShelfItem> => {
    const movie = findMovieIn(a, movieId);
    if (!movie) return a.shelf;
    const old = a.shelf[movieId];
    const base =
      old && !old.deleted
        ? old
        : makeShelfItem(movieId, fresh, { addedAt: todayIso(), knownEpisodes: movie.total });
    const next = { ...base, ...fn(base, movie), updatedAt: Date.now(), deleted: false };
    return { ...a.shelf, [movieId]: next };
  };

  // Đặt trạng thái cho một phim trong tủ của tài khoản `a`
  const statusShelf = (a: Account, movieId: string, status: Status): Partial<Account> => {
    const today = todayIso();
    const shelf = patchItem(
      a,
      movieId,
      (it, movie) => {
        const p: Partial<ShelfItem> = { status };
        if (status === 'da_xem') Object.assign(p, { ep: totalOf(movie, it), finishedAt: today, isNew: false });
        else if (status === 'bo_do') Object.assign(p, { finishedAt: today, isNew: false });
        else p.finishedAt = null;
        return p;
      },
      status,
    );
    return { shelf, snapshots: snapshotsWith(a, movieId) };
  };
  // Phim lưu từ danh sách tìm kiếm chưa có số tập (TMDB không ghi trong kết quả tìm kiếm):
  // hỏi TMDB phần chi tiết rồi cập nhật bản chụp trong tủ. Mất mạng thì để lần sau.
  const fillDetail = (movieId: string) => {
    if (movieId.startsWith('tu-them-')) return;
    const known = recall(movieId);
    if (known && (known.kind !== 'phim_bo' || known.total > 0)) return;
    movieDetail(movieId)
      .then((r) => {
        remember([r.value.movie]);
        editAccount((a) => {
          const it = a.shelf[movieId];
          if (!it) return {};
          const shelf = it.knownEpisodes ? a.shelf : { ...a.shelf, [movieId]: { ...it, knownEpisodes: r.value.movie.total } };
          return { snapshots: snapshotsWith(a, movieId), shelf };
        });
      })
      .catch(() => {});
  };
  const ratingAfter = (movieId: string, status: Status): Modal | null =>
    status === 'da_xem' || status === 'bo_do' ? { type: 'rating', movieId } : null;

  // Vào tài khoản `acc`; nếu khách đang dở một việc (bấm nút trạng thái trước khi đăng nhập) thì làm tiếp luôn
  const enterAccount = (s: State, acc: Account): State => {
    let a = acc;
    let modal: Modal | null = null;
    if (s.pending) {
      a = { ...acc, ...statusShelf(acc, s.pending.movieId, s.pending.status) };
      modal = ratingAfter(s.pending.movieId, s.pending.status);
    }
    return {
      ...s,
      accounts: { ...s.accounts, [a.id]: a },
      currentId: a.id,
      modal,
      pending: null,
      fabOpen: false,
      shelfFilter: 'dang_xem',
    };
  };

  // Firebase báo ai đang đăng nhập: lúc mở app (nhớ phiên cũ), khi đăng nhập, khi đăng xuất.
  // Đăng nhập thì mở "cuốn sổ" của tài khoản đó trong máy rồi mới vào.
  useEffect(
    () =>
      watchUser((u: User | null) => {
        authUid.current = u?.uid ?? null;
        if (!u) {
          setState((s) => ({ ...s, authReady: true, currentId: null, modal: null, fabOpen: false, attachNoteId: null }));
          return;
        }
        loadAccount(u.uid).then((saved) => {
          if (authUid.current !== u.uid) return; // đã đăng xuất / đổi tài khoản trong lúc đọc
          setState((s) => {
            if (s.currentId === u.uid) return { ...s, authReady: true };
            const email = u.email ?? '';
            const base = s.accounts[u.uid] ?? saved; // bản đang mở trong app luôn mới hơn bản trong máy
            const name = u.displayName || base?.name || nameHint.current.trim() || email.split('@')[0];
            const acc = base ? { ...base, name, email } : makeNewAccount(u.uid, name, email);
            return { ...enterAccount(s, acc), authReady: true };
          });
        });
      }),
    [],
  );

  // Mỗi lần dữ liệu của tài khoản đang đăng nhập thay đổi thì ghi ngay vào máy
  useEffect(() => {
    if (account) saveAccount(account);
  }, [account]);

  const actions = {
    // ---- Tài khoản (Firebase). Lỗi được ném ra để màn Đăng nhập hiện câu tiếng Việt ----
    async login(email: string, password: string) {
      await signIn(email, password);
    },
    async register(name: string, email: string, password: string) {
      nameHint.current = name;
      const u = await signUp(name, email, password);
      const n = name.trim();
      setState((s) => {
        const a = s.accounts[u.uid];
        return a ? { ...s, accounts: { ...s.accounts, [u.uid]: { ...a, name: n } } } : s;
      });
    },
    async forgotPassword(email: string) {
      await resetPassword(email);
    },
    // Đăng xuất: chỉ ẩn dữ liệu, không xóa (đăng nhập lại là thấy lại)
    logout() {
      setState((s) => ({ ...s, currentId: null, modal: null, pending: null, fabOpen: false, attachNoteId: null, shelfFilter: 'dang_xem' }));
      signOutUser().catch(() => {});
    },
    // Khách bấm "Đăng nhập" / "Tạo tài khoản" trong hộp mời: nhớ việc đang dở để làm tiếp sau khi đăng nhập
    acceptInvite() {
      setState((s) => {
        const m = s.modal;
        const pending = m?.type === 'invite' && m.movieId && m.status ? { movieId: m.movieId, status: m.status } : null;
        return { ...s, modal: null, pending };
      });
    },
    // Khách tự mở màn Đăng nhập (nút Tài khoản): không còn việc dở nào
    clearPending() {
      setState((s) => (s.pending ? { ...s, pending: null } : s));
    },

    // ---- Tủ phim ----
    setStatus(movieId: string, status: Status) {
      const modal = ratingAfter(movieId, status);
      editAccount((a) => statusShelf(a, movieId, status), modal ? { modal } : {});
      fillDetail(movieId);
    },
    plusEp(movieId: string) {
      const movie = getMovie(movieId);
      const it = getItem(movieId);
      if (!movie || !it) return;
      const total = totalOf(movie, it);
      const ep = Math.min(total, it.ep + 1);
      editAccount(
        (a) => ({
          shelf: patchItem(a, movieId, (cur) => ({ ep, isNew: cur.isNew && ep < cur.knownEpisodes })),
        }),
        ep >= total ? { modal: { type: 'finish', movieId } } : {},
      );
    },
    setEp(movieId: string, ep: number) {
      editAccount((a) =>
        ({
          shelf: patchItem(a, movieId, (cur, movie) => {
            const v = Math.max(0, Math.min(totalOf(movie, cur), ep));
            return { ep: v, isNew: cur.isNew && v < cur.knownEpisodes };
          }),
        }),
      );
    },
    setFixTotal(movieId: string, total: number) {
      editAccount((a) => ({
        shelf: patchItem(a, movieId, (cur, movie) => ({
          fixTotal: total === movie.total ? null : total,
          ep: Math.min(cur.ep, total),
        })),
      }));
    },
    updateItem(movieId: string, patch: Partial<ShelfItem>) {
      editAccount((a) => ({ shelf: patchItem(a, movieId, () => patch) }));
    },
    // Xóa khỏi tủ: chỉ đánh dấu đã xóa, không xóa hẳn
    removeFromShelf(movieId: string) {
      editAccount((a) => {
        const it = a.shelf[movieId];
        if (!it) return {};
        return { shelf: { ...a.shelf, [movieId]: { ...it, deleted: true, updatedAt: Date.now() } } };
      });
    },
    saveRating(movieId: string, rating: number, review: string) {
      const today = todayIso();
      editAccount(
        (a) => ({
          shelf: patchItem(a, movieId, (it, movie) => {
            const p: Partial<ShelfItem> = { rating, review };
            if (it.status !== 'da_xem' && it.status !== 'bo_do') {
              Object.assign(p, { status: 'da_xem', finishedAt: today, ep: totalOf(movie, it), isNew: false });
            }
            return p;
          }),
        }),
        { modal: null },
      );
    },

    // ---- Phim tự thêm ----
    addCustomMovie(input: CustomMovieInput): string {
      const id = `tu-them-${Date.now()}`;
      editAccount((a) => {
        const title = input.title.trim();
        const movie: Movie = {
          id,
          tmdbId: null,
          title,
          orig: '',
          en: '',
          year: new Date().getFullYear(),
          country: '',
          genres: '',
          kind: input.kind,
          group: input.kind === 'phim_le' ? 'phim_le' : 'phim_bo',
          score: null,
          total: input.kind === 'phim_le' ? 1 : Math.max(1, input.total),
          overview: '',
          cast: '',
          color: '#3A4060',
          ini: initials(title).slice(0, 3),
          posterUri: input.posterUri,
          manual: true,
        };
        const withMovie = { ...a, customMovies: [...a.customMovies, movie] };
        const shelf = patchItem(withMovie, id, () => ({ note: input.note.trim() }), 'muon_xem');
        return { customMovies: withMovie.customMovies, shelf };
      }, { shelfFilter: 'muon_xem' });
      return id;
    },
    updateCustomMovie(id: string, input: CustomMovieInput) {
      editAccount((a) => ({
        customMovies: a.customMovies.map((m) =>
          m.id === id
            ? {
                ...m,
                title: input.title.trim(),
                ini: initials(input.title).slice(0, 3),
                kind: input.kind,
                group: input.kind === 'phim_le' ? 'phim_le' : 'phim_bo',
                total: input.kind === 'phim_le' ? 1 : Math.max(1, input.total),
                posterUri: input.posterUri,
              }
            : m,
        ),
        shelf: a.shelf[id] ? patchItem(a, id, () => ({ note: input.note.trim() })) : a.shelf,
      }));
    },

    // ---- Ghi chú nhanh ----
    saveNote(id: string | null, text: string, link: string, emptyText: string) {
      editAccount(
        (a, s) => {
          const now = Date.now();
          if (id) {
            return {
              notes: a.notes.map((n) => (n.id === id ? { ...n, text: text.trim() || emptyText, link: link.trim(), updatedAt: now } : n)),
            };
          }
          const note: QuickNote = {
            id: `n${now}-${s.seq}`,
            text: text.trim() || emptyText,
            link: link.trim(),
            createdAt: todayIso(),
            updatedAt: now,
            linkedMovieId: null,
            deleted: false,
          };
          return { notes: [note, ...a.notes] };
        },
        { shelfFilter: 'ghi_chu' },
      );
    },
    deleteNote(id: string) {
      editAccount(
        (a) => ({ notes: a.notes.map((n) => (n.id === id ? { ...n, deleted: true, updatedAt: Date.now() } : n)) }),
        { shelfFilter: 'ghi_chu' },
      );
    },
    // Gắn ghi chú vào phim: phim vào tủ (Muốn xem nếu chưa có), nội dung ghi chú chuyển vào ô "Ghi chú" của phim
    attachNote(noteId: string, movieId: string) {
      editAccount(
        (a) => {
          const note = a.notes.find((n) => n.id === noteId);
          if (!note) return {};
          const extra = [note.text, note.link].filter(Boolean).join('\n');
          const shelf = patchItem(a, movieId, (it) => ({ note: [it.note, extra].filter(Boolean).join('\n') }), 'muon_xem');
          return {
            shelf,
            snapshots: snapshotsWith(a, movieId),
            notes: a.notes.map((n) => (n.id === noteId ? { ...n, deleted: true, linkedMovieId: movieId, updatedAt: Date.now() } : n)),
          };
        },
        { attachNoteId: null },
      );
      fillDetail(movieId);
    },

    setSetting(key: keyof Settings, value: boolean) {
      editAccount((a) => ({ settings: { ...a.settings, [key]: value } }));
    },

    // ---- Giao diện ----
    openInvite(reason: 'save' | 'add', movieId?: string, status?: Status) {
      setState((s) => ({ ...s, modal: { type: 'invite', reason, movieId, status }, pending: null, fabOpen: false }));
    },
    openRating(movieId: string) {
      setState((s) => ({ ...s, modal: { type: 'rating', movieId } }));
    },
    closeModal() {
      setState((s) => ({ ...s, modal: null }));
    },
    setFab(open: boolean) {
      setState((s) => ({ ...s, fabOpen: open }));
    },
    setShelfFilter(f: ShelfFilter) {
      setState((s) => ({ ...s, shelfFilter: f }));
    },
    setAttachNote(id: string | null) {
      setState((s) => ({ ...s, attachNoteId: id }));
    },
  };

  return {
    authReady: state.authReady,
    loggedIn,
    account,
    customMovies,
    getMovie,
    getItem,
    shelfItems,
    notes,
    modal: state.modal,
    fabOpen: state.fabOpen,
    shelfFilter: state.shelfFilter,
    attachNoteId: state.attachNoteId,
    ...actions,
  };
}

export type AppApi = ReturnType<typeof useAppState>;

const Ctx = createContext<AppApi | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const api = useAppState();
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useApp(): AppApi {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp phải nằm trong AppProvider');
  return v;
}
