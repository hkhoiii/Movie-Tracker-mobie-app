// Các khối giao diện nhỏ dùng lại ở nhiều màn: chữ, nút, ô nhập, poster, sao, nút lọc…

import { Image } from 'expo-image';
import { useRef, type ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type TextProps,
  type TextStyle,
  type ScrollViewInstance,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import { Icon, STAR_PATH } from '@/components/Icon';
import { DA_CO_CLOUD } from '@/constants/features';
import { S } from '@/constants/strings';
import { colors, fonts, type FontWeight } from '@/constants/theme';
import { initials } from '@/lib/format';
import type { Movie } from '@/lib/types';
import Svg, { Path } from 'react-native-svg';

// ---------- Chữ ----------
interface TxtProps extends TextProps {
  size?: number;
  w?: FontWeight;
  color?: string;
  lh?: number; // hệ số giãn dòng, ví dụ 1.5
  style?: StyleProp<TextStyle>;
}

export function Txt({ size = 14, w = 'regular', color = colors.text, lh, style, ...rest }: TxtProps) {
  return (
    <Text
      {...rest}
      style={[{ fontSize: size, fontFamily: fonts[w], color, lineHeight: lh ? size * lh : undefined }, style]}
    />
  );
}

// ---------- Nút ----------
type BtnKind = 'primary' | 'outline' | 'ghost' | 'danger' | 'soft' | 'light' | 'text';

interface BtnProps {
  label: string;
  onPress: () => void;
  kind?: BtnKind;
  height?: number;
  size?: number;
  icon?: ReactNode;
  style?: StyleProp<ViewStyle>;
  a11y?: string;
  color?: string;
  disabled?: boolean;
}

const btnStyles: Record<BtnKind, { bg: string; fg: string; bd: string; w: FontWeight }> = {
  primary: { bg: colors.accent, fg: colors.onAccent, bd: colors.accent, w: 'bold' },
  outline: { bg: 'transparent', fg: colors.accent, bd: colors.accent, w: 'semibold' },
  ghost: { bg: 'transparent', fg: colors.text, bd: colors.border, w: 'semibold' },
  danger: { bg: 'transparent', fg: colors.red, bd: colors.redBorder, w: 'semibold' },
  soft: { bg: colors.card2, fg: colors.text, bd: colors.card2, w: 'semibold' },
  light: { bg: colors.light, fg: colors.googleText, bd: colors.light, w: 'semibold' },
  text: { bg: 'transparent', fg: colors.accent, bd: 'transparent', w: 'semibold' },
};

export function Btn({ label, onPress, kind = 'primary', height = 48, size = 15, icon, style, a11y, color, disabled }: BtnProps) {
  const k = btnStyles[kind];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={a11y}
      accessibilityState={{ disabled: !!disabled }}
      style={({ pressed }) => [
        styles.btn,
        { height, backgroundColor: k.bg, borderColor: k.bd, opacity: disabled ? 0.55 : pressed ? 0.75 : 1 },
        style,
      ]}
    >
      {icon}
      <Txt size={size} w={k.w} color={color ?? k.fg}>
        {label}
      </Txt>
    </Pressable>
  );
}

// Nút tròn chỉ có biểu tượng (quay lại, bánh răng…)
export function IconBtn({ children, onPress, label, style }: { children: ReactNode; onPress: () => void; label: string; style?: StyleProp<ViewStyle> }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={4}
      style={({ pressed }) => [styles.iconBtn, { opacity: pressed ? 0.6 : 1 }, style]}
    >
      {children}
    </Pressable>
  );
}

