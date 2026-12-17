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

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Services
const auth = firebase.auth();
const db = firebase.firestore();

// Collection names
const COLLECTIONS = {
  results: 'results',
  standings: 'standings'
};
