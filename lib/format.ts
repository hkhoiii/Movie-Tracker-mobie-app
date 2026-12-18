// Các hàm nhỏ dùng chung: viết tắt tên, chuẩn hóa chữ để tìm kiếm, định dạng điểm và ngày.

// "Phương Linh" → "PL"; "Linh" → "L"
export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '?';
  const first = words[0][0];
  const last = words.length > 1 ? words[words.length - 1][0] : '';
  return (first + last).toUpperCase();
}

// Bỏ dấu tiếng Việt để gõ "hoa thien" vẫn ra "Hoa Thiên Cốt"
export function normalize(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

// 4.5 → "4,5"; 4 → "4"
export function fmtNum(n: number): string {
  return String(n).replace('.', ',');
}

// 8.64 → "8,6"
export function fmtScore(n: number): string {
  return n.toFixed(1).replace('.', ',');
}

// "2026-11-20" → "20/11/2026"
export function fmtDate(iso: string): string {
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

export function todayIso(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function nowTime(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(d.getHours())}:${p(d.getMinutes())}`;
}

export function isValidTime(s: string): boolean {
  const m = /^(\d{1,2}):(\d{2})$/.exec(s.trim());
  if (!m) return false;
  return Number(m[1]) < 24 && Number(m[2]) < 60;
}
