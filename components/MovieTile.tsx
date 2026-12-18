// Thẻ phim dạng poster + tên + dòng phụ (dùng ở Khám phá, Phim tương tự, Phim tâm đắc).

import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { Poster, Txt } from '@/components/ui';
import { colors } from '@/constants/theme';
import type { Movie } from '@/lib/types';

export function MovieTile({
  movie,
  width,
  posterHeight,
  font = 20,
  titleSize = 12.5,
  sub,
  badges,
  onPress,
}: {
  movie: Movie;
  width: number;
  posterHeight?: number;
  font?: number;
  titleSize?: number;
  sub?: ReactNode;
  badges?: ReactNode;
  onPress?: () => void;
}) {
  const router = useRouter();
  return (
    <Pressable
      onPress={onPress ?? (() => router.push({ pathname: '/phim/[id]', params: { id: movie.id } }))}
      accessibilityRole="button"
      accessibilityLabel={movie.title}
      style={({ pressed }) => ({ width, gap: 6, opacity: pressed ? 0.8 : 1 })}
    >
      <Poster movie={movie} width={width} height={posterHeight ?? (width * 3) / 2} font={font}>
        {badges}
      </Poster>
      <View style={{ gap: 2 }}>
        <Txt size={titleSize} w="semibold" lh={1.3} numberOfLines={2}>
          {movie.title}
        </Txt>
        {typeof sub === 'string' ? (
          <Txt size={11} color={colors.textSub} numberOfLines={1}>
            {sub}
          </Txt>
        ) : (
          sub
        )}
      </View>
    </Pressable>
  );
}
