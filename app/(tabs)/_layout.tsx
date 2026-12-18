// Các tab chính và thanh điều hướng dưới cùng (tự vẽ theo thiết kế).
// Menu nút "+" nằm đè lên các tab, ngay phía trên thanh điều hướng.

import { Tabs } from 'expo-router';
import { useEffect } from 'react';
import { BackHandler, View } from 'react-native';

import { FabMenu } from '@/components/FabMenu';
import { TabBar } from '@/components/TabBar';
import { colors } from '@/constants/theme';
import { useApp } from '@/state/AppContext';

export default function TabsLayout() {
  const app = useApp();

  // Nút Back của Android: đang mở menu "+" thì chỉ đóng menu
  useEffect(() => {
    if (!app.fabOpen) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      app.setFab(false);
      return true;
    });
    return () => sub.remove();
  }, [app]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <Tabs
        tabBar={(props) => <TabBar {...props} />}
        backBehavior="history"
        screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.bg } }}
      >
        <Tabs.Screen name="index" />
        <Tabs.Screen name="tim-kiem" />
        <Tabs.Screen name="tu-phim" />
        <Tabs.Screen name="ho-so" />
        <Tabs.Screen name="cai-dat" options={{ href: null }} />
      </Tabs>
      <FabMenu />
    </View>
  );
}
