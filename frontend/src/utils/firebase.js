import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'

// All values must belong to the SAME Firebase project as VITE_API_KEY.
// VITE_API_KEY currently belongs to project "campusloop-41d93"
// (messagingSenderId 292338970454) — the old hardcoded "crop-38fc3"
// values below were mismatched, which broke the Google popup.
// Override any of them via frontend/.env (VITE_FIREBASE_*).
// NOTE: VITE_FIREBASE_APP_ID must be the appId of the "campusloop-41d93"
// web app (Firebase Console → Project settings → Your apps → SDK setup
// and configuration). The fallback is the OLD project's appId — replace it.
const firebaseConfig = {
  apiKey: import.meta.env.VITE_API_KEY,
  authDomain:
    import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'campusloop-41d93.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'campusloop-41d93',
  storageBucket:
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'campusloop-41d93.firebasestorage.app',
  messagingSenderId:
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '292338970454',
  appId:
    import.meta.env.VITE_FIREBASE_APP_ID ||
    '1:416242623276:web:fa8f397e807e7d7c798289',
}

// Initialize Firebase
const app = initializeApp(firebaseConfig)

// Initialize Firebase Authentication and get a reference to the service
const auth = getAuth(app)
const provider = new GoogleAuthProvider()
provider.setCustomParameters({ prompt: 'select_account' })

export { app, auth, provider }
