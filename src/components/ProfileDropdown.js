import React, { useState, useEffect } from "react";
import { signOut, updateProfile } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { doc, updateDoc } from "firebase/firestore";
import { auth, db } from "../firebase";
import "./ProfileDropdown.css";

function ProfileDropdown({ userData, setUserData, close }) {
    const [name, setName] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    // Sync input state if userData changes asynchronously
    useEffect(() => {
        if (userData) {
            setName(userData.fullName || "");
        }
    }, [userData]);

    const getTargetCollection = () => {
        if (userData?.role === "admin") {
            return "admins";
        }
        return "users";
    };

    // ✅ LOGOUT
    const handleLogout = async () => {
        close();
        await signOut(auth);
        navigate("/");
    };

    // ✅ AUTOMATIC BACKGROUND CROP & UPLOAD
    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (!file || !auth.currentUser) return;

        setLoading(true);

        const reader = new FileReader();
        reader.onload = (event) => {
            const img = new Image();
            img.onload = async () => {
                const canvas = document.createElement("canvas");
                const ctx = canvas.getContext("2d");
                const size = 200; // Output avatar dimensions

                canvas.width = size;
                canvas.height = size;

                // Mathematical center-cropping configuration
                const minSide = Math.min(img.width, img.height);
                const sx = (img.width - minSide) / 2;
                const sy = (img.height - minSide) / 2;

                ctx.drawImage(
                    img,
                    sx,
                    sy,
                    minSide,
                    minSide,
                    0,
                    0,
                    size,
                    size
                );

                // Compress image to Base64 data string
                const compressed = canvas.toDataURL("image/jpeg", 0.6);

                try {
                    const uid = auth.currentUser.uid;
                    const collectionName = getTargetCollection();

                    await updateDoc(doc(db, collectionName, uid), {
                        photoURL: compressed,
                    });

                    if (setUserData) {
                        setUserData((prev) => ({
                            ...prev,
                            photoURL: compressed,
                        }));
                    }

                    close();
                } catch (err) {
                    console.error("Image processing error:", err);
                    alert("Error saving profile picture: " + err.message);
                } finally {
                    setLoading(false);
                }
            };

            img.src = event.target.result;
        };
        reader.readAsDataURL(file);
    };

    // ✅ SAVE NAME ONLY
    const handleSaveName = async () => {
        if (!auth.currentUser || !name.trim()) return;

        setLoading(true);

        try {
            const uid = auth.currentUser.uid;
            const collectionName = getTargetCollection();

            await updateDoc(doc(db, collectionName, uid), {
                fullName: name.trim(),
                updatedAt: new Date().toISOString(),
            });
            await updateProfile(auth.currentUser, {
                displayName: name.trim(),
            });
            if (setUserData) {
                setUserData((prev) => ({
                    ...prev,
                    fullName: name.trim(),
                }));
            }

            close();
        } catch (err) {
            console.error("Name update failed:", err);
            alert("Error writing data to database: " + err.message);
        }

        setLoading(false);
    };

    return (
        <div className="profile-dropdown">
            <div className="profile-header">
                <div className="profile-avatar">
                    {userData?.photoURL ? (
                        <img src={userData.photoURL} alt="avatar" />
                    ) : (
                        <span>
                            {(
                                userData?.fullName ||
                                auth.currentUser?.displayName ||
                                auth.currentUser?.email ||
                                "U"
                            )
                                .charAt(0)
                                .toUpperCase()}
                        </span>
                    )}
                </div>

                <div className="profile-info">
                    <span className="profile-name">
                        {userData?.fullName || "User"}
                    </span>
                    <span className="profile-email">
                        {userData?.email || auth.currentUser?.email}
                    </span>
                </div>
            </div>

            <div className="profile-body">
                <label>Display name</label>
                <input
                    type="text"
                    value={name}
                    placeholder="Display Name"
                    onChange={(e) => setName(e.target.value)}
                    disabled={loading}
                />

                <button
                    className="save-btn"
                    onClick={handleSaveName}
                    disabled={loading}
                >
                    {loading ? "Saving..." : "Save"}
                </button>

                <label className={`upload-btn ${loading ? "disabled" : ""}`}>
                    {loading ? "Processing..." : "Change photo"}
                    <input
                        type="file"
                        accept="image/*"
                        hidden
                        onChange={handleFileChange}
                        disabled={loading}
                    />
                </label>

                <button className="logout-btn" onClick={handleLogout} disabled={loading}>
                    Logout
                </button>
            </div>
        </div>
    );
}

export default ProfileDropdown;