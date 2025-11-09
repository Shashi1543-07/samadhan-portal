// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCZDBIs8Tw_EGXxiVEce7skjiQFxV74ZKk",
  authDomain: "vnit-grievance.firebaseapp.com",
  projectId: "vnit-grievance",
  storageBucket: "vnit-grievance.firebasestorage.app",
  messagingSenderId: "1020986662557",
  appId: "1:1020986662557:web:4ba966c7bf69937c4efe74",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

