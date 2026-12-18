// Màn Khám phá: nút lọc kéo ngang, hàng "Gợi ý của Movie Tracker" (danh sách chọn sẵn
// trong constants/featuredMovies.ts) và lưới 3 cột "Thịnh hành" lấy từ TMDB (giữ tạm 1 ngày).
// Mất mạng: hàng Gợi ý vẫn hiện tên, năm, quốc gia; Thịnh hành hiện bản cũ trên máy nếu có.

import { useState } from 'react';
import { ScrollView, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MovieTile } from '@/components/MovieTile';
import { ChipRow, ErrorBox, Loading, SavedBadge, ScoreBadge, StaleNote, Txt } from '@/components/ui';
import { featuredMovies, type FeaturedMovie } from '@/constants/featuredMovies';
import { S } from '@/constants/strings';
import { colors } from '@/constants/theme';
import { fmtScore, initials } from '@/lib/format';
import { errorText, movieId } from '@/lib/tmdb';
import type { Group, Movie } from '@/lib/types';
import { useFeaturedInfo, useTrending } from '@/lib/useTmdb';
import { useApp } from '@/state/AppContext';

type Cat = 'tat_ca' | Group;

const CATS: { key: Cat; label: string }[] = [
  { key: 'tat_ca', label: S.khamPha.loc.tatCa },
  { key: 'phim_bo', label: S.khamPha.loc.phimBo },
  { key: 'hoat_hinh_3d', label: S.khamPha.loc.hoatHinh },
  { key: 'phim_le', label: S.khamPha.loc.phimLe },
];

// Thông tin tối thiểu từ featuredMovies.ts (dùng khi chưa lấy được từ TMDB)
function fromFeatured(f: FeaturedMovie): Movie {
  const id = movieId(f.loai === 'phim_bo' ? 'tv' : 'movie', f.tmdbId);
  return {
    id,
    tmdbId: f.tmdbId,
    title: f.ten,
    orig: '',
    en: '',
    year: f.nam,
    country: f.quocGia,
    genres: '',
    kind: f.loai,
    group: f.nhom,
    score: null,
    total: 0,
    overview: '',
    cast: '',
    color: '#2B3F73',
    ini: initials(f.ten).slice(0, 3),
  };
}

export default function KhamPha() {
  const app = useApp();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [cat, setCat] = useState<Cat>('tat_ca');
  const info = useFeaturedInfo();
  const trend = useTrending();

  const ok = (m: Movie) => cat === 'tat_ca' || m.group === cat;

  // Tên, năm, quốc gia, nhóm lọc lấy từ featuredMovies.ts (bạn tự ghi); poster, điểm lấy từ TMDB
  const featured = featuredMovies
    .map((f) => {
      const base = fromFeatured(f);
      const live = info[base.id];
      return live ? { ...live, title: f.ten, year: f.nam, country: f.quocGia, group: f.nhom } : base;
    })
    .filter(ok);
  const trending = (trend.data ?? []).filter(ok);

  const tileW = Math.floor((Math.min(width, 600) - 32 - 20) / 3);
  const meta = (m: Movie) => [m.year || '', m.country].filter(Boolean).join(' · ');
  const saved = (m: Movie) => (app.loggedIn && app.getItem(m.id) ? <SavedBadge /> : null);

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingTop: insets.top, paddingBottom: 24 }}>
      <View style={{ paddingTop: 20, paddingHorizontal: 20, paddingBottom: 4, gap: 4 }}>
        <Txt size={26} w="bold" style={{ letterSpacing: -0.5 }}>
          {S.khamPha.tieuDe}
        </Txt>
        <Txt size={13} color={colors.textSub}>
          {S.khamPha.phuDe}
        </Txt>
      </View>

      <ChipRow items={CATS} value={cat} onChange={setCat} style={{ paddingTop: 12, paddingBottom: 16 }} />

      <View style={{ gap: 10, paddingBottom: 20 }}>
        <SectionHead title={S.khamPha.goiY} sub={S.khamPha.goiYPhuDe} />
        {featured.length === 0 ? <Empty /> : null}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingHorizontal: 16 }}>
          {featured.map((m) => (
            <MovieTile key={m.id} movie={m} width={112} posterHeight={168} font={22} sub={meta(m)} badges={saved(m)} />
          ))}
        </ScrollView>
      </View>

      <View style={{ gap: 10 }}>
        <SectionHead title={S.khamPha.thinhHanh} sub={S.khamPha.thinhHanhPhuDe} />
        {trend.stale ? <StaleNote style={{ marginHorizontal: 16 }} /> : null}
        {trend.loading && !trend.data ? <Loading style={{ paddingHorizontal: 16 }} /> : null}
        {trend.error ? <ErrorBox text={errorText(trend.error)} onRetry={trend.retry} style={{ marginHorizontal: 16 }} /> : null}
        {trend.data && trending.length === 0 ? <Empty /> : null}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 10, rowGap: 16, paddingHorizontal: 16 }}>
          {trending.map((m) => (
            <MovieTile
              key={m.id}
              movie={m}
              width={tileW}
              sub={meta(m)}
              badges={
                <>
                  <ScoreBadge text={m.score != null ? fmtScore(m.score) : '—'} />
                  {saved(m)}
                </>
              }
            />
          ))}
        </View>
      </View>

      <Txt size={11} color={colors.textSub} style={{ textAlign: 'center', marginTop: 20, marginHorizontal: 16 }}>
        {S.chung.nguonTmdb}
      </Txt>
    </ScrollView>
  );
}

function SectionHead({ title, sub }: { title: string; sub: string }) {
  return (
    <View style={{ paddingHorizontal: 16, gap: 2 }}>
      <Txt size={17} w="bold">
        {title}
      </Txt>
      <Txt size={12} color={colors.textSub}>
        {sub}
      </Txt>
    </View>
  );
}

function Empty() {
  return (
    <Txt size={13} color={colors.textSub} style={{ paddingHorizontal: 16 }}>
      {S.khamPha.khongCoPhim}
    </Txt>
  );
}