// ---------- Nút chọn (chip, nút trạng thái…) ----------
export function Toggle({
  label,
  on,
  onPress,
  height = 44,
  radius = 10,
  offBg = colors.card,
  size = 13,
  style,
  extra,
}: {
  label: string;
  on: boolean;
  onPress: () => void;
  height?: number;
  radius?: number;
  offBg?: string;
  size?: number;
  style?: StyleProp<ViewStyle>;
  extra?: string | number;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      style={({ pressed }) => [
        styles.toggle,
        {
          height,
          borderRadius: radius,
          backgroundColor: on ? colors.accent : offBg,
          borderColor: on ? colors.accent : colors.border,
          opacity: pressed ? 0.8 : 1,
        },
        style,
      ]}
    >
      <Txt size={size} w="semibold" color={on ? colors.onAccent : colors.textSoft} numberOfLines={1}>
        {label}
      </Txt>
      {extra !== undefined ? (
        <Txt size={size} w="medium" color={on ? colors.onAccent : colors.textSoft} style={{ opacity: 0.8 }}>
          {extra}
        </Txt>
      ) : null}
    </Pressable>
  );
}

// Hàng nút lọc kéo ngang; tự cuộn để nút đang chọn luôn nằm trong tầm nhìn.
export function ChipRow<K extends string>({
  items,
  value,
  onChange,
  style,
}: {
  items: { key: K; label: string; count?: number }[];
  value: K;
  onChange: (k: K) => void;
  style?: StyleProp<ViewStyle>;
}) {
  const ref = useRef<ScrollViewInstance>(null);
  const pos = useRef<Record<string, { x: number; w: number }>>({});
  const viewW = useRef(0);
  const scrollX = useRef(0);

  const reveal = (k: string, animated: boolean) => {
    const p = pos.current[k];
    if (!p || !viewW.current) return;
    const left = p.x - 16;
    const right = p.x + p.w + 16 - viewW.current;
    if (scrollX.current > left) ref.current?.scrollTo({ x: Math.max(0, left), animated });
    else if (scrollX.current < right) ref.current?.scrollTo({ x: right, animated });
  };

  return (
    <ScrollView
      ref={ref}
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={[{ gap: 8, paddingHorizontal: 16 }, style]}
      style={{ flexGrow: 0 }}
      onLayout={(e) => {
        viewW.current = e.nativeEvent.layout.width;
        reveal(value, false);
      }}
      onScroll={(e) => {
        scrollX.current = e.nativeEvent.contentOffset.x;
      }}
      scrollEventThrottle={32}
    >
      {items.map((it) => (
        <View
          key={it.key}
          onLayout={(e) => {
            pos.current[it.key] = { x: e.nativeEvent.layout.x, w: e.nativeEvent.layout.width };
            if (it.key === value) reveal(value, false);
          }}
        >
          <Toggle
            label={it.label}
            extra={it.count}
            on={it.key === value}
            height={40}
            radius={20}
            offBg="transparent"
            style={{ paddingHorizontal: 14 }}
            onPress={() => {
              onChange(it.key);
              reveal(it.key, true);
            }}
          />
        </View>
      ))}
    </ScrollView>
  );
}

// ---------- Ô nhập ----------
interface FieldProps extends TextInputProps {
  label?: string;
  inputBg?: string;
  height?: number;
  boxStyle?: StyleProp<ViewStyle>;
}

export function Field({ label, inputBg = colors.card, height = 48, multiline, style, boxStyle, ...rest }: FieldProps) {
  return (
    <View style={[{ gap: 8 }, boxStyle]}>
      {label ? (
        <Txt size={13} w="semibold" color={colors.textSoft}>
          {label}
        </Txt>
      ) : null}
      <TextInput
        placeholderTextColor={colors.placeholder}
        multiline={multiline}
        accessibilityLabel={label}
        style={[
          styles.input,
          { backgroundColor: inputBg },
          multiline ? { minHeight: height, paddingVertical: 12, textAlignVertical: 'top' } : { height },
          style,
        ]}
        {...rest}
      />
    </View>
  );
}

// ---------- Công tắc bật/tắt ----------
export function Switch({ value, onChange, label }: { value: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <Pressable
      onPress={() => onChange(!value)}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel={label}
      style={[styles.switch, { backgroundColor: value ? colors.accent : colors.switchOff }]}
    >
      <View style={[styles.knob, { left: value ? 24 : 4 }]} />
    </Pressable>
  );
}

