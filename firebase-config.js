// ============================================================
// Firebase Configuration
// ============================================================
// วิธีตั้งค่า:
// 1. ไปที่ https://console.firebase.google.com
// 2. สร้างโปรเจกต์ใหม่ (หรือใช้โปรเจกต์ที่มีอยู่)
// 3. เพิ่ม Web App → คัดลอก firebaseConfig มาวางด้านล่าง
// 4. เปิดใช้ Authentication → Email/Password
// 5. เปิดใช้ Firestore Database (โหมด test หรือ production)
// 6. (แนะนำ) สร้าง user ใน Authentication: admin@example.com / admin123
// ============================================================

// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyD7PdCRPqF-GeIyOQva1nvHLAl1oX90AQU",
  authDomain: "chattrakan-c2d09.firebaseapp.com",
  projectId: "chattrakan-c2d09",
  storageBucket: "chattrakan-c2d09.firebasestorage.app",
  messagingSenderId: "216130736383",
  appId: "1:216130736383:web:4f515393d6999191cd3cca",
  measurementId: "G-F1NT00ZXTC"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
