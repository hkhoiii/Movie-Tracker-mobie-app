// Màn Tủ phim (chỉ khi đã đăng nhập): 5 nút lọc kéo ngang
// Đang xem · Muốn xem · Đã xem · Bỏ dở · Ghi chú.
// Mục Đang xem có thanh tiến độ và nút "+1 tập".

import { Redirect, useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/Icon';
import { ChipRow, Poster, ProgressBar, ScreenTitle, Stars, SyncStatus, Txt } from '@/components/ui';
import { S } from '@/constants/strings';
import { colors } from '@/constants/theme';
import { fmtDate, fmtNum } from '@/lib/format';
import { openUrl } from '@/lib/openUrl';
import type { Movie, ShelfFilter, ShelfItem } from '@/lib/types';
import { totalOf, useApp } from '@/state/AppContext';

const FILTERS: { key: ShelfFilter; label: string }[] = [
  { key: 'dang_xem', label: S.tuPhim.loc.dangXem },
  { key: 'muon_xem', label: S.tuPhim.loc.muonXem },
  { key: 'da_xem', label: S.tuPhim.loc.daXem },
  { key: 'bo_do', label: S.tuPhim.loc.boDo },
  { key: 'ghi_chu', label: S.tuPhim.loc.ghiChu },
];

export default function TuPhim() {
  const app = useApp();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  if (!app.authReady) return null; // đang đọc phiên đăng nhập lúc mở app
  if (!app.loggedIn) return <Redirect href="/" />;

  const f = app.shelfFilter;
  const items = app.shelfItems
    .filter((i) => i.status === f)
    .map((i) => ({ item: i, movie: app.getMovie(i.movieId) }))
    .filter((x): x is { item: ShelfItem; movie: Movie } => !!x.movie)
    .sort((a, b) => Number(b.item.isNew) - Number(a.item.isNew) || b.item.updatedAt - a.item.updatedAt);

  const chips = FILTERS.map((c) => ({
    ...c,
    count: c.key === 'ghi_chu' ? app.notes.length : app.shelfItems.filter((i) => i.status === c.key).length,
  }));

  return (
    <View style={{ flex: 1, paddingTop: insets.top }}>
      <ScreenTitle right={<SyncStatus short />}>{S.tuPhim.tieuDe}</ScreenTitle>
      <ChipRow items={chips} value={f} onChange={app.setShelfFilter} style={{ paddingBottom: 16 }} />

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24, gap: 10 }}>
        {f === 'ghi_chu' ? (
          <>
            <Txt size={13} lh={1.5} color={colors.textSub} style={{ marginHorizontal: 4, marginBottom: 4 }}>
              {S.tuPhim.ghiChuGoiY}
            </Txt>
            {app.notes.map((n) => (
              <Pressable
                key={n.id}
                onPress={() => router.push({ pathname: '/ghi-chu', params: { id: n.id } })}
                accessibilityRole="button"
                style={({ pressed }) => [styles.note, { opacity: pressed ? 0.85 : 1 }]}
              >
                <View style={{ marginTop: 2 }}>
                  <Icon name="note" size={22} color={colors.accent} />
                </View>
                <View style={{ flex: 1, minWidth: 0, gap: 6 }}>
                  <Txt size={14} lh={1.45}>
                    {n.text}
                  </Txt>
                  {n.link ? (
                    <Pressable onPress={() => openUrl(n.link)} accessibilityRole="link" hitSlop={6}>
                      <Txt size={12} color={colors.accent} numberOfLines={1} style={{ textDecorationLine: 'underline' }}>
                        {n.link}
                      </Txt>
                    </Pressable>
                  ) : null}
                  <Txt size={12} color={colors.textSub}>
                    {S.ghiChu.taoNgay(fmtDate(n.createdAt))}
                  </Txt>
                </View>
              </Pressable>
            ))}
          </>
        ) : (
          <>
            {items.map(({ item, movie }) => (
              <ShelfCard key={movie.id} item={item} movie={movie} />
            ))}
            {items.length === 0 ? (
              <Txt size={14} color={colors.textSub} style={{ textAlign: 'center', marginVertical: 24, marginHorizontal: 4 }}>
                {S.tuPhim.trong}
              </Txt>
            ) : null}
          </>
        )}
      </ScrollView>
    </View>
  );
}

function ShelfCard({ item, movie }: { item: ShelfItem; movie: Movie }) {
  const app = useApp();
  const router = useRouter();
  const total = totalOf(movie, item);
  const open = () => router.push({ pathname: '/phim/[id]', params: { id: movie.id } });
  const meta = [movie.kind === 'phim_bo' ? S.chung.phimBo : S.chung.phimLe, movie.manual ? '' : movie.year].filter(Boolean).join(' · ');
  const showProgress = item.status === 'dang_xem' && movie.kind === 'phim_bo';
  const rated = (item.status === 'da_xem' || item.status === 'bo_do') && item.rating > 0;

  return (
    <View style={styles.card}>
      <Pressable onPress={open} accessibilityRole="button" accessibilityLabel={S.tuPhim.moPhim(movie.title)}>
        <Poster movie={movie} width={64} height={96} font={17} />
      </Pressable>
      <View style={{ flex: 1, minWidth: 0, gap: 8 }}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
          <Pressable onPress={open} style={{ flex: 1, minWidth: 0 }} accessibilityRole="button">
            <Txt size={15} w="semibold" lh={1.3}>
              {movie.title}
            </Txt>
            <Txt size={12} color={colors.textSub} style={{ marginTop: 2 }}>
              {meta}
            </Txt>
          </Pressable>
          {item.isNew && item.status === 'dang_xem' ? (
            <View style={styles.newBadge}>
              <Txt size={11} w="bold" color={colors.onAmber}>
                {S.tuPhim.tapMoi}
              </Txt>
            </View>
          ) : null}
        </View>

        {showProgress ? (
          <View style={{ marginTop: 'auto', flexDirection: 'row', alignItems: 'flex-end', gap: 10 }}>
            <View style={{ flex: 1, gap: 6 }}>
              <Txt size={13} color={colors.textSub}>
                <Txt size={15} w="bold">
                  {item.ep}
                </Txt>
                /{total}
              </Txt>
              <ProgressBar value={item.ep} total={total} />
            </View>
            <Pressable
              onPress={() => app.plusEp(movie.id)}
              accessibilityRole="button"
              style={({ pressed }) => [styles.plus, { opacity: pressed ? 0.8 : 1 }]}
            >
              <Txt size={14} w="bold" color={colors.onAccent}>
                {S.tuPhim.them1Tap}
              </Txt>
            </Pressable>
          </View>
        ) : null}

        {item.status === 'muon_xem' && item.note ? (
          <Txt size={12} lh={1.4} color={colors.textSub} numberOfLines={3}>
            “{item.note}”
          </Txt>
        ) : null}

        {rated ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Stars value={item.rating} />
            <Txt size={12} color={colors.textSoft}>
              {S.chung.sao(fmtNum(item.rating))}
            </Txt>
          </View>
        ) : null}

        {item.status === 'bo_do' ? (
          <Txt size={12} color={colors.textSub}>
            {movie.kind === 'phim_bo' ? S.tuPhim.dungOTap(item.ep, total) : S.tuPhim.boDoPhimLe}
          </Txt>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    gap: 12,
    padding: 12,
    backgroundColor: colors.card,
    borderRadius: 14,
  },
  newBadge: {
    backgroundColor: colors.amber,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  plus: {
    height: 44,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  note: {
    flexDirection: 'row',
    gap: 12,
    padding: 14,
    backgroundColor: colors.card,
    borderRadius: 14,
  },
});
