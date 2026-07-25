import React, { useEffect, useState } from "react";
import {
    collection,
    onSnapshot,
    getDocs
} from "firebase/firestore";

import { db } from "../firebase";
import Navbar from "../components/Navbar";
import "./Home.css";

function Home() {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [sortBy, setSortBy] = useState("newest");
    const [selectedUser, setSelectedUser] = useState(null);
const [activeTodayCount, setActiveTodayCount] = useState(0);
    useEffect(() => {
        // 1. Listen to the main "users" collection to get their profiles
        const usersRef = collection(db, "users");

        const unsubscribe = onSnapshot(usersRef, async (usersSnapshot) => {
            setLoading(true);
            const combinedLogs = [];

            // Iterate through every user to fetch their nested attendance logs
            for (const userDoc of usersSnapshot.docs) {
                const userData = userDoc.data();

                // Fetch the attendance subcollection for this specific user
                const attendanceRef = collection(db, "users", userDoc.id, "attendance");
                const attendanceSnapshot = await getDocs(attendanceRef);

                attendanceSnapshot.forEach((attendanceDoc) => {
                    const attendanceData = attendanceDoc.data();

                    // Map fields safely to match what your UI elements expect
                    combinedLogs.push({

                        id: attendanceDoc.id,

                        uid: userData.uid,

                        fullName: userData.fullName,

                        employeeId: userData.employeeId,

                        email: userData.email,

                        photoURL: userData.photoURL,

                        role: userData.role,

                        createdAt: userData.createdAt,

                        updatedAt: userData.updatedAt,

                        checkInStr: attendanceData.checkIn,

                        checkOutStr: attendanceData.checkOut,

                        locationName: attendanceData.location,

                        dateStr: attendanceData.date,

                        status: attendanceData.status

                    });
                });
            }

            // Optional: Sort by your custom string date/time if needed
            // For now, setting logs directly
            setLogs(combinedLogs);

            // Calculate active users
            // Count users whose latest attendance record has no checkout time
// Save logs
setLogs(combinedLogs);

// Today's date
const today = new Date().toISOString().split("T")[0];

// Find unique users who have attendance today
const activeTodayUsers = new Set(
    combinedLogs
        .filter(log => log.dateStr === today)
        .map(log => log.uid)
);

// Update badge
setActiveTodayCount(activeTodayUsers.size);
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    // ⏱ UPDATED SESSION DURATION TO HANDLE STRINGS
    const getDuration = (date, checkIn, checkOut) => {
    // User is still logged in
    if (!checkOut || checkOut.trim() === "") {
        return "Active";
    }

    try {
        const login = new Date(`${date} ${checkIn}`);
        const logout = new Date(`${date} ${checkOut}`);

        const diff = logout - login;

        if (isNaN(diff) || diff < 0) return "-";

        const hours = Math.floor(diff / (1000 * 60 * 60));
const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
const seconds = Math.floor((diff % (1000 * 60)) / 1000);

if (hours > 0) {
    return `${hours}h ${minutes}m`;
}

if (minutes > 0) {
    return `${minutes}m`;
}

return `${seconds}s`;
    } catch {
        return "-";
    }
};

    const filteredLogs = logs
        .filter((log) =>
            log.fullName
                ?.toLowerCase()
                .includes(searchTerm.toLowerCase())
        )
        .sort((a, b) => {

            switch (sortBy) {

                case "az":
                    return a.fullName.localeCompare(b.fullName);

                case "za":
                    return b.fullName.localeCompare(a.fullName);

                case "status":
                    return a.status.localeCompare(b.status);

                case "login":
                    return a.checkInStr.localeCompare(b.checkInStr);

                case "logout":
                    return (a.checkOutStr || "")
                        .localeCompare(b.checkOutStr || "");

                case "oldest":
                    return a.dateStr.localeCompare(b.dateStr);

                case "newest":
                default:
                    return b.dateStr.localeCompare(a.dateStr);
            }

        });

    return (
        <>
            <Navbar />
            <div className="dashboard-page">
                {/* PAGE HEADER */}
                <div className="dashboard-header">
                    <h1 className="animated-title">
                        <span>Realtime</span>
                        <span>Geo</span>
                        <span>Attendance</span>
                    </h1>

                    <div className="active-badge">
                        <span className="active-dot"></span>
                        {activeTodayCount} Users Active Today
                    </div>
                </div>
                <div className="search-bar-wrapper">
                    <span className="search-icon">🔍</span>
                    <input
                        type="text"
                        placeholder="Search users by name..."
                        className="search-input"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="table-toolbar">

                    <div className="table-info">
                        👥 Showing
                        <span className="table-info-number">
                            {filteredLogs.length}
                        </span>
                        records
                    </div>

                    <div className="sort-box">

                        <label>Sort :</label>

                        <select
                            value={sortBy}
                            onChange={(e) =>
                                setSortBy(e.target.value)
                            }
                        >

                            <option value="newest">
                                Newest First
                            </option>

                            <option value="oldest">
                                Oldest First
                            </option>

                            <option value="az">
                                Name (A → Z)
                            </option>

                            <option value="za">
                                Name (Z → A)
                            </option>

                            <option value="login">
                                Login Time
                            </option>

                            <option value="logout">
                                Logout Time
                            </option>

                            <option value="status">
                                Status
                            </option>

                        </select>

                    </div>

                </div>

                {/* 📋 TABLE */}
                <div className="table-card">
                    <table className="attendance-table">
                        <thead>
                            <tr>
                                <th>Status</th>
                                <th>Name</th>
                                <th>Employee ID</th>
                                <th>Email</th>
                                <th>Date</th>
                                <th>Login</th>
                                <th>Logout</th>
                                <th>Duration</th>
                                <th>Location</th>
                            </tr>
                        </thead>

                        <tbody>

                            {loading ? (

                                <tr>
                                    <td colSpan="8">

                                        <div className="table-loader">

                                            <div className="spinner"></div>

                                            <p>Loading attendance records...</p>

                                        </div>

                                    </td>
                                </tr>

                            ) : filteredLogs.length === 0 ? (

                                <tr>
                                    <td
                                        colSpan="8"
                                        style={{
                                            textAlign: "center",
                                            padding: "40px"
                                        }}
                                    >
                                        No attendance records found
                                    </td>
                                </tr>

                            ) : (

                                filteredLogs.map((log) => (

                                    <tr
                                        key={log.id}
                                        className="clickable-row"
                                        onClick={() => setSelectedUser(log)}
                                    >

                                        <td>
                                            <span
                                                className={`status-pill ${log.status === "Present"
                                                    ? "active"
                                                    : "out"
                                                    }`}
                                            >
                                                {log.status}
                                            </span>
                                        </td>

                                        <td>{log.fullName}</td>
                                        <td>
                                            <span className="employee-id-badge">
                                                🆔 {log.employeeId || "N/A"}
                                            </span>
                                        </td>


                                        <td>{log.email}</td>

                                        <td>{log.dateStr}</td>

                                        <td>{log.checkInStr}</td>

                                        <td>{log.checkOutStr || "—"}</td>

                                        <td>{getDuration(log.dateStr, log.checkInStr, log.checkOutStr)}</td>

                                        <td>{log.locationName}</td>

                                    </tr>

                                ))

                            )}

                        </tbody>
                    </table>
                </div>
                {selectedUser && (

                    <div
                        className="details-overlay"
                        onClick={() => setSelectedUser(null)}
                    >

                        <div
                            className="details-modal"
                            onClick={(e) => e.stopPropagation()}
                        >

                            <div className="details-header">

                                <div className="details-avatar">

                                    {selectedUser.photoURL ? (

                                        <img
                                            src={selectedUser.photoURL}
                                            alt=""
                                        />

                                    ) : (

                                        selectedUser.fullName
                                            ?.charAt(0)
                                            .toUpperCase()

                                    )}

                                </div>

                                <div>

                                    <h2>{selectedUser.fullName}</h2>

                                    <p>{selectedUser.email}</p>

                                </div>

                            </div>

                            <div className="details-grid">

                                <div>

                                    <strong>Employee ID</strong>

                                    <span>{selectedUser.employeeId || "N/A"}</span>

                                </div>

                                <div>

                                    <strong>UID</strong>

                                    <span>{selectedUser.uid}</span>

                                </div>

                                <div>

                                    <strong>Status</strong>

                                    <span>{selectedUser.status}</span>

                                </div>

                                <div>

                                    <strong>Role</strong>

                                    <span>{selectedUser.role || "User"}</span>

                                </div>

                                <div>

                                    <strong>Date</strong>

                                    <span>{selectedUser.dateStr}</span>

                                </div>

                                <div>

                                    <strong>Login</strong>

                                    <span>{selectedUser.checkInStr}</span>

                                </div>

                                <div>
                                    <strong>Logout</strong>
                                    <span>{selectedUser.checkOutStr || "—"}</span>
                                </div>

                                <div>

                                    <strong>Location</strong>

                                    <span>{selectedUser.locationName}</span>

                                </div>

                                <div>

                                    <strong>Created At</strong>

                                    <span>{selectedUser.createdAt || "-"}</span>

                                </div>

                                <div>

                                    <strong>Updated At</strong>

                                    <span>{selectedUser.updatedAt || "-"}</span>

                                </div>

                            </div>

                            <button
                                className="close-details-btn"
                                onClick={() => setSelectedUser(null)}
                            >

                                Close

                            </button>

                        </div>

                    </div>

                )}
            </div>
        </>
    );
}

export default Home;