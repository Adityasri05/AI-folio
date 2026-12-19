import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyCVplzaKH2iUIV_SW30wC7d2dqIHNIPeO4",
  authDomain: "aifolio-26.firebaseapp.com",
  projectId: "aifolio-26",
  storageBucket: "aifolio-26.firebasestorage.app",
  messagingSenderId: "683847015704",
  appId: "1:683847015704:web:631d7eacbf28897a5ed26d",
  measurementId: "G-E1LNC45RKR"
};

export const app = initializeApp(firebaseConfig);
export const analytics = typeof window !== "undefined" ? getAnalytics(app) : null;
