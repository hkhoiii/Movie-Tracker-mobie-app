// Màn Tự thêm phim (phim không có trên TMDB): chọn ảnh poster từ máy, tên, loại phim,
// tổng số tập, ghi chú. Lưu xong phim vào tủ ở mục Muốn xem.
// Mở với ?id=… để sửa lại phim tự thêm đã có.

import * as ImagePicker from 'expo-image-picker';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/Icon';
import { BackHeader, Btn, Field, Poster, Toggle, Txt } from '@/components/ui';
import { S } from '@/constants/strings';
import { colors } from '@/constants/theme';
import { initials } from '@/lib/format';
import { dropPoster, keepPoster } from '@/lib/posterFiles';
import type { Kind } from '@/lib/types';
import { useApp } from '@/state/AppContext';

export default function TuThem() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const app = useApp();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const editing = id ? app.getMovie(id) : undefined;
  const t = S.tuThem;

  const [title, setTitle] = useState(editing?.title ?? '');
  const [kind, setKind] = useState<Kind>(editing?.kind ?? 'phim_bo');
  const [total, setTotal] = useState(editing && editing.kind === 'phim_bo' ? String(editing.total) : '');
  const [note, setNote] = useState(editing ? (app.getItem(editing.id)?.note ?? '') : '');
  const [posterUri, setPosterUri] = useState<string | undefined>(editing?.posterUri);
  const [saving, setSaving] = useState(false);

  if (!app.authReady) return null; // đang đọc phiên đăng nhập lúc mở app

  if (!app.loggedIn) return <Redirect href="/" />;

  const pickImage = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(t.canQuyenAnh);
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [2, 3],
      quality: 0.7,
    });
    if (!res.canceled && res.assets[0]) setPosterUri(res.assets[0].uri);
  };

  const save = async () => {
    if (saving) return; // tránh bấm Lưu hai lần thành hai phim
    setSaving(true);
    // Ảnh mới chọn thì chép vào thư mục riêng của app; ảnh cũ bị thay thì xóa đi
    let kept = posterUri;
    if (posterUri && posterUri !== editing?.posterUri) {
      kept = await keepPoster(posterUri);
      if (editing?.posterUri) dropPoster(editing.posterUri);
    }
    const input = {
      title: title.trim() || t.chuaDatTen,
      kind,
      total: parseInt(total, 10) || 1,
      note,
      posterUri: kept,
    };
    if (editing) {
      app.updateCustomMovie(editing.id, input);
      router.back();
    } else {
      app.addCustomMovie(input);
      router.dismissTo('/tu-phim');
    }
  };

  const shownTitle = title.trim() || t.chuaDatTen;

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
      <BackHeader title={editing ? t.tieuDeSua : t.tieuDe} />
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingVertical: 20, paddingHorizontal: 16, paddingBottom: 20 + insets.bottom, gap: 18 }}
        keyboardShouldPersistTaps="handled"
      >
        <Txt size={13} lh={1.5} color={colors.textSub}>
          {t.moTa}
        </Txt>
        <View style={{ flexDirection: 'row', gap: 14 }}>
          <Pressable onPress={pickImage} accessibilityRole="button" accessibilityLabel={posterUri ? t.doiAnh : t.chonAnh}>
            {posterUri ? (
              <View style={{ gap: 6, alignItems: 'center' }}>
                <Poster movie={{ color: '#3A4060', ini: initials(shownTitle), posterUri }} width={104} height={156} radius={10} />
                <Txt size={12} w="semibold" color={colors.accent}>
                  {t.doiAnh}
                </Txt>
              </View>
            ) : (
              <View style={styles.pick}>
                <Icon name="image" size={26} color={colors.accent} />
                <Txt size={12} w="semibold" color={colors.textSoft} style={{ textAlign: 'center' }}>
                  {t.chonAnh}
                </Txt>
              </View>
            )}
          </Pressable>
          <View style={{ flex: 1, minWidth: 0, gap: 14 }}>
            <Field label={t.tenPhim} value={title} onChangeText={setTitle} placeholder={t.tenPhimGoiY} />
            <View style={{ gap: 8 }}>
              <Txt size={13} w="semibold" color={colors.textSoft}>
                {t.loaiPhim}
              </Txt>
              <View style={{ flexDirection: 'row', gap: 6 }}>
                <Toggle label={S.chung.phimLe} on={kind === 'phim_le'} onPress={() => setKind('phim_le')} style={{ flex: 1 }} />
                <Toggle label={S.chung.phimBo} on={kind === 'phim_bo'} onPress={() => setKind('phim_bo')} style={{ flex: 1 }} />
              </View>
            </View>
          </View>
        </View>
        {kind === 'phim_bo' ? (
          <Field
            label={t.tongSoTap}
            value={total}
            onChangeText={(v) => setTotal(v.replace(/[^0-9]/g, ''))}
            placeholder={t.tongSoTapGoiY}
            keyboardType="number-pad"
          />
        ) : null}
        <Field label={t.ghiChu} value={note} onChangeText={setNote} placeholder={t.ghiChuGoiY} multiline height={96} />
        <Btn label={editing ? t.luuSua : t.luu} onPress={save} disabled={saving} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  pick: {
    width: 104,
    height: 156,
    borderRadius: 10,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.dashedPoster,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 8,
  },
});
