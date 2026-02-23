const admin = require('firebase-admin');

// Initialize Firebase Admin SDK
const isPlaceholder = process.env.FIREBASE_PROJECT_ID === 'your_firebase_project_id' || !process.env.FIREBASE_PROJECT_ID;

if (!admin.apps.length) {
  try {
    if (isPlaceholder) {
      console.warn('⚠️ Firebase credentials are placeholders. Firebase features will be disabled.');
    } else {
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId: process.env.FIREBASE_PROJECT_ID,
          privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        }),
      });
      console.log('✅ Firebase Admin initialized');
    }
  } catch (error) {
    console.error('❌ Failed to initialize Firebase Admin:', error.message);
    console.warn('⚠️ Server will continue without Firebase features.');
  }
}

module.exports = admin;