// ---------- Poster tạm (khối màu + chữ viết tắt, hoặc ảnh tự chọn) ----------
export function Poster({
  movie,
  width,
  height,
  radius = 8,
  font = 20,
  children,
  style,
}: {
  movie: Pick<Movie, 'color' | 'ini' | 'posterUri'>;
  width: number | `${number}%`;
  height?: number;
  radius?: number;
  font?: number;
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View
      style={[
        {
          width,
          height,
          aspectRatio: height ? undefined : 2 / 3,
          borderRadius: radius,
          backgroundColor: movie.color,
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
        },
        style,
      ]}
    >
      {/* Chữ viết tắt luôn nằm bên dưới: ảnh chưa tải được (mất mạng) thì vẫn thấy chữ */}
      <Txt size={font} w="bold" color={colors.posterText}>
        {movie.ini}
      </Txt>
      {movie.posterUri ? (
        <Image source={{ uri: movie.posterUri }} style={StyleSheet.absoluteFill} contentFit="cover" />
      ) : null}
      {children}
    </View>
  );
}

// Dấu ✓ tròn góc phải poster: phim đã có trong tủ
export function SavedBadge() {
  return (
    <View style={styles.savedBadge} accessibilityLabel={S.chung.daCoTrongTu}>
      <Icon name="check" size={14} color={colors.onAccent} strokeWidth={3} />
    </View>
  );
}

// Điểm TMDB góc trái poster
export function ScoreBadge({ text }: { text: string }) {
  return (
    <View style={styles.scoreBadge}>
      <Icon name="star" size={11} color={colors.amber} />
      <Txt size={11} w="bold" color={colors.amber}>
        {text}
      </Txt>
    </View>
  );
}

// ---------- Sao (có nửa sao) ----------
function StarShape({ size, color }: { size: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d={STAR_PATH} fill={color} />
    </Svg>
  );
}

export function Stars({ value, size = 14, gap = 2, empty = colors.starEmpty }: { value: number; size?: number; gap?: number; empty?: string }) {
  return (
    <View style={{ flexDirection: 'row', gap }} importantForAccessibility="no-hide-descendants">
      {[1, 2, 3, 4, 5].map((i) => {
        const part = value >= i ? 1 : value >= i - 0.5 ? 0.5 : 0;
        return (
          <View key={i} style={{ width: size, height: size }}>
            <View style={StyleSheet.absoluteFill}>
              <StarShape size={size} color={empty} />
            </View>
            <View style={{ position: 'absolute', left: 0, top: 0, height: size, width: size * part, overflow: 'hidden' }}>
              <StarShape size={size} color={colors.amber} />
            </View>
          </View>
        );
      })}
    </View>
  );
}

// ---------- Thanh tiến độ ----------
export function ProgressBar({ value, total, height = 6 }: { value: number; total: number; height?: number }) {
  const pct = total > 0 ? Math.min(1, value / total) : 0;
  return (
    <View style={{ height, borderRadius: height / 2, backgroundColor: colors.borderSoft, overflow: 'hidden' }}>
      <View style={{ height, width: `${pct * 100}%`, backgroundColor: colors.accent, borderRadius: height / 2 }} />
    </View>
  );
}

// ---------- Tiêu đề màn phụ có nút quay lại ----------
export function BackHeader({ title, onBack, border = true }: { title?: string; onBack?: () => void; border?: boolean }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const back = onBack ?? (() => (router.canGoBack() ? router.back() : router.replace('/')));
  return (
    <View
      style={[
        styles.backHeader,
        { paddingTop: insets.top, height: 56 + insets.top, borderBottomWidth: border ? 1 : 0 },
      ]}
    >
      <IconBtn onPress={back} label={S.chung.quayLai}>
        <Icon name="back" color={colors.text} strokeWidth={2} />
      </IconBtn>
      {title ? (
        <Txt size={16} w="semibold" numberOfLines={1} style={{ flex: 1 }}>
          {title}
        </Txt>
      ) : null}
    </View>
  );
}

