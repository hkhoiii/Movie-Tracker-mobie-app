// Các biểu tượng nét mảnh, vẽ lại đúng theo bản thiết kế (không dùng emoji).

import Svg, { Circle, Path, Rect } from 'react-native-svg';

export type IconName =
  | 'explore'
  | 'search'
  | 'plus'
  | 'shelf'
  | 'profile'
  | 'account'
  | 'gear'
  | 'back'
  | 'check'
  | 'star'
  | 'note'
  | 'addMovie'
  | 'play'
  | 'link'
  | 'image'
  | 'close';

interface Props {
  name: IconName;
  size?: number;
  color: string;
  strokeWidth?: number;
  filled?: boolean; // tô đầy (nút đang chọn ở thanh dưới)
}

export const STAR_PATH = 'M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8 6.8 19.6l1-5.8L3.5 9.7l5.9-.8z';

export function Icon({ name, size = 24, color, strokeWidth = 1.75, filled = false }: Props) {
  const common = {
    fill: 'none',
    stroke: color,
    strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {renderIcon(name, common, color, filled)}
    </Svg>
  );
}

function renderIcon(
  name: IconName,
  c: { fill: string; stroke: string; strokeWidth: number; strokeLinecap: 'round'; strokeLinejoin: 'round' },
  color: string,
  filled: boolean,
) {
  switch (name) {
    case 'explore':
      return (
        <>
          <Rect x={2.5} y={4} width={11} height={16} rx={2} {...c} fill={filled ? color : 'none'} />
          <Path d="M17 6.5v11M21 8.5v7" {...c} strokeWidth={2.4} />
        </>
      );
    case 'search':
      return (
        <>
          <Circle cx={11} cy={11} r={7} {...c} />
          <Path d="M20 20l-3.5-3.5" {...c} />
        </>
      );
    case 'plus':
      return (
        <>
          <Circle cx={12} cy={12} r={9} {...c} />
          <Path d="M12 8v8M8 12h8" {...c} />
        </>
      );
    case 'shelf':
      return (
        <>
          <Rect x={4} y={3} width={16} height={18} rx={2} {...c} />
          <Path d="M8 3v18M16 3v18M4 8h4M4 16h4M16 8h4M16 16h4" {...c} />
        </>
      );
    case 'profile':
      return (
        <>
          <Circle cx={12} cy={8} r={4} {...c} fill={filled ? color : 'none'} />
          <Path d="M4 21a8 8 0 0 1 16 0z" {...c} fill={filled ? color : 'none'} />
        </>
      );
    case 'account':
      return (
        <>
          <Circle cx={10} cy={8} r={3.5} {...c} />
          <Path d="M3.5 20a6.5 6.5 0 0 1 9.5-5.8" {...c} />
          <Rect x={15} y={15.5} width={6.5} height={5} rx={1} {...c} />
          <Path d="M16.4 15.5v-1.3a1.85 1.85 0 0 1 3.7 0v1.3" {...c} />
        </>
      );
    case 'gear':
      return (
        <>
          <Circle cx={12} cy={12} r={3} {...c} />
          <Path
            d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"
            {...c}
          />
        </>
      );
    case 'back':
      return <Path d="M15 5l-7 7 7 7" {...c} />;
    case 'check':
      return <Path d="M5 12.5l4.5 4.5L19 7.5" {...c} />;
    case 'star':
      return <Path d={STAR_PATH} fill={color} />;
    case 'note':
      return (
        <>
          <Path d="M6 3h9l4 4v14H6z" {...c} />
          <Path d="M9 12h7M9 16h5" {...c} />
        </>
      );
    case 'addMovie':
      return (
        <>
          <Rect x={4} y={3} width={16} height={18} rx={2} {...c} />
          <Path d="M12 9v6M9 12h6" {...c} />
        </>
      );
    case 'play':
      return <Path d="M8 5l11 7-11 7z" fill={color} />;
    case 'link':
      return (
        <>
          <Path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" {...c} />
          <Path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" {...c} />
        </>
      );
    case 'image':
      return (
        <>
          <Rect x={3} y={4} width={18} height={16} rx={2} {...c} />
          <Circle cx={9} cy={10} r={2} {...c} />
          <Path d="M21 16l-5-5-9 9" {...c} />
        </>
      );
    case 'close':
      return <Path d="M6 6l12 12M18 6L6 18" {...c} />;
  }
}
