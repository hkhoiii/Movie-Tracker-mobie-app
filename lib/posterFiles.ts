// Bản cho trình duyệt (chỉ dùng khi thử trên web): giữ nguyên địa chỉ ảnh.
// Trên điện thoại, app dùng file posterFiles.native.ts.

export async function keepPoster(tempUri: string): Promise<string> {
  return tempUri;
}

export function dropPoster(_uri: string | undefined) {}
