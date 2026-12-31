// Màn Cài đặt (mở từ bánh răng ở Hồ sơ): 2 công tắc thông báo / chạy ngầm,
// thông tin tài khoản và nút Đăng xuất, giới thiệu app và ghi nguồn TMDB.

import { Redirect, useRouter } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/Icon';
import { Avatar, Btn, Card, IconBtn, SectionLabel, Switch, SyncStatus, Txt } from '@/components/ui';
import { S } from '@/constants/strings';
import { colors } from '@/constants/theme';
import { useApp } from '@/state/AppContext';

export default function CaiDat() {
  const app = useApp();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  if (!app.authReady) return null; // đang đọc phiên đăng nhập lúc mở app
  if (!app.loggedIn || !app.account) return <Redirect href="/" />;
  const acc = app.account;
  const t = S.caiDat;

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingTop: insets.top, paddingBottom: 24, gap: 22 }}>
      <View style={{ paddingTop: 12, paddingRight: 16, paddingLeft: 8, flexDirection: 'row', alignItems: 'center', gap: 4 }}>
        <IconBtn onPress={() => router.navigate('/ho-so')} label={t.quayLaiHoSo}>
          <Icon name="back" color={colors.text} strokeWidth={2} />
        </IconBtn>
        <Txt size={22} w="bold">
          {t.tieuDe}
        </Txt>
      </View>

      <View style={{ paddingHorizontal: 16, gap: 8 }}>
        <SectionLabel style={{ marginHorizontal: 4 }}>{t.thongBao}</SectionLabel>
        <View style={{ backgroundColor: colors.card, borderRadius: 14 }}>
          <Row
            title={t.thongBaoTapMoi}
            desc={t.thongBaoTapMoiMoTa}
            value={acc.settings.notifOn}
            onChange={(v) => app.setSetting('notifOn', v)}
            border
          />
          <Row title={t.chayNgam} desc={t.chayNgamMoTa} value={acc.settings.bgOn} onChange={(v) => app.setSetting('bgOn', v)} />
        </View>
      </View>

      <View style={{ paddingHorizontal: 16, gap: 8 }}>
        <SectionLabel style={{ marginHorizontal: 4 }}>{t.taiKhoan}</SectionLabel>
        <Card style={{ gap: 14 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Avatar name={acc.name} size={44} />
            <View style={{ gap: 3, flex: 1 }}>
              <Txt size={15} w="semibold">
                {acc.name}
              </Txt>
              <Txt size={13} color={colors.textSoft}>
                {acc.email}
              </Txt>
              <SyncStatus />
            </View>
          </View>
          <Btn
            label={t.dangXuat}
            kind="ghost"
            height={44}
            size={14}
            onPress={() => {
              app.logout();
              router.navigate('/');
            }}
          />
        </Card>
      </View>

      <View style={{ paddingHorizontal: 16, gap: 8 }}>
        <SectionLabel style={{ marginHorizontal: 4 }}>{t.gioiThieu}</SectionLabel>
        <Card style={{ gap: 10 }}>
          <Txt size={15} w="semibold">
            {S.appName}{' '}
            <Txt size={13} color={colors.textSub}>
              {t.phienBan}
            </Txt>
          </Txt>
          <Txt size={13} lh={1.55} color={colors.textSoft}>
            {t.moTaApp}
          </Txt>
          <Txt size={12} lh={1.55} color={colors.textSub}>
            {t.tmdb}
          </Txt>
        </Card>
      </View>
    </ScrollView>
  );
}

function Row({
  title,
  desc,
  value,
  onChange,
  border,
}: {
  title: string;
  desc: string;
  value: boolean;
  onChange: (v: boolean) => void;
  border?: boolean;
}) {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingVertical: 14,
        paddingHorizontal: 16,
        borderBottomWidth: border ? 1 : 0,
        borderBottomColor: colors.line2,
      }}
    >
      <View style={{ flex: 1, gap: 3 }}>
        <Txt size={15} w="medium">
          {title}
        </Txt>
        <Txt size={12} lh={1.4} color={colors.textSub}>
          {desc}
        </Txt>
      </View>
      <Switch value={value} onChange={onChange} label={title} />
    </View>
  );
}
