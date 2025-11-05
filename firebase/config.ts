// src/firebase/config.ts
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBZzh7LZ0K3IxDR6Rdhii4SZkSTWDAux9E",
  authDomain: "decide-movie-night.firebaseapp.com",
  projectId: "decide-movie-night",
  storageBucket: "decide-movie-night.appspot.com",
  messagingSenderId: "535034964969",
  appId: "1:535034964969:web:820c4b58e5c59d4c617978"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
