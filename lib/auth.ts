// Đăng ký, đăng nhập, quên mật khẩu, đăng xuất bằng Firebase (Email + mật khẩu).
// Lỗi từ Firebase được đổi thành câu tiếng Việt dễ hiểu (xem authErrorText).

import {
  connectAuthEmulator,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type Auth,
  type User,
} from 'firebase/auth';

import { S } from '@/constants/strings';
import { createAuth } from '@/lib/authInstance';
import { AUTH_EMULATOR, hasFirebase } from '@/lib/firebase';

export type { User };

let auth: Auth | null = null;

function getAuthOrThrow(): Auth {
  if (!hasFirebase) throw Object.assign(new Error('no_config'), { code: 'app/no-config' });
  if (!auth) {
    auth = createAuth();
    auth.languageCode = 'vi'; // email đặt lại mật khẩu viết bằng tiếng Việt
    if (AUTH_EMULATOR) connectAuthEmulator(auth, AUTH_EMULATOR, { disableWarnings: true });
  }
  return auth;
}

// Theo dõi ai đang đăng nhập. Gọi `cb(null)` ngay nếu chưa dán cấu hình Firebase.
export function watchUser(cb: (u: User | null) => void): () => void {
  if (!hasFirebase) {
    cb(null);
    return () => {};
  }
  return onAuthStateChanged(getAuthOrThrow(), cb);
}

export async function signIn(email: string, password: string): Promise<User> {
  const r = await signInWithEmailAndPassword(getAuthOrThrow(), email.trim(), password);
  return r.user;
}

export async function signUp(name: string, email: string, password: string): Promise<User> {
  const r = await createUserWithEmailAndPassword(getAuthOrThrow(), email.trim(), password);
  await updateProfile(r.user, { displayName: name.trim() });
  return r.user;
}

export async function resetPassword(email: string): Promise<void> {
  await sendPasswordResetEmail(getAuthOrThrow(), email.trim());
}

export async function signOutUser(): Promise<void> {
  if (hasFirebase) await signOut(getAuthOrThrow());
}

// Lỗi của Firebase → câu tiếng Việt
export function authErrorText(e: unknown): string {
  const code = (e as { code?: string })?.code ?? '';
  const t = S.taiKhoan.loi;
  switch (code) {
    case 'app/no-config':
      return t.chuaCauHinh;
    case 'auth/invalid-credential':
    case 'auth/invalid-login-credentials':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return t.saiThongTin;
    case 'auth/invalid-email':
      return t.emailSai;
    case 'auth/missing-email':
      return t.thieuEmail;
    case 'auth/missing-password':
      return t.thieuMatKhau;
    case 'auth/email-already-in-use':
      return t.emailDaDung;
    case 'auth/weak-password':
    case 'auth/password-does-not-meet-requirements':
      return t.matKhauYeu;
    case 'auth/network-request-failed':
      return t.matMang;
    case 'auth/too-many-requests':
      return t.quaNhieuLan;
    case 'auth/user-disabled':
      return t.biKhoa;
    case 'auth/operation-not-allowed':
      return t.chuaBatEmail;
    case 'auth/api-key-not-valid.-please-pass-a-valid-api-key.':
    case 'auth/invalid-api-key':
      return t.keySai;
    default:
      return t.khac;
  }
}
