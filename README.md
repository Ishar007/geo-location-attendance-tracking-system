<div align="center">

# 📍 Geo-Location Attendance Tracking System

### A Smart Employee Attendance Management System using GPS & Firebase

<p>

![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Geolocation](https://img.shields.io/badge/Geolocation-Enabled-success?style=for-the-badge)
![GitHub](https://img.shields.io/badge/Open%20Source-Project-blue?style=for-the-badge&logo=github)

</p>

A full-stack attendance management system that securely records employee attendance using real-time GPS location verification, Firebase Authentication, and Cloud Firestore.

</div>

---

# 📖 Overview

The **Geo-Location Attendance Tracking System** is a modern attendance management application designed to eliminate proxy attendance and improve workforce monitoring through GPS-based location verification.

The system authenticates employees using Firebase Authentication and records attendance only after validating their location. Administrators can monitor attendance records, analyze employee activity, and view attendance statistics through an intuitive analytics dashboard.

---

# ✨ Features

## 👨‍💼 Administrator

- Attendance Dashboard
- Employee Attendance Records
- Employee Search
- Attendance Analytics
- Session Monitoring
- User Details
- Attendance History
- Dashboard Statistics

---

## 👤 Employee

- Secure Login
- GPS-Based Attendance
- Automatic Login & Logout Recording
- Attendance Status
- Attendance History
- Personal Profile

---

## 📍 Location Features

- Real-Time GPS Verification
- Accurate Location Tracking
- Secure Attendance Logging
- Login & Logout Timestamp Recording
- Session Duration Calculation

---

## 📊 Analytics

- Active Users
- Daily Attendance Statistics
- Peak Login Hours
- Average Session Duration
- Attendance Monitoring Dashboard

---

# 📸 Application Preview

## 🔐 Secure Login

Users securely authenticate using Firebase Authentication before accessing the system.

![Login](screenshots/login.png)

---

## 📋 Attendance Records

Monitor attendance records with employee details, login/logout time, attendance duration, and workplace location.

![Attendance Records](screenshots/attendance-records.png)

---

## 👤 Employee Details

Detailed employee information including Employee ID, UID, attendance status, timestamps, and location.

![Employee Details](screenshots/employee-details.png)

---

## 📊 Analytics Dashboard

Interactive dashboard displaying attendance statistics, active users, login trends, session duration, and peak activity.

![Analytics Dashboard](screenshots/analytics-dashboard.png)

---

# 🏗️ System Architecture

```text
               Employee
                   │
                   ▼
          React Frontend
                   │
                   ▼
      Firebase Authentication
                   │
                   ▼
          Browser Geolocation API
                   │
                   ▼
        Attendance Verification
                   │
         ┌─────────┴─────────┐
         ▼                   ▼
 Cloud Firestore      Admin Dashboard
         │
         ▼
 Attendance Records
```

---

# 🛠 Tech Stack

| Category | Technology |
|----------|------------|
| Frontend | React.js |
| Language | JavaScript |
| Authentication | Firebase Authentication |
| Database | Cloud Firestore |
| Storage | Firebase Storage |
| Location Services | Browser Geolocation API |
| Version Control | Git & GitHub |

---

# 📂 Project Structure

```text
geo-location-attendance-tracking-system
│
├── public/
├── src/
│   ├── components/
│   ├── pages/
│   ├── firebase/
│   ├── assets/
│   └── App.js
│
├── screenshots/
│   ├── login.png
│   ├── attendance-records.png
│   ├── employee-details.png
│   └── analytics-dashboard.png
│
├── package.json
├── README.md
└── .gitignore
```

---

# 🚀 Installation

Clone the repository

```bash
git clone https://github.com/Ishar007/geo-location-attendance-tracking-system.git
```

Navigate to the project directory

```bash
cd geo-location-attendance-tracking-system
```

Install dependencies

```bash
npm install
```

Start the development server

```bash
npm start
```

The application will run at:

```text
http://localhost:3000
```

---

# 🔥 Firebase Configuration

Create a `.env` file in the project root and configure your Firebase credentials.

Example:

```env
REACT_APP_API_KEY=your_api_key
REACT_APP_AUTH_DOMAIN=your_project.firebaseapp.com
REACT_APP_PROJECT_ID=your_project_id
REACT_APP_STORAGE_BUCKET=your_project.appspot.com
REACT_APP_MESSAGING_SENDER_ID=your_sender_id
REACT_APP_APP_ID=your_app_id
```

---

# 📋 Project Workflow

1. Employee logs into the system.
2. Firebase Authentication verifies user credentials.
3. The browser requests GPS location access.
4. Current location is validated.
5. Attendance is securely recorded.
6. Attendance details are stored in Cloud Firestore.
7. Administrators monitor attendance through the dashboard.
8. Analytics are generated for attendance monitoring.

---

# 🎯 Objectives

- Prevent proxy attendance.
- Improve attendance accuracy.
- Verify attendance using GPS location.
- Provide real-time attendance monitoring.
- Maintain centralized attendance records.
- Deliver attendance analytics for administrators.

---

# 🚀 Future Enhancements

- Geofencing Support
- QR Code Attendance
- Face Recognition
- Push Notifications
- Monthly Attendance Reports (PDF/Excel)
- Mobile Application
- Leave Management System
- Department-wise Analytics
- Attendance Heatmaps

---

# 👨‍💻 Author

## Ishar Roy

**B.Tech – Computer Science & Engineering**

Future Institute of Engineering and Management

---

# 📜 License

This project is licensed under the MIT License.

---

<div align="center">

⭐ If you found this project useful, consider giving it a Star!

</div>