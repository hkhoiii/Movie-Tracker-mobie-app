// Các hộp thoại trượt lên từ đáy màn hình:
//  - Mời đăng nhập (khách bấm tính năng cần tài khoản)
//  - Chấm điểm (1–5 sao, có nửa sao, kèm cảm nhận)
//  - "Xem hết rồi!" (bấm +1 tới tập cuối)

import { useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { Icon, STAR_PATH } from '@/components/Icon';
import { Btn, Field, Txt } from '@/components/ui';
import { S } from '@/constants/strings';
import { colors } from '@/constants/theme';
import { fmtNum } from '@/lib/format';
import { totalOf, useApp } from '@/state/AppContext';

export function GlobalModals() {
  const app = useApp();
  const m = app.modal;
  return (
    <Modal
      visible={!!m}
      transparent
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={app.closeModal}
    >
      {m?.type === 'invite' ? <InviteSheet reason={m.reason} movieId={m.movieId} /> : null}
      {m?.type === 'rating' ? <RatingSheet key={m.movieId} movieId={m.movieId} /> : null}
      {m?.type === 'finish' ? <FinishSheet movieId={m.movieId} /> : null}
    </Modal>
  );
}

function Sheet({ children, label, padTop = 12 }: { children: ReactNode; label: string; padTop?: number }) {
  const app = useApp();
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
      <Pressable style={{ flex: 1, backgroundColor: colors.overlay }} onPress={app.closeModal} accessibilityLabel={S.chung.dong} />
      <View
        accessibilityViewIsModal
        accessibilityLabel={label}
        style={[styles.sheet, { paddingTop: padTop, paddingBottom: 24 + insets.bottom }]}
      >
        {children}
      </View>
    </KeyboardAvoidingView>
  );
}

function Handle() {
  return <View style={styles.handle} />;
}

function Benefit({ text }: { text: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <Icon name="check" size={16} color={colors.accent} strokeWidth={2.25} />
      <Txt size={13} color={colors.textSoft}>
        {text}
      </Txt>
    </View>
  );
}

function InviteSheet({ reason, movieId }: { reason: 'save' | 'add'; movieId?: string }) {
  const app = useApp();
  const router = useRouter();
  const movie = movieId ? app.getMovie(movieId) : undefined;
  const t = S.hopMoiDangNhap;
  const go = (mode: 'login' | 'register') => {
    app.acceptInvite(); // nhớ nút khách vừa bấm, đăng nhập xong sẽ tự áp dụng
    router.push({ pathname: '/dang-nhap', params: { mode } });
  };
  return (
    <Sheet label={reason === 'add' ? t.tieuDeTuThem : t.tieuDeLuu}>
      <Handle />
      <View style={styles.inviteIcon}>
        <Icon name="shelf" size={28} color={colors.accent} />
      </View>
      <View style={{ alignItems: 'center', gap: 8 }}>
        <Txt size={19} w="bold" style={{ textAlign: 'center' }}>
          {reason === 'add' ? t.tieuDeTuThem : t.tieuDeLuu}
        </Txt>
        <Txt size={14} lh={1.55} color={colors.textSoft} style={{ textAlign: 'center' }}>
          {reason === 'add' ? t.noiDungTuThem : t.noiDungLuu(movie?.title)}
        </Txt>
      </View>
      <View style={styles.benefits}>
        {t.loiIch.map((x) => (
          <Benefit key={x} text={x} />
        ))}
      </View>
      <Btn label={t.dangNhap} onPress={() => go('login')} />
      <View style={styles.row2}>
        <Btn label={t.taoTaiKhoan} kind="outline" height={44} size={14} style={{ flex: 1 }} onPress={() => go('register')} />
        <Btn label={t.deSau} kind="ghost" height={44} size={14} style={{ flex: 1 }} onPress={app.closeModal} />
      </View>
    </Sheet>
  );
}

