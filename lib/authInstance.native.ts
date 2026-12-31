// Bản cho điện thoại: Firebase ghi phiên đăng nhập vào bộ nhớ máy (AsyncStorage),
// nên tắt hẳn app rồi mở lại vẫn còn đăng nhập, kể cả khi mất mạng.

import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FirebaseAuth from 'firebase/auth';
import { getAuth, initializeAuth, type Auth, type Persistence } from 'firebase/auth';

import { firebaseApp } from '@/lib/firebase';

// Trên điện thoại, Firebase có sẵn hàm này nhưng phần khai báo kiểu của TypeScript không ghi ra,
// nên phải tự khai báo lại ở đây.
const { getReactNativePersistence } = FirebaseAuth as unknown as {
  getReactNativePersistence: (storage: typeof AsyncStorage) => Persistence;
};

export function createAuth(): Auth {
  const app = firebaseApp();
  try {
    return initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) });
  } catch {
    // Đã khởi tạo rồi (ví dụ khi app tự nạp lại lúc đang sửa code)
    return getAuth(app);
  }
}
