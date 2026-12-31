// Màn Chi tiết phim.
// Khách: xem thông tin, bấm nút trạng thái thì hiện hộp mời đăng nhập.
// Đã đăng nhập: lưu một chạm với 4 trạng thái; khi đã lưu có thêm phần "Của tôi"
// (tiến độ tập, xem ở đâu, ghi chú, lịch nhắc, đánh giá, xóa khỏi tủ).

import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/Icon';
import { MovieTile } from '@/components/MovieTile';
import { BackHeader, Btn, Card, ErrorBox, Loading, Poster, ProgressBar, StaleNote, Stars, Toggle, Txt } from '@/components/ui';
import { S } from '@/constants/strings';
import { colors, fonts } from '@/constants/theme';
import { fmtNum, fmtScore, isValidTime } from '@/lib/format';
import { openUrl } from '@/lib/openUrl';
import { errorText, youtubeSearchUrl } from '@/lib/tmdb';
import type { Movie, ShelfItem, Status } from '@/lib/types';
import { useMovieDetail } from '@/lib/useTmdb';
import { totalOf, useApp } from '@/state/AppContext';

const STATUS_BTNS: { key: Status; label: string }[] = [
  { key: 'muon_xem', label: S.trangThai.muonXem },
  { key: 'dang_xem', label: S.trangThai.dangXem },
  { key: 'da_xem', label: S.trangThai.daXem },
  { key: 'bo_do', label: S.trangThai.boDo },
];

