import React, { useEffect, useState } from "react";
import {
    collection,
    onSnapshot,
    query,
    orderBy
} from "firebase/firestore";
import { db } from "../firebase";
import Navbar from "../components/Navbar";
import DashboardLayout from "./DashboardLayout";
import "./Dashboard.css";

export default function Sessions() {
    const [logs, setLogs] = useState([]);
    useEffect(() => {
        const q = query(
            collection(db, "attendanceLogs"),
            orderBy("loginTime", "desc")
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const data = snapshot.docs.map((doc) => ({
                id: doc.id,
                ...doc.data(),
            }));

            setLogs(data);
        });

        return () => unsubscribe();
    }, []);
    return (
        <>
            <Navbar />
            <DashboardLayout>
            <div className="dashboard-container">
                <h1 className="dashboard-title">Recent User Sessions</h1>

                <div className="table-card">
                    <table>
                        <thead>
                            <tr>
                                <th>Status</th>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Login Time</th>
                                <th>Location</th>
                            </tr>
                        </thead>

                        <tbody>
                            {logs.length === 0 ? (
                                <tr>
                                    <td colSpan="5" style={{ textAlign: "center" }}>
                                        No sessions found
                                    </td>
                                </tr>
                            ) : (
                                logs.slice(0, 20).map((log) => (
                                    <tr key={log.id}>
                                        <td>
                                            <span
                                                className={`pill ${log.logoutTime ? "out" : "active"
                                                    }`}
                                            >
                                                {log.logoutTime
                                                    ? "Logged out"
                                                    : "Active"}
                                            </span>
                                        </td>

                                        <td>{log.name || "-"}</td>
                                        <td>{log.email}</td>

                                        <td>
                                            {log.loginTime
                                                ? log.loginTime
                                                    .toDate()
                                                    .toLocaleString()
                                                : "-"}
                                        </td>

                                        <td>
                                            {log.location?.lat
                                                ? `${log.location.lat.toFixed(
                                                    2
                                                )}, ${log.location.lng.toFixed(
                                                    2
                                                )}`
                                                : "Not shared"}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
            </DashboardLayout>
        </>
    );
}
