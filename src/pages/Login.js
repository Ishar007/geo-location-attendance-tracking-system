import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { signInWithEmailAndPassword } from "firebase/auth";
import {
    doc,
    getDoc,
} from "firebase/firestore";
import { auth, db } from "../firebase";
import "./Login.css";

function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    // ✅ CLEAR INPUTS ON PAGE LOAD
    useEffect(() => {
        setEmail("");
        setPassword("");
        setError("");
        setLoading(false);
    }, []);


    const handleSubmit = async (e) => {
        e.preventDefault();
        if (loading) return;

        setError("");
        setLoading(true);

        if (!email || !password) {
            setError("Please enter email and password");
            setLoading(false);
            return;
        }

        try {
            // 🔐 LOGIN
            const result = await signInWithEmailAndPassword(
                auth,
                email,
                password
            );

            // 🔎 FETCH USER ROLE
            const adminRef = doc(db, "admins", result.user.uid);
            const adminSnap = await getDoc(adminRef);

            if (!adminSnap.exists()) {
                throw new Error("Admin profile not found");
            }



            // 🚀 REDIRECT
            navigate("/home");
        } catch (err) {
            console.error(err);
            setError("Invalid email or password");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            <div className="login-card">
                <h1 className="login-title">Login</h1>

                <form onSubmit={handleSubmit} noValidate autoComplete="off">
                    <div className="field">
                        <label>Email</label>
                        <input
                            type="email"
                            autoComplete="new-email"
                            placeholder="Enter email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            disabled={loading}
                        />
                    </div>

                    <div className="field">
                        <label>Password</label>
                        <input
                            type="password"
                            autoComplete="new-password"
                            placeholder="Enter password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            disabled={loading}
                        />
                    </div>

                    {error && <div className="error">{error}</div>}

                    <button
                        className="login-btn"
                        type="submit"
                        disabled={loading}
                    >
                        {loading ? "Logging in..." : "Login"}
                    </button>

                    <div className="signup-text">
                        Don't have an account?{" "}
                        <span
                            className="signup-link"
                            onClick={() => navigate("/signup")}
                        >
                            Sign up
                        </span>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default Login;
