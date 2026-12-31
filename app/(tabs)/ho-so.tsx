// Màn Hồ sơ (chỉ khi đã đăng nhập): tên, ảnh chữ cái đầu, thống kê năm,
// Phim tâm đắc (đã xem, từ 4,5 sao) và Nhật ký (phim xem xong / bỏ dở, mới nhất trước).
// Bánh răng góc trái mở Cài đặt.

import { Redirect, useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/Icon';
import { MovieTile } from '@/components/MovieTile';
import { Avatar, IconBtn, Poster, SectionLabel, Stars, SyncStatus, Txt } from '@/components/ui';
import { S } from '@/constants/strings';
import { colors } from '@/constants/theme';
import { fmtNum } from '@/lib/format';
import type { Movie, ShelfItem } from '@/lib/types';
import { useApp } from '@/state/AppContext';

export default function HoSo() {
  const app = useApp();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  if (!app.authReady) return null; // đang đọc phiên đăng nhập lúc mở app
  if (!app.loggedIn || !app.account) return <Redirect href="/" />;
  const acc = app.account;

  const year = new Date().getFullYear();
  const withMovie = app.shelfItems
    .map((item) => ({ item, movie: app.getMovie(item.movieId) }))
    .filter((x): x is { item: ShelfItem; movie: Movie } => !!x.movie);

  const films = withMovie.filter((x) => x.item.status === 'da_xem' && x.item.finishedAt?.startsWith(String(year))).length;
  // Tập đã xem năm nay: cộng số tập của các phim bộ bạn có xem / sửa trong năm nay
  const yearStart = new Date(year, 0, 1).getTime();
  const eps = withMovie
    .filter((x) => x.movie.kind === 'phim_bo' && x.item.updatedAt >= yearStart)
    .reduce((sum, x) => sum + x.item.ep, 0);

  const favorites = withMovie
    .filter((x) => x.item.status === 'da_xem' && x.item.rating >= 4.5)
    .sort((a, b) => b.item.rating - a.item.rating || (b.item.finishedAt ?? '').localeCompare(a.item.finishedAt ?? ''))
    .slice(0, 4);

  const diary = withMovie
    .filter((x) => (x.item.status === 'da_xem' || x.item.status === 'bo_do') && x.item.finishedAt)
    // Mới nhất lên trên; cùng ngày thì phim vừa sửa / vừa chấm lên trên
    .sort((a, b) => (b.item.finishedAt ?? '').localeCompare(a.item.finishedAt ?? '') || b.item.updatedAt - a.item.updatedAt);

  const favW = Math.floor((Math.min(width, 600) - 32 - 30) / 4);

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingTop: insets.top, paddingBottom: 16 }}>
      <View style={{ paddingTop: 12, paddingHorizontal: 16, paddingBottom: 16, gap: 16 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginLeft: -8 }}>
          <IconBtn onPress={() => router.navigate('/cai-dat')} label={S.hoSo.caiDat}>
            <Icon name="gear" size={24} color={colors.text} />
          </IconBtn>
          <Txt size={22} w="bold" style={{ letterSpacing: -0.2, flex: 1 }} numberOfLines={1}>
            {acc.name}
          </Txt>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <Avatar name={acc.name} />
          <View style={{ gap: 4, flex: 1 }}>
            <Txt size={14} color={colors.textSoft} numberOfLines={1}>
              {acc.email}
            </Txt>
            <SyncStatus />
          </View>
        </View>
      </View>

      <View style={{ flexDirection: 'row', gap: 10, paddingHorizontal: 16, paddingBottom: 20 }}>
        <Stat label={S.hoSo.phimDaXemNam(year)} value={films} />
        <Stat label={S.hoSo.tapDaXemNam(year)} value={eps} />
      </View>

      <View style={{ gap: 12, paddingHorizontal: 16, paddingBottom: 24 }}>
        <SectionLabel style={{ marginHorizontal: 4 }}>{S.hoSo.phimTamDac}</SectionLabel>
        {favorites.length ? (
          <View style={{ flexDirection: 'row', gap: 10 }}>
            {favorites.map(({ movie, item }) => (
              <MovieTile
                key={movie.id}
                movie={movie}
                width={favW}
                font={15}
                titleSize={12}
                sub={
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
                    <Icon name="star" size={11} color={colors.amber} />
                    <Txt size={11} color={colors.amber}>
                      {S.chung.sao(fmtNum(item.rating))}
                    </Txt>
                  </View>
                }
              />
            ))}
          </View>
        ) : (
          <Txt size={13} lh={1.5} color={colors.textSub} style={{ marginHorizontal: 4 }}>
            {S.hoSo.chuaCoPhimTamDac}
          </Txt>
        )}
      </View>

      <SectionLabel style={{ marginHorizontal: 20, marginBottom: 4 }}>{S.hoSo.nhatKy}</SectionLabel>
      {diary.length === 0 ? (
        <Txt size={13} lh={1.5} color={colors.textSub} style={{ marginHorizontal: 20, marginTop: 8 }}>
          {S.hoSo.chuaCoNhatKy}
        </Txt>
      ) : null}
      {diary.map(({ movie, item }) => {
        const fin = item.finishedAt ?? '';
        return (
          <Pressable
            key={movie.id}
            onPress={() => router.push({ pathname: '/phim/[id]', params: { id: movie.id } })}
            accessibilityRole="button"
            style={({ pressed }) => [styles.diary, { backgroundColor: pressed ? colors.card : 'transparent' }]}
          >
            <View style={{ width: 34, alignItems: 'center' }}>
              <Txt size={22} w="bold" lh={1.1}>
                {String(parseInt(fin.slice(8, 10), 10))}
              </Txt>
              <Txt size={11} color={colors.textSub}>
                {S.hoSo.thang[parseInt(fin.slice(5, 7), 10) - 1]}
              </Txt>
            </View>
            <Poster movie={movie} width={44} height={66} radius={5} font={12} />
            <View style={{ flex: 1, minWidth: 0, gap: 5 }}>
              <Txt size={15} w="semibold">
                {movie.title}
              </Txt>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <Stars value={item.rating} />
                <Txt size={12} color={colors.textSoft}>
                  {item.rating ? S.chung.sao(fmtNum(item.rating)) : S.hoSo.chuaCham}
                </Txt>
                {item.status === 'bo_do' ? (
                  <View style={styles.dropped}>
                    <Txt size={11} w="semibold" color={colors.droppedText}>
                      {S.hoSo.boDo}
                    </Txt>
                  </View>
                ) : null}
              </View>
              {item.review ? (
                <Txt size={13} lh={1.5} color={colors.textSoft} numberOfLines={2}>
                  {item.review}
                </Txt>
              ) : null}
            </View>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.stat}>
      <Txt size={12} color={colors.textSub}>
        {label}
      </Txt>
      <Txt size={30} w="bold" color={colors.accent}>
        {value}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  stat: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
    gap: 4,
  },
  diary: {
    flexDirection: 'row',
    gap: 14,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  dropped: {
    borderWidth: 1,
    borderColor: colors.droppedBorder,
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
});
