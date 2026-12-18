// Menu của nút "+": Ghi chú nhanh và Tự thêm phim. Chỉ có khi đã đăng nhập.

import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/Icon';
import { TAB_BAR_HEIGHT } from '@/components/TabBar';
import { Txt } from '@/components/ui';
import { S } from '@/constants/strings';
import { colors } from '@/constants/theme';
import { useApp } from '@/state/AppContext';

export function FabMenu() {
  const app = useApp();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  if (!app.loggedIn || !app.fabOpen) return null;
  const barH = TAB_BAR_HEIGHT + insets.bottom;

  return (
    <>
      <Pressable
        onPress={() => app.setFab(false)}
        accessibilityLabel={S.menuThem.dongMenu}
        style={[styles.backdrop, { bottom: barH }]}
      />
      <View style={[styles.menu, { bottom: barH + 12 }]} pointerEvents="box-none">
        <Item
          icon="note"
          label={S.menuThem.ghiChuNhanh}
          onPress={() => {
            app.setFab(false);
            router.push('/ghi-chu');
          }}
        />
        <Item
          icon="addMovie"
          label={S.menuThem.tuThemPhim}
          onPress={() => {
            app.setFab(false);
            router.push('/tu-them');
          }}
        />
      </View>
    </>
  );
}

function Item({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.item, { opacity: pressed ? 0.8 : 1 }]}
    >
      <Icon name={icon} size={20} color={colors.accent} />
      <Txt size={14} w="semibold">
        {label}
      </Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    backgroundColor: colors.overlayMenu,
  },
  menu: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    gap: 10,
  },
  item: {
    height: 48,
    paddingHorizontal: 18,
    borderRadius: 24,
    backgroundColor: colors.card2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
});
