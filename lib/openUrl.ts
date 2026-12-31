// Mở một link bằng trình duyệt / ứng dụng phù hợp (ví dụ link TikTok mở bằng app TikTok).
// Link thiếu "https://" thì tự thêm vào.

import { Alert, Linking } from 'react-native';

import { S } from '@/constants/strings';

export async function openUrl(url: string) {
  const u = url.trim();
  if (!u) return;
  try {
    await Linking.openURL(/^https?:\/\//i.test(u) ? u : `https://${u}`);
  } catch {
    Alert.alert(S.chung.khongMoDuocLink);
  }
}
