# กีฬาชาติตระการสัมพันธ์ - เว็บไซต์รายงานผลการแข่งขัน

เว็บไซต์รายงานผลการแข่งขันกีฬา (ฟุตบอล, วอลเลย์บอล, ตะกร้อ, เปตอง)  
ธีมสีม่วง | ระบบ Login | ตารางการแข่งขัน | จัดการผลแข่งขัน | เชื่อม Firebase

## โครงสร้างไฟล์

```
sports-website/
├── index.html          # หน้าแรก
├── schedule.html       # ตารางการแข่งขัน
├── results.html        # ผลการแข่งขัน
├── login.html          # เข้าสู่ระบบ
├── admin.html          # จัดการผล (ต้อง login)
├── firebase-config.js  # ตั้งค่า Firebase (สำคัญ!)
├── auth.js             # ระบบ Authentication
├── data.js             # จัดการข้อมูล (Firestore / localStorage)
├── logo.jpg            # โลโก้
├── banner.jpg          # ภาพแบนเนอร์
└── README.md
```

## วิธีใช้งานแบบ Offline (ไม่ต้องตั้งค่าอะไร)

1. เปิดไฟล์ `index.html` ด้วยเบราว์เซอร์
2. หรือรัน local server:
   ```bash
   cd sports-website
   python3 -m http.server 8080
   ```
   แล้วเข้า http://localhost:8080

3. บัญชีทดสอบ:
   - admin / admin123
   - staff / staff123

ข้อมูลจะถูกเก็บใน localStorage ของเบราว์เซอร์

---

## วิธีเชื่อม Firebase (Real-time + Cloud)

### ขั้นตอนที่ 1: สร้างโปรเจกต์ Firebase

1. ไปที่ [Firebase Console](https://console.firebase.google.com)
2. คลิก **Add project** → ตั้งชื่อ เช่น `chatitrakan-sports`
3. ปิด Google Analytics ได้ (ไม่จำเป็น)

### ขั้นตอนที่ 2: เพิ่ม Web App

1. ในหน้า Project Overview คลิกไอคอน **Web** (`</>`)
2. ตั้งชื่อ app เช่น `sports-web`
3. คัดลอกค่า `firebaseConfig` ที่ได้

### ขั้นตอนที่ 3: เปิด Authentication

1. ไปที่ **Build → Authentication → Get started**
2. เลือก **Email/Password** → Enable → Save
3. ไปที่แท็บ **Users → Add user**
4. สร้างบัญชี เช่น:
   - Email: `admin@chatitrakan.local`  Password: `admin123`
   - Email: `staff@chatitrakan.local`   Password: `staff123`

> หมายเหตุ: ในหน้า Login ถ้าพิมพ์แค่ `admin` ระบบจะแปลงเป็น `admin@chatitrakan.local` อัตโนมัติ

### ขั้นตอนที่ 4: เปิด Firestore Database

1. ไปที่ **Build → Firestore Database → Create database**
2. เลือก **Start in test mode** (สำหรับพัฒนา)
3. เลือก location ใกล้ที่สุด (เช่น `asia-southeast1`)

### ขั้นตอนที่ 5: ใส่ Config ในโปรเจกต์

เปิดไฟล์ `firebase-config.js` แล้วแทนที่ค่า:

```js
const firebaseConfig = {
  apiKey: "AIza...",           // ← ใส่ค่าจริง
  authDomain: "xxx.firebaseapp.com",
  projectId: "xxx",
  storageBucket: "xxx.appspot.com",
  messagingSenderId: "123456",
  appId: "1:123456:web:abc"
};
```

บันทึกไฟล์ แล้วรีเฟรชเว็บไซต์ → จะเห็นข้อความ "เชื่อมต่อ Firebase แล้ว"

### ขั้นตอนที่ 6: (แนะนำ) ตั้งค่า Security Rules

ใน Firestore → Rules:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // อ่านได้ทุกคน
    match /{document=**} {
      allow read: if true;
      // เขียนได้เฉพาะคนที่ login
      allow write: if request.auth != null;
    }
  }
}
```

---

## ฟีเจอร์

| ฟีเจอร์ | รายละเอียด |
|--------|-----------|
| หน้าแรก | Hero + โลโก้ + ผลล่าสุด + ตารางเหรียญ |
| ตารางการแข่งขัน | กรองตามชนิดกีฬา |
| ผลการแข่งขัน | แสดงผลแบบ real-time, กรองกีฬา |
| Login | Firebase Auth / localStorage fallback |
| Admin | เพิ่ม/แก้ไข/ลบผล, อัปเดตเหรียญ |
| Real-time | Firestore onSnapshot (เมื่อเชื่อม Firebase) |

## เทคโนโลยี

- HTML5 + Tailwind CSS (CDN)
- Font Awesome Icons
- Firebase Auth + Firestore
- localStorage (fallback เมื่อยังไม่ตั้ง Firebase)

## License

 foreducational / internal use
