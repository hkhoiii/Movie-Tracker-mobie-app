// Màn Ghi chú nhanh: tạo mới (từ nút "+") hoặc mở lại ghi chú cũ (từ Tủ phim → Ghi chú).
// Ghi chú cũ có thêm "Tìm và gắn phim" và "Xóa ghi chú".

import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/Icon';
import { BackHeader, Btn, Field, Txt } from '@/components/ui';
import { S } from '@/constants/strings';
import { colors } from '@/constants/theme';
import { fmtDate } from '@/lib/format';
import { openUrl } from '@/lib/openUrl';
import { useApp } from '@/state/AppContext';

export default function GhiChu() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const app = useApp();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const note = id ? app.notes.find((n) => n.id === id) : undefined;
  const [text, setText] = useState(note?.text ?? '');
  const [link, setLink] = useState(note?.link ?? '');
  const t = S.ghiChu;

  if (!app.authReady) return null; // đang đọc phiên đăng nhập lúc mở app

  if (!app.loggedIn) return <Redirect href="/" />;

  const toNotes = () => router.dismissTo('/tu-phim');

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
      <BackHeader title={note ? t.tieuDe : t.tieuDeMoi} />
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingVertical: 20, paddingHorizontal: 16, paddingBottom: 20 + insets.bottom, gap: 16 }}
        keyboardShouldPersistTaps="handled"
      >
        <Txt size={13} lh={1.5} color={colors.textSub}>
          {note ? t.goiYCu(fmtDate(note.createdAt)) : t.goiYMoi}
        </Txt>
        <Field label={t.moTa} value={text} onChangeText={setText} placeholder={t.moTaGoiY} multiline height={128} />
        <Field
          label={t.link}
          value={link}
          onChangeText={setLink}
          placeholder={t.linkGoiY}
          keyboardType="url"
          autoCapitalize="none"
          autoCorrect={false}
          style={{ fontSize: 14 }}
        />
        {link.trim() ? (
          <Btn
            label={t.moLink}
            kind="text"
            height={36}
            size={13}
            icon={<Icon name="link" size={16} color={colors.accent} />}
            style={{ alignSelf: 'flex-start', marginTop: -8, paddingHorizontal: 0 }}
            onPress={() => openUrl(link)}
          />
        ) : null}
        <Btn
          label={t.luu}
          onPress={() => {
            // Ghi chú mới mà để trống cả hai ô thì không lưu
            if (note || text.trim() || link.trim()) app.saveNote(note?.id ?? null, text, link, t.chuaCoMoTa);
            toNotes();
          }}
        />
        {note ? (
          <View style={{ gap: 10, paddingTop: 4, borderTopWidth: 1, borderTopColor: colors.line }}>
            <Txt size={13} lh={1.5} color={colors.textSub} style={{ marginTop: 8 }}>
              {t.daBietTen}
            </Txt>
            <Btn
              label={t.timVaGan}
              kind="outline"
              icon={<Icon name="search" size={18} color={colors.accent} strokeWidth={2} />}
              onPress={() => {
                // Lưu chữ đang sửa trước, rồi sang Tìm kiếm để chọn phim
                app.saveNote(note.id, text, link, t.chuaCoMoTa);
                app.setAttachNote(note.id);
                router.dismissTo('/tim-kiem');
              }}
            />
            <Btn
              label={t.xoa}
              kind="text"
              height={44}
              size={14}
              color={colors.red}
              onPress={() => {
                app.deleteNote(note.id);
                toNotes();
              }}
            />
          </View>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
