import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";


// CONFIG FROM FIREBASE CONSOLE
const firebaseConfig = {
    apiKey: "AIzaSyAgjwr83MwG8KJkxRqx-heHW1U_vN32r6g",
    authDomain: "geoattendance-031a1.firebaseapp.com",
    projectId: "geoattendance-031a1",
    storageBucket: "geoattendance-031a1.firebasestorage.app",
    messagingSenderId: "308078342710",
    appId: "1:308078342710:web:8d78b5cabdd806425a9e97"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);