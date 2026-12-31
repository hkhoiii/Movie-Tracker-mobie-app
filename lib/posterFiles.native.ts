// Ảnh poster tự chọn (điện thoại): chép ảnh vào thư mục riêng của app, vì ảnh vừa chọn
// chỉ là bản tạm, Android có thể tự dọn mất. Thư mục riêng chỉ mất khi gỡ app.

import { Directory, File, Paths } from 'expo-file-system';

const folder = () => new Directory(Paths.document, 'posters');

// Chép ảnh tạm vào thư mục riêng, trả về địa chỉ ảnh mới (lỗi thì giữ địa chỉ cũ)
export async function keepPoster(tempUri: string): Promise<string> {
  try {
    const dir = folder();
    if (!dir.exists) dir.create({ intermediates: true, idempotent: true });
    const ext = tempUri.split('?')[0].match(/\.(jpe?g|png|webp|heic)$/i)?.[1] ?? 'jpg';
    const dest = new File(dir, `poster-${Date.now()}.${ext}`);
    new File(tempUri).copy(dest);
    return dest.uri;
  } catch {
    return tempUri;
  }
}

// Xóa ảnh cũ trong thư mục riêng khi bạn đổi ảnh khác (ảnh ở chỗ khác thì để yên)
export function dropPoster(uri: string | undefined) {
  if (!uri || !uri.startsWith(folder().uri)) return;
  try {
    const f = new File(uri);
    if (f.exists) f.delete();
  } catch {
    // không xóa được thì thôi, không ảnh hưởng gì
  }
}
