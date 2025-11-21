import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyDFY_5ckFKZ_LZlmHj-3tyIeWFjnesZfWA",
  authDomain: "arthix-ae60c.firebaseapp.com",
  projectId: "arthix-ae60c",
  storageBucket: "arthix-ae60c.firebasestorage.app",
  messagingSenderId: "748461760867",
  appId: "1:748461760867:web:cba9be34f4e4cefd067356",
  measurementId: "G-QQE986MEY7"
};
// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;