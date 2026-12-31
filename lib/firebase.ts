// Cấu hình Firebase, đọc từ file .env (không bao giờ viết thẳng vào code, không in ra màn hình).
// Mỗi dòng phải viết đầy đủ "process.env.EXPO_PUBLIC_..." thì Expo mới đọc được giá trị từ .env.

import { getApp, getApps, initializeApp, type FirebaseApp, type FirebaseOptions } from 'firebase/app';

const clean = (v: string | undefined) => (v ?? '').trim();

const config: FirebaseOptions = {
  apiKey: clean(process.env.EXPO_PUBLIC_FIREBASE_API_KEY),
  authDomain: clean(process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN),
  projectId: clean(process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID),
  storageBucket: clean(process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET),
  messagingSenderId: clean(process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID),
  appId: clean(process.env.EXPO_PUBLIC_FIREBASE_APP_ID),
};

// Chỉ dùng khi thử nghiệm với "máy Firebase giả" trên máy tính (bỏ trống khi dùng thật)
export const AUTH_EMULATOR = clean(process.env.EXPO_PUBLIC_FIREBASE_AUTH_EMULATOR);

// Đã dán đủ cấu hình vào .env chưa?
export const hasFirebase = !!(config.apiKey && config.projectId && config.appId);

export function firebaseApp(): FirebaseApp {
  return getApps().length ? getApp() : initializeApp(config);
}
