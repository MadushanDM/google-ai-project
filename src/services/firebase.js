import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApp, getApps, initializeApp } from 'firebase/app';
import * as firebaseAuth from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

/**
 * Public Firebase client configuration read from Expo public environment variables.
 * Never store private service account keys in client code or EXPO_PUBLIC_* variables.
 */
export const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || '',
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || '',
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || '',
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID || '',
};

export const oauthConfig = {
  googleWebClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || '',
  googleAndroidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID || '',
  googleIosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID || '',
  facebookAppId: process.env.EXPO_PUBLIC_FACEBOOK_APP_ID || '',
};

function hasValidEnvValue(value) {
  return Boolean(value && !value.startsWith('your_') && !value.startsWith('your-'));
}

export const isFirebaseConfigured =
  hasValidEnvValue(firebaseConfig.apiKey) &&
  hasValidEnvValue(firebaseConfig.authDomain) &&
  hasValidEnvValue(firebaseConfig.projectId) &&
  hasValidEnvValue(firebaseConfig.appId);

export const isGoogleOAuthConfigured =
  hasValidEnvValue(oauthConfig.googleWebClientId) ||
  hasValidEnvValue(oauthConfig.googleAndroidClientId) ||
  hasValidEnvValue(oauthConfig.googleIosClientId);

export const isFacebookOAuthConfigured = hasValidEnvValue(
  oauthConfig.facebookAppId
);

let app = null;
let auth = null;
let db = null;

if (isFirebaseConfigured) {
  app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

  try {
    if (typeof firebaseAuth.getReactNativePersistence === 'function') {
      auth = firebaseAuth.initializeAuth(app, {
        persistence: firebaseAuth.getReactNativePersistence(AsyncStorage),
      });
    } else {
      auth = firebaseAuth.getAuth(app);
    }
  } catch (_error) {
    // Reuse existing Auth instance across Metro Fast Refresh reloads.
    auth = firebaseAuth.getAuth(app);
  }

  db = getFirestore(app);
}

export { app, auth, db };
export default app;
