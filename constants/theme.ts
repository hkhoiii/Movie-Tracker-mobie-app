// Bảng màu và font của app, lấy đúng theo bản thiết kế "Movie Tracker – Giao diện".
// Muốn đổi màu cả app thì chỉ cần sửa ở file này.

export const colors = {
  bg: '#0B1020', // nền tối xanh đêm
  card: '#141B2F', // thẻ
  card2: '#1B2440', // lớp thẻ thứ hai (nút phụ, menu "+")
  border: '#2A3658', // viền ô nhập, nút viền
  borderSoft: '#243052', // nền thanh tiến độ, đường kẻ "hoặc"
  line: '#18203A', // đường kẻ giữa các dòng
  line2: '#1E2843', // đường kẻ trong thẻ, viền thanh dưới
  tabBar: '#0E1428', // nền thanh điều hướng dưới
  tabActive: '#1A2850', // nền nút đang chọn ở thanh dưới
  text: '#E6EBF5', // chữ chính
  textSoft: '#C9D2E6', // chữ phụ sáng
  textSub: '#9AA6C2', // chữ phụ
  placeholder: '#7D89A8', // chữ gợi ý trong ô nhập
  accent: '#22D3EE', // màu nhấn cyan
  onAccent: '#062A33', // chữ trên nền cyan
  amber: '#FBBF24', // sao và nhãn "Tập mới"
  onAmber: '#1A1203',
  red: '#F87171',
  redBorder: '#5A2A36',
  starEmpty: '#33405F',
  starEmptyBig: '#2A3658',
  posterText: '#F3F5FA',
  dashed: '#33416B',
  dashedPoster: '#3A4A78',
  overlay: 'rgba(4,7,16,0.72)', // nền tối phía sau hộp thoại
  overlayMenu: 'rgba(4,7,16,0.6)', // nền tối phía sau menu "+"
  infoBg: '#12303A',
  infoText: '#A5F3FC',
  droppedText: '#FDBA74',
  droppedBorder: '#7C4A1E',
  switchOff: '#33405F',
  light: '#F3F5FA',
  googleText: '#1F2430',
} as const;

// Tên font Be Vietnam Pro theo từng độ đậm (nạp ở app/_layout.tsx).
export const fonts = {
  regular: 'BeVietnamPro_400Regular',
  medium: 'BeVietnamPro_500Medium',
  semibold: 'BeVietnamPro_600SemiBold',
  bold: 'BeVietnamPro_700Bold',
} as const;

export type FontWeight = keyof typeof fonts;
