// Firebase configuration module
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCCjGOkXw_h1hfV5sWw8Pqrgf49TkXhK04",
  authDomain: "hikma-55b8d.firebaseapp.com",
  projectId: "hikma-55b8d",
  storageBucket: "hikma-55b8d.firebasestorage.app",
  messagingSenderId: "160494376471",
  appId: "1:160494376471:web:186bb531ab05df233dee52",
  measurementId: "G-QTJ4BQNWX2"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Cloud Firestore and export db instance
export const db = getFirestore(app);
