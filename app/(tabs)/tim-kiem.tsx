// Màn Tìm kiếm: gõ tên tiếng Việt, tiếng Anh hoặc tên gốc (gõ không dấu vẫn ra).
// Phim đã có trong tủ hiện dấu ✓ (chỉ khi đã đăng nhập).
// Khi đang "Tìm và gắn phim" cho một ghi chú: chọn phim là ghi chú được gắn vào phim đó.

import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/Icon';
import { Btn, Poster, ScreenTitle, Txt } from '@/components/ui';
import { S } from '@/constants/strings';
import { colors, fonts } from '@/constants/theme';
import { normalize } from '@/lib/format';
import type { Movie } from '@/lib/types';
import { useApp } from '@/state/AppContext';

export default function TimKiem() {
  const app = useApp();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [q, setQ] = useState('');

  const nq = normalize(q);
  const results = app.catalog.filter(
    (m) => !nq || normalize(m.title).includes(nq) || normalize(m.orig).includes(nq) || normalize(m.en).includes(nq),
  );
  const label = nq
    ? results.length
      ? S.timKiem.ketQua(results.length, q.trim())
      : S.timKiem.khongCoKetQua(q.trim())
    : S.timKiem.goiYChoBan;

  const attaching = app.loggedIn && !!app.attachNoteId;

  const open = (m: Movie) => {
    if (attaching && app.attachNoteId) {
      app.attachNote(app.attachNoteId, m.id);
    }
    router.push({ pathname: '/phim/[id]', params: { id: m.id } });
  };

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{ paddingTop: insets.top }}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
    >
      <ScreenTitle>{S.timKiem.tieuDe}</ScreenTitle>

      {attaching ? (
        <View style={styles.attach}>
          <Txt size={13} lh={1.5} color={colors.infoText} style={{ flex: 1 }}>
            {S.timKiem.ganGhiChu}
          </Txt>
          <Pressable onPress={() => app.setAttachNote(null)} accessibilityRole="button" hitSlop={8}>
            <Txt size={13} w="semibold" color={colors.accent}>
              {S.timKiem.huyGan}
            </Txt>
          </Pressable>
        </View>
      ) : null}

      <View style={{ paddingHorizontal: 16, paddingBottom: 12 }}>
        <View style={styles.box}>
          <Icon name="search" size={20} color={colors.textSub} />
          <TextInput
            value={q}
            onChangeText={setQ}
            placeholder={S.timKiem.oTim}
            placeholderTextColor={colors.placeholder}
            accessibilityLabel={S.timKiem.oTim}
            returnKeyType="search"
            autoCorrect={false}
            style={styles.input}
          />
          {q ? (
            <Pressable onPress={() => setQ('')} accessibilityRole="button" accessibilityLabel={S.timKiem.xoaChu} style={styles.clear}>
              <Icon name="close" size={16} color={colors.textSoft} strokeWidth={2} />
            </Pressable>
          ) : null}
        </View>
      </View>

      <Txt size={12} color={colors.textSub} style={{ paddingHorizontal: 20, paddingTop: 4, paddingBottom: 8 }}>
        {label}
      </Txt>

      {results.map((m) => {
        const saved = app.loggedIn && !!app.getItem(m.id);
        const sub = [m.orig, m.en].filter(Boolean).join(' · ') || S.timKiem.phimTuThem;
        const line2 = [m.year, m.kind === 'phim_bo' ? S.chung.phimBo : S.chung.phimLe, m.country].filter(Boolean).join(' · ');
        return (
          <Pressable
            key={m.id}
            onPress={() => open(m)}
            accessibilityRole="button"
            style={({ pressed }) => [styles.row, { backgroundColor: pressed ? colors.card : 'transparent' }]}
          >
            <Poster movie={m} width={48} height={72} radius={6} font={13} />
            <View style={{ flex: 1, minWidth: 0, gap: 3 }}>
              <Txt size={15} w="semibold" numberOfLines={2}>
                {m.title}
              </Txt>
              <Txt size={12} color={colors.textSub} numberOfLines={1}>
                {sub}
              </Txt>
              <Txt size={12} color={colors.textSoft} numberOfLines={1}>
                {line2}
              </Txt>
            </View>
            {saved ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <Icon name="check" size={18} color={colors.accent} strokeWidth={2.25} />
                <Txt size={12} w="semibold" color={colors.accent}>
                  {S.timKiem.trongTu}
                </Txt>
              </View>
            ) : null}
          </Pressable>
        );
      })}

      <View style={styles.addBox}>
        <Txt size={14} color={colors.textSoft}>
          {S.timKiem.khongThayPhim}
        </Txt>
        <Btn
          label={S.timKiem.tuThem}
          kind="outline"
          height={44}
          size={14}
          onPress={() => (app.loggedIn ? router.push('/tu-them') : app.openInvite('add'))}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 48,
    paddingLeft: 14,
    paddingRight: 6,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
  },
  input: {
    flex: 1,
    minWidth: 0,
    height: 44,
    color: colors.text,
    fontSize: 15,
    fontFamily: fonts.regular,
  },
  clear: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.card2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  addBox: {
    marginTop: 16,
    marginHorizontal: 16,
    marginBottom: 24,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.dashed,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  attach: {
    marginHorizontal: 16,
    marginBottom: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: colors.infoBg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
});
