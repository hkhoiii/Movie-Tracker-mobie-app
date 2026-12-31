// Bản cho trình duyệt (chỉ dùng khi thử trên web): Firebase tự nhớ đăng nhập trong trình duyệt.
// Trên điện thoại, app dùng file authInstance.native.ts.

import { getAuth, type Auth } from 'firebase/auth';

import { firebaseApp } from '@/lib/firebase';

export function createAuth(): Auth {
  return getAuth(firebaseApp());
}
