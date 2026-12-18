// Khung ngoài cùng của app: nạp font Be Vietnam Pro, bật "bộ não" dữ liệu (AppProvider),
// xếp các màn phụ (Chi tiết phim, Ghi chú, Tự thêm, Đăng nhập) chồng lên các tab.

import {
  BeVietnamPro_400Regular,
  BeVietnamPro_500Medium,
  BeVietnamPro_600SemiBold,
  BeVietnamPro_700Bold,
  useFonts,
} from '@expo-google-fonts/be-vietnam-pro';
import { DarkTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { GlobalModals } from '@/components/Modals';
import { colors } from '@/constants/theme';
import { AppProvider } from '@/state/AppContext';

SplashScreen.preventAutoHideAsync();

const theme = {
  ...DarkTheme,
  colors: { ...DarkTheme.colors, background: colors.bg, card: colors.bg, text: colors.text, primary: colors.accent, border: colors.line },
};

export default function RootLayout() {
  const [loaded, error] = useFonts({
    BeVietnamPro_400Regular,
    BeVietnamPro_500Medium,
    BeVietnamPro_600SemiBold,
    BeVietnamPro_700Bold,
  });

  useEffect(() => {
    if (loaded || error) SplashScreen.hideAsync();
  }, [loaded, error]);

  if (!loaded && !error) return null;

  return (
    <ThemeProvider value={theme}>
      <AppProvider>
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="phim/[id]" />
          <Stack.Screen name="ghi-chu" />
          <Stack.Screen name="tu-them" />
          <Stack.Screen name="dang-nhap" />
        </Stack>
        <GlobalModals />
        <StatusBar style="light" />
      </AppProvider>
    </ThemeProvider>
  );
}