function RatingSheet({ movieId }: { movieId: string }) {
  const app = useApp();
  const movie = app.getMovie(movieId);
  const item = app.getItem(movieId);
  const [val, setVal] = useState(item?.rating ?? 0);
  const [review, setReview] = useState(item?.review ?? '');
  const t = S.chamDiem;

  return (
    <Sheet label={t.cauHoi}>
      <Handle />
      <View style={{ alignItems: 'center', gap: 4 }}>
        <Txt size={18} w="bold" style={{ textAlign: 'center' }}>
          {t.cauHoi}
        </Txt>
        <Txt size={13} color={colors.textSub}>
          {movie?.title ?? ''}
        </Txt>
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 4 }}>
        {[1, 2, 3, 4, 5].map((i) => {
          const part = val >= i ? 1 : val >= i - 0.5 ? 0.5 : 0;
          return (
            <View key={i} style={{ width: 48, height: 48 }}>
              <View style={{ position: 'absolute', left: 2, top: 2 }}>
                <Svg width={44} height={44} viewBox="0 0 24 24">
                  <Path d={STAR_PATH} fill={colors.starEmptyBig} />
                </Svg>
              </View>
              <View style={{ position: 'absolute', left: 2, top: 2, width: 44 * part, height: 44, overflow: 'hidden' }}>
                <Svg width={44} height={44} viewBox="0 0 24 24">
                  <Path d={STAR_PATH} fill={colors.amber} />
                </Svg>
              </View>
              <Pressable
                onPress={() => setVal(i - 0.5)}
                accessibilityRole="button"
                accessibilityLabel={t.nuaSao(fmtNum(i - 0.5))}
                style={{ position: 'absolute', left: 0, top: 0, width: 24, height: 48 }}
              />
              <Pressable
                onPress={() => setVal(i)}
                accessibilityRole="button"
                accessibilityLabel={t.nuaSao(String(i))}
                style={{ position: 'absolute', left: 24, top: 0, width: 24, height: 48 }}
              />
            </View>
          );
        })}
      </View>
      <Txt size={14} w="semibold" style={{ textAlign: 'center' }}>
        {val ? t.diem(fmtNum(val)) : t.goiY}
      </Txt>
      <Field
        label={t.camNhan}
        value={review}
        onChangeText={setReview}
        placeholder={t.camNhanGoiY}
        multiline
        height={96}
        inputBg={colors.bg}
        style={{ fontSize: 14 }}
      />
      <View style={styles.row2}>
        <Btn label={S.chung.boQua} kind="ghost" style={{ flex: 1 }} onPress={app.closeModal} />
        <Btn label={S.chung.luu} style={{ flex: 1 }} onPress={() => app.saveRating(movieId, val, review.trim())} />
      </View>
    </Sheet>
  );
}

function FinishSheet({ movieId }: { movieId: string }) {
  const app = useApp();
  const movie = app.getMovie(movieId);
  const item = app.getItem(movieId);
  if (!movie) return null;
  const total = totalOf(movie, item);
  return (
    <Sheet label={S.xemHet.tieuDe} padTop={24}>
      <Txt size={18} w="bold">
        {S.xemHet.tieuDe}
      </Txt>
      <Txt size={14} lh={1.55} color={colors.textSoft}>
        {S.xemHet.noiDung(total, movie.title)}
      </Txt>
      <View style={styles.row2}>
        <Btn label={S.xemHet.chua} kind="ghost" style={{ flex: 1 }} onPress={app.closeModal} />
        <Btn
          label={S.xemHet.chuyen}
          size={14}
          style={{ flex: 1, paddingHorizontal: 4 }}
          onPress={() => app.setStatus(movieId, 'da_xem')}
        />
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  sheet: {
    backgroundColor: colors.card,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    gap: 16,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.dashed,
  },
  inviteIcon: {
    alignSelf: 'center',
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: colors.infoBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  benefits: {
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 14,
    backgroundColor: colors.bg,
    borderRadius: 12,
  },
  row2: {
    flexDirection: 'row',
    gap: 10,
  },
});
