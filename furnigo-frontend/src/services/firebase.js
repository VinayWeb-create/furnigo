import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, RecaptchaVerifier, signInWithPhoneNumber, signInWithPopup } from 'firebase/auth';
import { getAnalytics } from 'firebase/analytics';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

const isPlaceholder = import.meta.env.VITE_FIREBASE_API_KEY === 'your_firebase_api_key' || !import.meta.env.VITE_FIREBASE_API_KEY;

let app;
let auth;

try {
  if (isPlaceholder) {
    console.warn('⚠️ Firebase API key is a placeholder. Authentication features will be disabled.');
  } else {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    try {
      getAnalytics(app);
      console.log('✅ Firebase and Analytics initialized');
    } catch (analyticsError) {
      console.warn('⚠️ Firebase Analytics failed to initialize:', analyticsError.message);
    }
  }
} catch (error) {
  console.error('❌ Failed to initialize Firebase:', error.message);
}

export { auth };
export const googleProvider = auth ? new GoogleAuthProvider() : null;

export const setupRecaptcha = (elementId) => {
  if (!window.recaptchaVerifier) {
    window.recaptchaVerifier = new RecaptchaVerifier(auth, elementId, {
      size: 'invisible',
      callback: () => { },
    });
  }
  return window.recaptchaVerifier;
};

export const sendOTP = async (phoneNumber) => {
  const appVerifier = setupRecaptcha('recaptcha-container');
  return await signInWithPhoneNumber(auth, phoneNumber, appVerifier);
};

export const signInWithGoogle = () => signInWithPopup(auth, googleProvider);

export default app;
