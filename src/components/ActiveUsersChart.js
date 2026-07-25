import React, { useEffect, useState } from "react";
import {
    collection,
    onSnapshot,
    query,
    orderBy,
} from "firebase/firestore";
import { db } from "../firebase";
import "../pages/ActiveUsers.css";
import Navbar from "./Navbar";
import DashboardLayout from "../pages/DashboardLayout";

function ActiveUsers() {
    const [activeUsers, setActiveUsers] = useState([]);


    useEffect(() => {
        const q = query(
            collection(db, "attendanceLogs"),
            orderBy("loginTime", "desc")
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const users = [];

            console.log("Total docs:", snapshot.size);

            snapshot.forEach((doc) => {
                const data = doc.data();

                console.log("DOC:", doc.id, data);

                if (
                    typeof data.uid === "string" &&
                    data.uid?.toLowerCase().startsWith("user_") &&
                    !data.logoutTime
                ) {
                    users.push({
                        id: doc.id,
                        ...data,
                    });
                }
            });

            console.log("Filtered users:", users.length);

            setActiveUsers(users);
        });
        return () => unsubscribe();
    }, []);



    return (
        <>
            <Navbar />

            <DashboardLayout>
                <div className="active-users-page">
                    <div className="active-users-hero">
                        <h1 className="active-users-title">
                            <span className="title">Active</span>
                            <span className="title">App</span>
                            <span className="title">Users</span>

                        </h1>

                        <div className="active-users-card">
                            <table className="active-users-table">
                                <thead>
                                    <tr>
                                        <th>Activity</th>
                                        <th>Name</th>
                                        <th>Email</th>
                                        <th>Session</th>
                                        <th>Location</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {activeUsers.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan="5"
                                                className="empty-state"
                                            >
                                                No active users
                                            </td>
                                        </tr>
                                    ) : (
                                        activeUsers.map((user) => (
                                            <tr key={user.id}>
                                                <td>
                                                    <span className="status-pill active">
                                                        Active
                                                    </span>
                                                </td>

                                                <td>{user.name || "—"}</td>

                                                <td>{user.email}</td>

                                                <td>
                                                    {
                                                        user.loginTime
                                                            ? `${Math.floor(
                                                                (Date.now() -
                                                                    user.loginTime
                                                                        .toDate()
                                                                        .getTime()) /
                                                                3600000
                                                            )}h`
                                                            : "-"
                                                    }
                                                </td>

                                                <td>
                                                    {user.location?.lat
                                                        ? `${user.location.lat.toFixed(
                                                            4
                                                        )}, ${user.location.lng.toFixed(
                                                            4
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
                </div>
            </DashboardLayout>
        </>
    );
}

export default ActiveUsers;
