// Màn Đăng nhập / Đăng ký bằng tài khoản Firebase (Email + mật khẩu).
// - Đăng ký: tên hiển thị, email, mật khẩu (ít nhất 6 ký tự), nhập lại mật khẩu.
// - Quên mật khẩu: Firebase gửi email có link đặt lại mật khẩu.
// - Xong thì quay lại đúng chỗ đang xem (ví dụ trang phim vừa bấm Lưu).
// Trước Bước 8 (chưa có cloud): ẩn nút Google và các câu nói về cloud.

import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/Icon';
import { BackHeader, Btn, Field, Toggle, Txt } from '@/components/ui';
import { DA_CO_CLOUD } from '@/constants/features';
import { S } from '@/constants/strings';
import { colors } from '@/constants/theme';
import { authErrorText } from '@/lib/auth';
import { useApp } from '@/state/AppContext';

export default function DangNhap() {
  const params = useLocalSearchParams<{ mode?: string }>();
  const app = useApp();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [mode, setMode] = useState<'login' | 'register'>(params.mode === 'register' ? 'register' : 'login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [forgotSent, setForgotSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const t = S.dangNhap;
  const v = S.taiKhoan;
  const isLogin = mode === 'login';

  const switchMode = (m: 'login' | 'register') => {
    setMode(m);
    setErr('');
    setForgotSent(false);
  };

  // Kiểm tra nhanh trước khi hỏi Firebase
  const check = (): string => {
    if (!isLogin && !name.trim()) return v.nhapTen;
    if (!email.trim()) return v.nhapEmail;
    if (!pw) return v.nhapMatKhau;
    if (!isLogin && pw.length < 6) return v.matKhauNgan;
    if (!isLogin && pw !== pw2) return v.matKhauKhongKhop;
    return '';
  };

  const submit = async () => {
    if (busy) return;
    const bad = check();
    setErr(bad);
    setForgotSent(false);
    if (bad) return;
    setBusy(true);
    try {
      if (isLogin) await app.login(email, pw);
      else await app.register(name, email, pw);
      // Quay lại đúng chỗ đang xem (ví dụ trang phim vừa bấm Lưu)
      if (router.canGoBack()) router.back();
      else router.replace('/');
    } catch (e) {
      setErr(authErrorText(e));
      setBusy(false);
    }
  };

  const forgot = async () => {
    if (busy) return;
    setForgotSent(false);
    if (!email.trim()) {
      setErr(v.nhapEmailDeLayLai);
      return;
    }
    setErr('');
    setBusy(true);
    try {
      await app.forgotPassword(email);
      setForgotSent(true);
    } catch (e) {
      setErr(authErrorText(e));
    }
    setBusy(false);
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
      <BackHeader border={false} />
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingTop: 4, paddingHorizontal: 24, paddingBottom: 24 + insets.bottom, gap: 16 }}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.logo}>
          <Icon name="shelf" size={30} strokeWidth={1.9} color={colors.onAccent} />
        </View>
        <View style={{ gap: 6 }}>
          <Txt size={26} w="bold" style={{ letterSpacing: -0.5 }}>
            {S.appName}
          </Txt>
          <Txt size={14} lh={1.5} color={colors.textSub}>
            {t.moTa + (DA_CO_CLOUD ? t.moTaCloud : '')}
          </Txt>
        </View>

        <View style={styles.seg}>
          <Toggle
            label={t.dangNhap}
            on={isLogin}
            onPress={() => switchMode('login')}
            height={40}
            radius={9}
            offBg="transparent"
            size={14}
            style={{ flex: 1, borderWidth: 0 }}
          />
          <Toggle
            label={t.dangKy}
            on={!isLogin}
            onPress={() => switchMode('register')}
            height={40}
            radius={9}
            offBg="transparent"
            size={14}
            style={{ flex: 1, borderWidth: 0 }}
          />
        </View>

        {!isLogin ? (
          <Field label={t.tenHienThi} value={name} onChangeText={setName} placeholder={t.tenHienThiGoiY} autoCapitalize="words" />
        ) : null}
        <Field
          label={t.email}
          value={email}
          onChangeText={setEmail}
          placeholder={t.emailGoiY}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
        />
        <Field label={t.matKhau} value={pw} onChangeText={setPw} placeholder={t.matKhauGoiY} secureTextEntry autoCapitalize="none" />
        {!isLogin ? (
          <Field label={t.nhapLaiMatKhau} value={pw2} onChangeText={setPw2} secureTextEntry autoCapitalize="none" />
        ) : null}
        {isLogin ? (
          <Btn
            label={t.quenMatKhau}
            kind="text"
            height={36}
            size={13}
            style={{ alignSelf: 'flex-end', marginTop: -8, paddingHorizontal: 0 }}
            onPress={forgot}
          />
        ) : null}
        {forgotSent && isLogin ? (
          <View style={styles.info}>
            <Txt size={13} lh={1.5} color={colors.infoText}>
              {t.daGuiLink} {t.daGuiLinkSpam}
            </Txt>
          </View>
        ) : null}

        {err ? (
          <View style={styles.err} accessibilityLiveRegion="polite">
            <Txt size={13} lh={1.5} color={colors.red}>
              {err}
            </Txt>
          </View>
        ) : null}

        <Btn label={busy ? t.dangXuLy : isLogin ? t.dangNhap : t.taoTaiKhoan} onPress={submit} disabled={busy} />

        {DA_CO_CLOUD ? (
          <>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={styles.hr} />
              <Txt size={12} color={colors.textSub}>
                {t.hoac}
              </Txt>
              <View style={styles.hr} />
            </View>
            <Btn
              label={t.google}
              kind="light"
              onPress={submit}
              icon={
                <View style={styles.g}>
                  <Txt size={12} w="bold" color={colors.googleText}>
                    G
                  </Txt>
                </View>
              }
            />
            <Txt size={12} lh={1.5} color={colors.textSub} style={{ textAlign: 'center' }}>
              {t.nhieuMay}
            </Txt>
          </>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  logo: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  seg: {
    flexDirection: 'row',
    gap: 4,
    padding: 4,
    backgroundColor: colors.card,
    borderRadius: 12,
  },
  info: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: colors.infoBg,
  },
  err: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.redBorder,
  },
  hr: {
    flex: 1,
    height: 1,
    backgroundColor: colors.borderSoft,
  },
  g: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.googleText,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
