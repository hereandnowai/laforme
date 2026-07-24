import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  User,
} from 'firebase/auth';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { create } from 'zustand';

import { auth, db } from '@/lib/firebase';
import { Goals, UserDoc, UserProfile } from '@/types/models';

type AuthState = {
  /** True until the first onAuthStateChanged fires. */
  initializing: boolean;
  user: User | null;
  /** True while the user doc is loading after sign-in. */
  profileLoading: boolean;
  profile: UserProfile | null;
  goals: Goals | null;
  init: () => void;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOutUser: () => Promise<void>;
  saveProfileAndGoals: (profile: UserProfile, goals: Goals) => Promise<void>;
  saveGoals: (goals: Goals) => Promise<void>;
};

let unsubscribeUserDoc: (() => void) | null = null;
let started = false;

export const useAuth = create<AuthState>((set, get) => ({
  initializing: true,
  user: null,
  profileLoading: false,
  profile: null,
  goals: null,

  init: () => {
    if (started) return;
    started = true;
    onAuthStateChanged(auth, (user) => {
      unsubscribeUserDoc?.();
      unsubscribeUserDoc = null;

      if (!user) {
        set({ user: null, profile: null, goals: null, initializing: false, profileLoading: false });
        return;
      }

      set({ user, initializing: false, profileLoading: true });
      unsubscribeUserDoc = onSnapshot(
        doc(db, 'users', user.uid),
        (snap) => {
          const data = (snap.data() ?? {}) as UserDoc;
          set({ profile: data.profile ?? null, goals: data.goals ?? null, profileLoading: false });
        },
        () => set({ profileLoading: false }),
      );
    });
  },

  signUp: async (name, email, password) => {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    await updateProfile(cred.user, { displayName: name.trim() });
  },

  signIn: async (email, password) => {
    await signInWithEmailAndPassword(auth, email.trim(), password);
  },

  signOutUser: async () => {
    await signOut(auth);
  },

  saveProfileAndGoals: async (profile, goals) => {
    const user = get().user;
    if (!user) throw new Error('Not signed in');
    await setDoc(doc(db, 'users', user.uid), { profile, goals }, { merge: true });
  },

  saveGoals: async (goals) => {
    const user = get().user;
    if (!user) throw new Error('Not signed in');
    await setDoc(doc(db, 'users', user.uid), { goals }, { merge: true });
  },
}));

/** Map Firebase auth error codes to friendly messages. */
export function authErrorMessage(err: unknown): string {
  const code = (err as { code?: string })?.code ?? '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Incorrect email or password.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists.';
    case 'auth/invalid-email':
      return 'That email address looks invalid.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters.';
    case 'auth/too-many-requests':
      return 'Too many attempts — try again in a few minutes.';
    case 'auth/network-request-failed':
      return 'Network error — check your connection.';
    default:
      return 'Something went wrong. Please try again.';
  }
}
