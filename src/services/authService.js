import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from './firebase';

const USERS_COLLECTION = 'users';

const FIREBASE_ERROR_MESSAGES = {
  'auth/email-already-in-use': 'An account with this email already exists.',
  'auth/invalid-email': 'Please enter a valid email address.',
  'auth/weak-password': 'Password must be at least 6 characters.',
  'auth/invalid-credential': 'Incorrect email or password.',
  'auth/user-not-found': 'No account found with this email.',
  'auth/wrong-password': 'Incorrect email or password.',
  'auth/too-many-requests':
    'Too many failed attempts. Please wait a moment and try again.',
  'auth/network-request-failed':
    'Network error. Check your internet connection and try again.',
  'permission-denied':
    'Firestore permission denied. Check your Firestore security rules.',
};

export function formatFirebaseError(error) {
  if (!error) {
    return 'Something went wrong. Please try again.';
  }
  if (error.code && FIREBASE_ERROR_MESSAGES[error.code]) {
    return FIREBASE_ERROR_MESSAGES[error.code];
  }
  return error.message || 'Something went wrong. Please try again.';
}

function assertFirebaseReady() {
  if (!isFirebaseConfigured) {
    throw new Error(
      'Firebase is not configured. Copy .env.example to .env and add your EXPO_PUBLIC_FIREBASE_* keys.'
    );
  }
}

/**
 * Reads a user profile document from Firestore (`users/{uid}`).
 */
export async function getUserProfile(uid) {
  assertFirebaseReady();
  if (!uid) {
    return null;
  }
  const userRef = doc(db, USERS_COLLECTION, uid);
  const snapshot = await getDoc(userRef);
  if (!snapshot.exists()) {
    return null;
  }
  const data = snapshot.data();
  return {
    uid,
    ...data,
    name: data.fullName || data.name || '',
  };
}

/**
 * Registers a Farmer or Buyer in Firebase Auth and stores their profile and role in Firestore.
 */
export async function registerUser({
  fullName,
  email,
  password,
  role,
  location = '',
}) {
  assertFirebaseReady();

  if (role !== 'Farmer' && role !== 'Buyer') {
    throw new Error('Role must be either Farmer or Buyer.');
  }

  const trimmedName = (fullName || '').trim();
  const trimmedEmail = (email || '').trim().toLowerCase();

  const credential = await createUserWithEmailAndPassword(
    auth,
    trimmedEmail,
    password
  );

  if (trimmedName) {
    await updateProfile(credential.user, { displayName: trimmedName });
  }

  const profilePayload = {
    uid: credential.user.uid,
    fullName: trimmedName,
    name: trimmedName,
    email: trimmedEmail,
    role,
    location: location.trim(),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  await setDoc(doc(db, USERS_COLLECTION, credential.user.uid), profilePayload);

  return {
    uid: credential.user.uid,
    fullName: trimmedName,
    name: trimmedName,
    email: trimmedEmail,
    role,
    location: location.trim(),
  };
}

/**
 * Signs in an existing user with Firebase Auth and loads their Firestore profile.
 */
export async function loginUser({ email, password }) {
  assertFirebaseReady();

  const trimmedEmail = (email || '').trim().toLowerCase();
  const credential = await signInWithEmailAndPassword(
    auth,
    trimmedEmail,
    password
  );

  const profile = await getUserProfile(credential.user.uid);
  if (profile) {
    return profile;
  }

  return {
    uid: credential.user.uid,
    name: credential.user.displayName || trimmedEmail.split('@')[0] || 'User',
    fullName: credential.user.displayName || '',
    email: credential.user.email || trimmedEmail,
    role: '',
    location: '',
  };
}

/**
 * Signs out the current Firebase Auth user.
 */
export async function logoutUser() {
  if (!isFirebaseConfigured) {
    return;
  }
  await signOut(auth);
}

/**
 * Updates fields on an existing Firestore user profile (`users/{uid}`)
 * and keeps Firebase Auth displayName in sync when name changes.
 */
export async function updateUserProfile(uid, updates = {}) {
  assertFirebaseReady();
  if (!uid) {
    throw new Error('User ID is required to update profile.');
  }

  const normalizedUpdates = { ...updates };
  if (normalizedUpdates.name && !normalizedUpdates.fullName) {
    normalizedUpdates.fullName = normalizedUpdates.name;
  }
  if (normalizedUpdates.fullName && !normalizedUpdates.name) {
    normalizedUpdates.name = normalizedUpdates.fullName;
  }

  const userRef = doc(db, USERS_COLLECTION, uid);
  await setDoc(
    userRef,
    {
      ...normalizedUpdates,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );

  if (
    normalizedUpdates.fullName &&
    auth.currentUser &&
    auth.currentUser.uid === uid
  ) {
    await updateProfile(auth.currentUser, {
      displayName: normalizedUpdates.fullName,
    });
  }

  return getUserProfile(uid);
}

/**
 * Subscribes to Firebase Auth state changes and resolves the corresponding Firestore profile.
 */
export function subscribeToAuthChanges(onAuthReady) {
  if (!isFirebaseConfigured) {
    return () => {};
  }

  return onAuthStateChanged(auth, async (firebaseUser) => {
    if (!firebaseUser) {
      onAuthReady(null);
      return;
    }

    try {
      const profile = await getUserProfile(firebaseUser.uid);
      if (profile) {
        onAuthReady(profile);
        return;
      }
    } catch (_err) {
      // Fall back to basic Auth user info if profile read fails offline.
    }

    onAuthReady({
      uid: firebaseUser.uid,
      name: firebaseUser.displayName || 'AgriRescue User',
      fullName: firebaseUser.displayName || 'AgriRescue User',
      email: firebaseUser.email || '',
      role: '',
      location: '',
    });
  });
}
