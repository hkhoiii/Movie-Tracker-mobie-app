// Thanh điều hướng dưới cùng.
// Khách: 3 nút (Tài khoản · Khám phá · Tìm kiếm). Đã đăng nhập: 5 nút (Khám phá · Tìm kiếm · "+" · Tủ phim · Hồ sơ).

import type { BottomTabBarProps } from 'expo-router/tabs';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon, type IconName } from '@/components/Icon';
import { S } from '@/constants/strings';
import { colors } from '@/constants/theme';
import { useApp } from '@/state/AppContext';

export const TAB_BAR_HEIGHT = 64;

export function TabBar({ state, navigateToTab, insets }: BottomTabBarProps) {
  const app = useApp();
  const router = useRouter();
  const current = state.routes[state.index]?.name;
  const activeName = current === 'cai-dat' ? 'ho-so' : current;

  const go = (name: string) => {
    app.setFab(false);
    const r = state.routes.find((x) => x.name === name);
    if (r) navigateToTab(r.key);
  };

  const item = (name: string, icon: IconName, label: string, size = 26, sw = 1.75, fillWhenActive = false) => {
    const on = activeName === name;
    return (
      <Tab key={name} onPress={() => go(name)} label={label} on={on} narrow={app.loggedIn}>
        <Icon name={icon} size={size} strokeWidth={sw} color={on ? colors.accent : colors.textSub} filled={fillWhenActive && on} />
      </Tab>
    );
  };

  return (
    <View style={[styles.bar, { height: TAB_BAR_HEIGHT + insets.bottom, paddingBottom: insets.bottom }]}>
      {app.loggedIn ? (
        <>
          {item('index', 'explore', S.tab.khamPha, 26, 1.75, true)}
          {item('tim-kiem', 'search', S.tab.timKiem, 24, 2)}
          <Tab
            onPress={() => app.setFab(!app.fabOpen)}
            label={app.fabOpen ? S.tab.dongMenuThem : S.tab.them}
            on={false}
            bg={app.fabOpen ? colors.tabActive : 'transparent'}
            narrow
            expanded={app.fabOpen}
          >
            <View style={{ transform: [{ rotate: app.fabOpen ? '45deg' : '0deg' }] }}>
              <Icon name="plus" size={28} strokeWidth={2} color={colors.accent} />
            </View>
          </Tab>
          {item('tu-phim', 'shelf', S.tab.tuPhim)}
          {item('ho-so', 'profile', S.tab.hoSo, 26, 1.75, true)}
        </>
      ) : (
        <>
          <Tab
            onPress={() => {
              app.clearPending();
              router.push('/dang-nhap');
            }} label={S.tab.taiKhoan} on={false}>
            <Icon name="account" size={26} color={colors.textSub} />
          </Tab>
          {item('index', 'explore', S.tab.khamPha, 26, 1.75, true)}
          {item('tim-kiem', 'search', S.tab.timKiem, 24, 2)}
        </>
      )}
    </View>
  );
}

function Tab({
  children,
  onPress,
  label,
  on,
  bg,
  narrow,
  expanded,
}: {
  children: React.ReactNode;
  onPress: () => void;
  label: string;
  on: boolean;
  bg?: string;
  narrow?: boolean;
  expanded?: boolean;
}) {
  return (
    <View style={styles.cell}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ selected: on, expanded }}
        style={({ pressed }) => [
          styles.btn,
          { width: narrow ? 60 : 64, backgroundColor: bg ?? (on ? colors.tabActive : 'transparent'), opacity: pressed ? 0.7 : 1 },
        ]}
      >
        {children}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: colors.tabBar,
    borderTopWidth: 1,
    borderTopColor: colors.line2,
  },
  cell: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btn: {
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
