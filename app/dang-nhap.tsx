// Màn Đăng nhập / Đăng ký (giả lập ở bản thử giao diện: bấm nút là vào ngay).
// - Đăng nhập: vào tài khoản mẫu "Phương Linh" (hoặc tài khoản đã đăng ký trước đó cùng email).
// - Đăng ký: tạo tài khoản mới, tủ phim trống.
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
  const t = S.dangNhap;
  const isLogin = mode === 'login';

  const submit = () => {
    if (isLogin) app.login(email);
    else app.register(name, email, t.tenMacDinh);
    // Quay lại đúng chỗ đang xem (ví dụ trang phim vừa bấm Lưu)
    if (router.canGoBack()) router.back();
    else router.replace('/');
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
            onPress={() => setMode('login')}
            height={40}
            radius={9}
            offBg="transparent"
            size={14}
            style={{ flex: 1, borderWidth: 0 }}
          />
          <Toggle
            label={t.dangKy}
            on={!isLogin}
            onPress={() => {
              setMode('register');
              setForgotSent(false);
            }}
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
            onPress={() => setForgotSent(true)}
          />
        ) : null}
        {forgotSent && isLogin ? (
          <View style={styles.info}>
            <Txt size={13} lh={1.5} color={colors.infoText}>
              {t.daGuiLink}
            </Txt>
          </View>
        ) : null}

        <Btn label={isLogin ? t.dangNhap : t.taoTaiKhoan} onPress={submit} />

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

        <Txt size={12} lh={1.5} color={colors.textSub} style={{ textAlign: 'center' }}>
          {t.giaLap}
        </Txt>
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
