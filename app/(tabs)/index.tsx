// Màn Khám phá: nút lọc kéo ngang, hàng "Gợi ý của Movie Tracker" (danh sách chọn sẵn)
// và lưới 3 cột "Thịnh hành" (bản thử: dữ liệu mẫu; Bước 2.3 lấy từ TMDB).

import { useState } from 'react';
import { ScrollView, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MovieTile } from '@/components/MovieTile';
import { ChipRow, SavedBadge, ScoreBadge, Txt } from '@/components/ui';
import { featuredMovies } from '@/constants/featuredMovies';
import { S } from '@/constants/strings';
import { colors } from '@/constants/theme';
import { mockTrendingIds } from '@/data/mockMovies';
import { fmtScore } from '@/lib/format';
import type { Group, Movie } from '@/lib/types';
import { useApp } from '@/state/AppContext';

type Cat = 'tat_ca' | Group;

const CATS: { key: Cat; label: string }[] = [
  { key: 'tat_ca', label: S.khamPha.loc.tatCa },
  { key: 'phim_bo', label: S.khamPha.loc.phimBo },
  { key: 'hoat_hinh_3d', label: S.khamPha.loc.hoatHinh },
  { key: 'phim_le', label: S.khamPha.loc.phimLe },
];

export default function KhamPha() {
  const app = useApp();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [cat, setCat] = useState<Cat>('tat_ca');

  const ok = (m: Movie) => cat === 'tat_ca' || m.group === cat;
  const featured = featuredMovies
    .map((f) => app.getMovie(f.id))
    .filter((m): m is Movie => !!m && ok(m));
  const trending = mockTrendingIds.map((id) => app.getMovie(id)).filter((m): m is Movie => !!m && ok(m));

  const tileW = Math.floor((Math.min(width, 600) - 32 - 20) / 3);
  const meta = (m: Movie) => [m.year, m.country].filter(Boolean).join(' · ');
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
        {trending.length === 0 ? <Empty /> : null}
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