export default function ChiTietPhim() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const app = useApp();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  // Phim tự thêm không có trên TMDB nên không cần hỏi mạng
  const isManual = !id || id.startsWith('tu-them-');
  const detail = useMovieDetail(id, !isManual);
  // Trong lúc chờ TMDB, hiện ngay thông tin đã có trên máy (bản lưu trong tủ, hoặc từ danh sách vừa xem)
  const local = id ? app.getMovie(id) : undefined;
  const movie = detail.data?.movie ? { ...local, ...detail.data.movie } : local;

  if (!movie) {
    return (
      <View style={{ flex: 1 }}>
        <BackHeader title={S.chiTiet.tieuDe} />
        {detail.loading ? (
          <Loading style={{ padding: 20 }} />
        ) : detail.error ? (
          <ErrorBox text={errorText(detail.error)} onRetry={detail.retry} style={{ margin: 16 }} />
        ) : (
          <Txt size={14} color={colors.textSub} style={{ padding: 20 }}>
            {S.chiTiet.khongTimThay}
          </Txt>
        )}
      </View>
    );
  }

  const item = app.loggedIn ? app.getItem(movie.id) : null;
  const isSeries = movie.kind === 'phim_bo';
  const total = totalOf(movie, item);

  const similar = detail.data?.similar ?? [];

  const pickStatus = (k: Status) => (app.loggedIn ? app.setStatus(movie.id, k) : app.openInvite('save', movie.id, k));
  const trailer = detail.data?.trailerUrl ?? youtubeSearchUrl(movie);

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
      <BackHeader title={S.chiTiet.tieuDe} />
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 16, paddingBottom: 32 + insets.bottom, gap: 20 }}
        keyboardShouldPersistTaps="handled"
      >
        {detail.stale ? <StaleNote /> : null}
        {detail.error && !detail.data ? (
          <ErrorBox text={errorText(detail.error)} onRetry={detail.retry} />
        ) : null}
        <View style={{ flexDirection: 'row', gap: 16 }}>
          <Poster movie={movie} width={120} height={180} radius={10} font={28} />
          <View style={{ flex: 1, minWidth: 0, gap: 5 }}>
            <Txt size={21} w="bold" lh={1.25}>
              {movie.title}
            </Txt>
            <Txt size={13} color={colors.textSub}>
              {movie.orig || S.chiTiet.phimTuThem}
            </Txt>
            <Txt size={13} color={colors.textSoft}>
              {[movie.year, movie.country].filter(Boolean).join(' · ')}
            </Txt>
            {movie.genres ? (
              <Txt size={12} color={colors.textSub}>
                {movie.genres}
              </Txt>
            ) : null}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 2, flexWrap: 'wrap' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <Icon name="star" size={16} color={colors.amber} />
                <Txt size={14} w="bold">
                  {movie.score ? fmtScore(movie.score) : '—'}
                </Txt>
                <Txt size={12} w="medium" color={colors.textSub}>
                  {S.chiTiet.tmdb}
                </Txt>
              </View>
              <Txt size={13} color={colors.textSoft}>
                {isSeries ? (total ? S.chung.soTap(total) : S.chung.phimBo) : S.chung.phimLe}
              </Txt>
            </View>
            <View style={{ flex: 1 }} />
            <Btn
              label={S.chiTiet.xemTrailer}
              kind="soft"
              height={44}
              size={13}
              icon={<Icon name="play" size={16} color={colors.accent} />}
              style={{ alignSelf: 'flex-start', borderRadius: 10, paddingHorizontal: 14 }}
              onPress={() => openUrl(trailer)}
            />
          </View>
        </View>

        <View style={{ gap: 8 }}>
          <Txt size={13} w="semibold" color={colors.textSub}>
            {item ? S.chiTiet.trangThaiTrongTu : S.chiTiet.luuVaoTu}
          </Txt>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {STATUS_BTNS.map((b) => (
              <Toggle
                key={b.key}
                label={b.label}
                on={!!item && item.status === b.key}
                onPress={() => pickStatus(b.key)}
                size={12.5}
                style={{ flex: 1 }}
              />
            ))}
          </View>
        </View>

        <Txt size={14} lh={1.6} color={colors.textSoft}>
          {movie.overview || S.chiTiet.phimTuThemTomTat}
        </Txt>
        {movie.cast ? (
          <View style={{ gap: 4 }}>
            <Txt size={12} color={colors.textSub}>
              {S.chiTiet.dienVien}
            </Txt>
            <Txt size={14}>{movie.cast}</Txt>
          </View>
        ) : null}

        {item ? <MySection movie={movie} item={item} /> : null}

        {isManual || (!detail.loading && similar.length === 0) ? null : (
        <View style={{ gap: 12 }}>
          <Txt size={18} w="bold">
            {S.chiTiet.phimTuongTu}
          </Txt>
          {detail.loading && similar.length === 0 ? <Loading /> : null}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
            {similar.map((m) => (
              <MovieTile
                key={m.id}
                movie={m}
                width={96}
                posterHeight={144}
                font={18}
                titleSize={12}
                onPress={() => router.push({ pathname: '/phim/[id]', params: { id: m.id } })}
              />
            ))}
          </ScrollView>
        </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// ---------- Phần "Của tôi" (chỉ khi phim đã có trong tủ) ----------
function MySection({ movie, item }: { movie: Movie; item: ShelfItem }) {
  const app = useApp();
  const router = useRouter();
  const t = S.chiTiet;
  const total = totalOf(movie, item);

  const [epDraft, setEpDraft] = useState<string | null>(null);
  const [editTotal, setEditTotal] = useState(false);
  const [totalDraft, setTotalDraft] = useState(String(total));
  const [place, setPlace] = useState(item.place);
  const [link, setLink] = useState(item.link);
  const [note, setNote] = useState(item.note);
  const [time, setTime] = useState(item.reminderTime);
  const [timeErr, setTimeErr] = useState(false);

  const commitEp = () => {
    if (epDraft === null) return;
    const n = parseInt(epDraft, 10);
    if (!isNaN(n)) app.setEp(movie.id, n);
    setEpDraft(null);
  };
  const commitTotal = () => {
    const n = parseInt(totalDraft, 10);
    if (!isNaN(n) && n > 0) app.setFixTotal(movie.id, n);
    setEditTotal(false);
  };
  const commitTime = () => {
    if (isValidTime(time)) {
      const [h, m] = time.trim().split(':');
      const v = `${h.padStart(2, '0')}:${m}`;
      setTime(v);
      setTimeErr(false);
      if (v !== item.reminderTime) app.updateItem(movie.id, { reminderTime: v });
    } else {
      setTimeErr(true);
    }
  };
  const toggleDay = (d: string) => {
    const on = item.reminderDays.includes(d);
    const next = on ? item.reminderDays.filter((x) => x !== d) : [...item.reminderDays, d];
    app.updateItem(movie.id, { reminderDays: t.ngayTrongTuan.filter((x) => next.includes(x)) });
  };

  const totalNote = item.fixTotal
    ? t.daSuaSoTap(movie.total, item.fixTotal)
    : movie.manual
      ? t.phimTuThemSoTap
      : t.soTapTheoTmdb;

  return (
    <View style={{ gap: 12 }}>
      <Txt size={18} w="bold">
        {t.cuaToi}
      </Txt>

      {movie.manual ? (
        <Btn
          label={t.suaPhim}
          kind="ghost"
          height={40}
          size={13}
          color={colors.accent}
          style={{ alignSelf: 'flex-start', borderRadius: 10 }}
          onPress={() => router.push({ pathname: '/tu-them', params: { id: movie.id } })}
        />
      ) : null}

      {movie.kind === 'phim_bo' ? (
        <Card style={{ gap: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <Txt size={13} color={colors.textSub}>
              {t.tienDo}
            </Txt>
            <Txt size={14} color={colors.textSub}>
              <Txt size={18} w="bold">
                {item.ep}
              </Txt>{' '}
              / {total} {t.tap}
            </Txt>
          </View>
          <ProgressBar value={item.ep} total={total} height={8} />
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <SmallBtn label="−1" a11y={t.lui1Tap} onPress={() => app.setEp(movie.id, item.ep - 1)} />
            <TextInput
              value={epDraft ?? String(item.ep)}
              onChangeText={setEpDraft}
              onBlur={commitEp}
              onSubmitEditing={commitEp}
              keyboardType="number-pad"
              accessibilityLabel={t.tapDangXem}
              selectTextOnFocus
              style={[styles.input, { flex: 1, minWidth: 0, textAlign: 'center', fontFamily: fonts.semibold, fontSize: 16 }]}
            />
            <SmallBtn label="+1" a11y={t.them1Tap} primary onPress={() => app.plusEp(movie.id)} />
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <Txt size={12} lh={1.4} color={colors.textSub} style={{ flex: 1 }}>
              {totalNote}
            </Txt>
            <Btn
              label={t.suaSoTap}
              kind="ghost"
              height={36}
              size={13}
              color={colors.accent}
              style={{ borderRadius: 8, paddingHorizontal: 12 }}
              onPress={() => {
                setTotalDraft(String(total));
                setEditTotal(!editTotal);
              }}
            />
          </View>
          {editTotal ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Txt size={13} color={colors.textSoft} style={{ flex: 1 }}>
                {t.tongSoTapDung}
              </Txt>
              <TextInput
                value={totalDraft}
                onChangeText={setTotalDraft}
                onSubmitEditing={commitTotal}
                keyboardType="number-pad"
                accessibilityLabel={t.tongSoTapDung}
                autoFocus
                selectTextOnFocus
                style={[styles.input, { width: 88, textAlign: 'center', borderColor: colors.accent, fontFamily: fonts.semibold, fontSize: 16 }]}
              />
              <Btn label={t.xong} height={44} size={14} style={{ borderRadius: 10, paddingHorizontal: 14 }} onPress={commitTotal} />
            </View>
          ) : null}
        </Card>
      ) : null}

      <Card style={{ gap: 10 }}>
        <Label>{t.xemODau}</Label>
        <TextInput
          value={place}
          onChangeText={setPlace}
          onBlur={() => place !== item.place && app.updateItem(movie.id, { place: place.trim() })}
          placeholder={t.tenNoiXem}
          placeholderTextColor={colors.placeholder}
          accessibilityLabel={t.tenNoiXem}
          style={[styles.input, { fontSize: 14 }]}
        />
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TextInput
            value={link}
            onChangeText={setLink}
            onBlur={() => link !== item.link && app.updateItem(movie.id, { link: link.trim() })}
            placeholder={t.linkNoiXem}
            placeholderTextColor={colors.placeholder}
            accessibilityLabel={t.linkNoiXem}
            keyboardType="url"
            autoCapitalize="none"
            autoCorrect={false}
            style={[styles.input, { flex: 1, minWidth: 0, fontSize: 13, color: colors.textSoft }]}
          />
          <Btn
            label={t.mo}
            kind="soft"
            height={44}
            size={13}
            color={colors.accent}
            icon={<Icon name="link" size={16} color={colors.accent} strokeWidth={2} />}
            style={{ borderRadius: 10, paddingHorizontal: 12, gap: 6, opacity: link.trim() ? 1 : 0.5 }}
            onPress={() => link.trim() && openUrl(link.trim())}
          />
        </View>
      </Card>

      <Card style={{ gap: 10 }}>
        <Label>{t.ghiChu}</Label>
        <TextInput
          value={note}
          onChangeText={setNote}
          onBlur={() => note !== item.note && app.updateItem(movie.id, { note: note.trim() })}
          placeholder={t.ghiChuGoiY}
          placeholderTextColor={colors.placeholder}
          accessibilityLabel={t.ghiChu}
          multiline
          style={[styles.input, { minHeight: 68, paddingVertical: 10, fontSize: 14, textAlignVertical: 'top' }]}
        />
      </Card>

      <Card style={{ gap: 12 }}>
        <Label>{t.lichNhac}</Label>
        <View style={{ flexDirection: 'row', gap: 5 }}>
          {t.ngayTrongTuan.map((d) => (
            <Toggle
              key={d}
              label={d}
              on={item.reminderDays.includes(d)}
              onPress={() => toggleDay(d)}
              offBg={colors.bg}
              size={12}
              style={{ flex: 1 }}
            />
          ))}
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Txt size={14} style={{ flex: 1 }}>
            {t.gioNhac}
          </Txt>
          <TextInput
            value={time}
            onChangeText={setTime}
            onBlur={commitTime}
            onSubmitEditing={commitTime}
            placeholder="20:00"
            placeholderTextColor={colors.placeholder}
            accessibilityLabel={t.gioNhac}
            keyboardType="numbers-and-punctuation"
            maxLength={5}
            style={[styles.input, { width: 96, textAlign: 'center', fontSize: 15, borderColor: timeErr ? colors.red : colors.border }]}
          />
        </View>
        <Txt size={12} lh={1.4} color={timeErr ? colors.red : colors.textSub}>
          {timeErr
            ? t.gioSai
            : item.reminderDays.length
              ? t.nhacVao(item.reminderDays.join(', '), item.reminderTime)
              : t.chuaDatLich}
        </Txt>
      </Card>

      <Card style={{ gap: 10 }}>
        <Label>{t.danhGia}</Label>
        {item.rating > 0 ? (
          <>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Stars value={item.rating} size={22} gap={3} />
              <Txt size={14} w="semibold">
                {t.diemTrenNam(fmtNum(item.rating))}
              </Txt>
            </View>
            <Txt size={14} lh={1.55} color={colors.textSoft}>
              {item.review || t.chuaVietCamNhan}
            </Txt>
          </>
        ) : (
          <Txt size={13} lh={1.5} color={colors.textSoft}>
            {t.chuaDanhGia}
          </Txt>
        )}
        {/* Chỉ chấm điểm khi đã xem xong hoặc bỏ dở (đang xem / muốn xem thì chưa) */}
        {item.status === 'da_xem' || item.status === 'bo_do' ? (
          <Btn
            label={item.rating > 0 ? t.suaDanhGia : t.chamDiem}
            kind="ghost"
            height={40}
            size={13}
            color={colors.accent}
            style={{ alignSelf: 'flex-start', borderRadius: 10, paddingHorizontal: 14 }}
            onPress={() => app.openRating(movie.id)}
          />
        ) : null}
      </Card>

      <Btn label={t.xoaKhoiTu} kind="danger" height={44} size={14} onPress={() => app.removeFromShelf(movie.id)} />
    </View>
  );
}

function Label({ children }: { children: ReactNode }) {
  return (
    <Txt size={13} w="semibold" color={colors.textSub}>
      {children}
    </Txt>
  );
}

function SmallBtn({ label, a11y, onPress, primary }: { label: string; a11y: string; onPress: () => void; primary?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={a11y}
      style={({ pressed }) => [
        styles.small,
        primary ? { backgroundColor: colors.accent, borderColor: colors.accent } : null,
        { opacity: pressed ? 0.75 : 1 },
      ]}
    >
      <Txt size={16} w={primary ? 'bold' : 'semibold'} color={primary ? colors.onAccent : colors.text}>
        {label}
      </Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  input: {
    height: 44,
    paddingHorizontal: 12,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    color: colors.text,
    fontFamily: fonts.regular,
  },
  small: {
    width: 56,
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