// Tiêu đề lớn của các tab (Khám phá, Tìm kiếm, Tủ phim)
export function ScreenTitle({ children, right }: { children: string; right?: ReactNode }) {
  return (
    <View style={styles.screenTitle}>
      <Txt size={26} w="bold" style={{ letterSpacing: -0.5 }}>
        {children}
      </Txt>
      {right}
    </View>
  );
}

// Chữ nhỏ in hoa đầu mỗi phần (Thông báo, Tài khoản, Phim tâm đắc…)
export function SectionLabel({ children, style }: { children: string; style?: StyleProp<TextStyle> }) {
  return (
    <Txt size={12} w="semibold" color={colors.textSub} style={[{ letterSpacing: 0.7, textTransform: 'uppercase' }, style]}>
      {children}
    </Txt>
  );
}

// Thẻ nền tối bo góc
export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

// Ảnh đại diện chữ cái đầu ("Phương Linh" → "PL")
export function Avatar({ name, size = 60 }: { name: string; size?: number }) {
  return (
    <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2 }]}>
      <Txt size={size * 0.37} w="bold" color={colors.onAccent}>
        {initials(name)}
      </Txt>
    </View>
  );
}

// Trạng thái lưu: trước Bước 8 là "Chỉ lưu trên máy này"
export function SyncStatus({ short = false }: { short?: boolean }) {
  if (short) {
    return (
      <Txt size={12} color={colors.textSub}>
        {DA_CO_CLOUD ? S.dongBo.daDongBoNgan('20:15') : S.dongBo.chiTrenMay}
      </Txt>
    );
  }
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
      {DA_CO_CLOUD ? <Icon name="check" size={14} color={colors.accent} strokeWidth={2.25} /> : null}
      <Txt size={12} color={colors.textSub}>
        {DA_CO_CLOUD ? S.dongBo.daDongBo('20:15') : S.dongBo.chiTrenMay}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  btn: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggle: {
    borderWidth: 1,
    paddingHorizontal: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    color: colors.text,
    fontFamily: fonts.regular,
    fontSize: 15,
  },
  switch: {
    width: 52,
    height: 32,
    borderRadius: 16,
  },
  knob: {
    position: 'absolute',
    top: 4,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.light,
  },
  savedBadge: {
    position: 'absolute',
    right: 6,
    top: 6,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreBadge: {
    position: 'absolute',
    left: 6,
    top: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: 'rgba(11,16,32,0.82)',
  },
  backHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    borderBottomColor: colors.line,
    backgroundColor: colors.bg,
  },
  screenTitle: {
    paddingTop: 20,
    paddingHorizontal: 20,
    paddingBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: 16,
  },
  avatar: {
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

// ---------- Báo lỗi / đang tải ----------
// Khung báo lỗi dễ hiểu (mất mạng, sai key…) kèm nút Thử lại. Không bao giờ hiện key.
export function ErrorBox({ text, onRetry, style }: { text: string; onRetry?: () => void; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[styles2.errorBox, style]}>
      <Txt size={13} lh={1.5} color={colors.textSoft} style={{ flex: 1 }}>
        {text}
      </Txt>
      {onRetry ? <Btn label={S.loi.thuLai} kind="outline" height={40} size={13} style={{ borderRadius: 10, paddingHorizontal: 12 }} onPress={onRetry} /> : null}
    </View>
  );
}

export function Loading({ style }: { style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 8 }, style]}>
      <ActivityIndicator color={colors.accent} size="small" />
      <Txt size={13} color={colors.textSub}>
        {S.loi.dangTai}
      </Txt>
    </View>
  );
}

// Dải nhỏ báo đang dùng thông tin cũ trên máy vì không có mạng
export function StaleNote({ style }: { style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[styles2.stale, style]}>
      <Txt size={12} lh={1.4} color={colors.infoText}>
        {S.loi.banCu}
      </Txt>
    </View>
  );
}

const styles2 = StyleSheet.create({
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  stale: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: colors.infoBg,
  },
});
