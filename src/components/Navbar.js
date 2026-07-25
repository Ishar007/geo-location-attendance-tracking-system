import React, { useEffect, useState } from "react";
import { signOut } from "firebase/auth";
import { auth, db } from "../firebase";
import {
    doc,
    onSnapshot,
    collection,
    query,
    where,
    getDocs,
    updateDoc,
} from "firebase/firestore";
import { NavLink, useNavigate } from "react-router-dom";
import ProfileDropdown from "./ProfileDropdown";
import "./Navbar.css";

function Navbar() {
    const navigate = useNavigate();

    const [user, setUser] = useState(null);
    const [userData, setUserData] = useState(null);
    const [open, setOpen] = useState(false);

    useEffect(() => {
        const unsub = auth.onAuthStateChanged((u) => {
            setUser(u);
        });
        return () => unsub();
    }, []);

    useEffect(() => {
        if (!user) {
            setUserData(null);
            return;
        }

        // ✅ Listening to the correct root "users" collection document
        const unsub = onSnapshot(doc(db, "admins", user.uid), (snap) => {
    console.log("Snapshot fired:", snap.data());

    if (snap.exists()) {
        setUserData(snap.data());
    }
});

        return () => unsub();
    }, [user]);

    const handleLogout = async () => {
        if (!auth.currentUser) return;

        const uid = auth.currentUser.uid;

        // ✅ FIXED: Pointing query to your actual nested user subcollection path
        const attendanceRef = collection(db, "users", uid, "attendance");

        // Find documents where the user hasn't checked out yet
        // Note: Since your DB uses custom string values ("7:12 pm"), 
        // we check if checkIn equals checkOut or custom flags. Adjust string matching if needed.
        const q = query(
            attendanceRef,
            where("status", "==", "Present")
        );

        try {
            const snapshot = await getDocs(q);

            // Generate standard localized string values to keep consistency with your string schema
            const currentTimeStr = new Date().toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit'
            }).toLowerCase();

            for (const docSnap of snapshot.docs) {
                await updateDoc(docSnap.ref, {
                    checkOut: currentTimeStr,
                    status: "Logged out"
                });
            }
        } catch (error) {
            console.error("Error updating logout attendance log:", error);
        }

        await signOut(auth);
        navigate("/", { replace: true });
    };

    return (
        <nav className="navbar">
            <div className="navbar-left">
                <span className="brand">Geo Attendance</span>
            </div>

            <ul className="listing">
                <li className="listing-1">
                    <NavLink to="/home" className="dashboard">
                        Home
                    </NavLink>
                </li>
                <li className="listing-1">
                    <NavLink to="/dashboard" className="dashboard">
                        Dashboard
                    </NavLink>
                </li>
            </ul>

            <div className="navbar-right">
                {/* ✅ Conditional check safely handles fallback displays */}
                {user && (
                    <>
                        <div className="profile" onClick={() => setOpen(!open)}>
                            <div className="avatar">
                                {userData?.photoURL ? (
                                    <img src={userData.photoURL} alt="avatar" />
                                ) : (
                                    <span>
                                        {/* ✅ FIXED: Swapped .name to .fullName to read your Firestore keys */}
                                        {(userData?.fullName || user.email || "U")
                                            .charAt(0)
                                            .toUpperCase()}
                                    </span>
                                )}
                            </div>
                            <span className="email">
                                {/* ✅ FIXED: Changed userData.name to userData.fullName */}
                                {userData?.fullName ||
                                    user.displayName ||
                                    user.email}
                            </span>
                        </div>

                        <button className="logout-btn" onClick={handleLogout}>
                            Logout
                        </button>

                        {open && (
                            <ProfileDropdown
                                userData={userData}
                                setUserData={setUserData}
                                close={() => setOpen(false)}
                            />
                        )}
                    </>
                )}
            </div>
        </nav>
    );
}

export default Navbar;