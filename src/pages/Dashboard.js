import React, { useEffect, useRef, useState } from "react";
import {
    collectionGroup,
    onSnapshot,
    query,
    orderBy
} from "firebase/firestore";

import {auth, db } from "../firebase";
import Navbar from "../components/Navbar";
import StatCard from "../components/Statcard";
import RingCard from "../components/RingCard";
import DashboardLayout from "./DashboardLayout";
import { onAuthStateChanged } from "firebase/auth";


import "./Dashboard.css";

function Dashboard() {
    const [logs, setLogs] = useState([]);
    const chartRef = useRef(null);
    const [chartVisible, setChartVisible] = useState(false);
    // 1. Data Fetching
    
useEffect(() => {

    let unsubscribeSnapshot = () => {};

    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {

        // User logged out
        if (!user) {
            setLogs([]);
            return;
        }

        const q = query(
            collectionGroup(db, "attendance"),
            orderBy("date", "desc")
        );

        unsubscribeSnapshot = onSnapshot(q, (snap) => {
            const data = snap.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
            }));

            setLogs(data);
        });

    });

    return () => {
        unsubscribeSnapshot();
        unsubscribeAuth();
    };

}, []);


    // 2. Safe DateTime Parser
    const parseDateTime = (dateStr, timeStr) => {
        if (!dateStr || !timeStr) return null;
        try {
            const cleanTime = timeStr.trim().toLowerCase();
            const [time, modifier] = cleanTime.split(/\s+/);
            if (!time) return null;

            let [hours, minutes] = time.split(":");
            hours = parseInt(hours, 10);
            minutes = parseInt(minutes, 10);

            if (isNaN(hours) || isNaN(minutes)) return null;

            if (modifier === "pm" && hours < 12) {
                hours += 12;
            }
            if (modifier === "am" && hours === 12) {
                hours = 0;
            }

            const formattedHours = String(hours).padStart(2, "0");
            const formattedMinutes = String(minutes).padStart(2, "0");

            const generatedDate = new Date(`${dateStr}T${formattedHours}:${formattedMinutes}:00`);
            return !isNaN(generatedDate.getTime()) ? generatedDate : null;
        } catch (e) {
            return null;
        }
    };

    const todayObj = new Date();
    const todayStr = todayObj.toISOString().split("T")[0];

    // KPIs & Derivations
    const totalSessions = logs.length;
    // Count unique active users (logged in but not logged out)
    // ===== Today's Active Users (Unique Users) =====

    // Today's records only


    // Count each user only once
    const uniqueUsersToday = {};

    ;

    // Records created today
    const todaySessionsArray = logs.filter(
        (log) => log.date === todayStr
    );

    // Total login records today
    const todaySessions = todaySessionsArray.length;


    todaySessionsArray.forEach((log) => {
        if (!uniqueUsersToday[log.uid]) {
            uniqueUsersToday[log.uid] = true;
        }
    });

    const activeTodayCount = Object.keys(uniqueUsersToday).length;
    const loggedOutCount = logs.filter(
        log =>
            log.checkOut &&
            log.checkOut.trim() !== ""
    ).length;
    // AVERAGE  SESSION DURATION
    const totalDurationMins = logs.reduce((acc, curr) => {
        if (curr.totalMinutes !== undefined && !isNaN(curr.totalMinutes)) {
            return acc + Number(curr.totalMinutes);
        }
        const login = parseDateTime(curr.date, curr.checkIn);
        const logout = parseDateTime(curr.date, curr.checkOut);
        if (login && logout && logout >= login) {
            return acc + Math.floor((logout - login) / 60000);
        }
        return acc;
    }, 0);

    const avgMinutes = totalSessions ? Math.floor(totalDurationMins / totalSessions) : 0;
    const avgHours = Math.floor(avgMinutes / 60);
    const avgRemainingMins = avgMinutes % 60;
    const avgSessionDuration = `${avgHours}h ${avgRemainingMins}m`;

    // PEAK LOGIN HOUR
    const hourCounts = {};
    logs.forEach(log => {
        const login = parseDateTime(log.date, log.checkIn);
        if (login) {
            const hour = login.getHours();
            hourCounts[hour] = (hourCounts[hour] || 0) + 1;
        }
    });

    const peakHour = Object.keys(hourCounts).length
        ? Object.keys(hourCounts).reduce((a, b) => hourCounts[a] > hourCounts[b] ? a : b)
        : "--";

    // LAST ACTIVITY
    const latestLog = logs[0];
    const lastActivity = latestLog?.checkIn || "--";

    // LOCATION
    const locationSharedUsers = logs.filter(l => l.location).length;
    const locationSharedPercent = totalSessions ? Math.round((locationSharedUsers / totalSessions) * 100) : 0;

    // WEEKLY OVERVIEW TRACKING
    const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    // Current week's Sunday
    const today = new Date();

    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay());
    startOfWeek.setHours(0, 0, 0, 0);

    // Current week's Saturday
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    endOfWeek.setHours(23, 59, 59, 999);

    // Initialize counts
    const attendanceMap = {
        Sun: 0,
        Mon: 0,
        Tue: 0,
        Wed: 0,
        Thu: 0,
        Fri: 0,
        Sat: 0
    };

    // Count ONLY this week's records
    logs.forEach((log) => {
        if (!log.date) return;

        const logDate = new Date(`${log.date}T00:00:00`);

        if (
            logDate >= startOfWeek &&
            logDate <= endOfWeek
        ) {
            const day = weekDays[logDate.getDay()];
            attendanceMap[day]++;
        }
    });

    const attendanceData = weekDays.map(day => ({
        day,
        users: attendanceMap[day]
    }));


    const maxUsers = Math.max(...attendanceData.map(d => d.users), 1);

    // SVG Coordinates Calculations
    const chartWidth = 520;
    const xStep = chartWidth / (attendanceData.length - 1);

    const GRAPH_HEIGHT = 320;
    const TOP_PADDING = 40;
    const BOTTOM_PADDING = 50;

    const usableHeight = GRAPH_HEIGHT - TOP_PADDING - BOTTOM_PADDING;

    const points = attendanceData.map((item, index) => {

        const x = 40 + index * xStep;

        const ratio = item.users / Math.max(maxUsers, 1);

        const y =
            GRAPH_HEIGHT -
            BOTTOM_PADDING -
            ratio * usableHeight;

        return {
            x,
            y,
            users: item.users
        };
    });

    const polylinePoints = points.map(p => `${p.x},${p.y}`).join(" ");
    const BASE_Y = GRAPH_HEIGHT - BOTTOM_PADDING;

    const areaPath = `
M ${points[0].x} ${points[0].y}
${points.map(p => `L ${p.x} ${p.y}`).join(" ")}
L ${points[points.length - 1].x} ${BASE_Y}
L ${points[0].x} ${BASE_Y}
Z
`;

    // HEATMAP DATA
    const heatmapData = Array(24).fill(0).map((_, hour) => ({ hour, value: 0 }));
    logs.forEach((log) => {
        const login = parseDateTime(log.date, log.checkIn);
        if (login) {
            const hour = login.getHours();
            if (heatmapData[hour] !== undefined) {
                heatmapData[hour].value++;
            }
        }
    });
    const maxHeatmapValue = Math.max(...heatmapData.map(h => h.value), 1);

    // Intersection Observers for Animations
    useEffect(() => {
        const chartObserver = new IntersectionObserver(([entry]) => {
            setChartVisible(entry.isIntersecting);
        }, { threshold: 0.3 });

        if (chartRef.current) chartObserver.observe(chartRef.current);
        return () => chartObserver.disconnect();
    }, []);

    return (
        <>
            <Navbar />
            <DashboardLayout>
                <div className="dashboard-container">
                    <h1 className="dashboard-title">
                        <span className="title-word">App</span>{" "}
                        <span className="title-word">User</span>{" "}
                        <span className="title-word">Attendance</span>{" "}
                        <span className="title-word">Dashboard</span>
                    </h1>
                    <p className="dashboard-subtitle">
                        <span className="subtitle-line">
                            Monitor attendance activity, sessions and live user engagement.
                        </span>
                    </p>

                    {/* KPI CARDS */}
                    <div className="kpi-grid">
                        <div className="card-wrapper"><StatCard label="Today's Active Users" value={activeTodayCount} /></div>
                        <div className="card-wrapper"><StatCard label="Total Sessions" value={totalSessions} /></div>
                        <div className="card-wrapper"><StatCard label="Today's Logins" value={todaySessions} /></div>
                        <div className="card-wrapper"><StatCard label="Average Sessions" value={avgSessionDuration} /></div>
                        <div className="card-wrapper"><StatCard label="Peak Hour" value={peakHour !== "--" ? `${peakHour}:00` : "--"} /></div>
                        <div className="card-wrapper"><StatCard label="Last Activity" value={lastActivity} /></div>
                    </div>

                    {/* RING CARDS */}
                    <div className="ring-grid">
                        <RingCard
                            label="Today's Active Users"
                            value={activeTodayCount}
                            total={todaySessions || 1}
                            color="#22c55e"
                            subtext={`${activeTodayCount} user${activeTodayCount !== 1 ? "s" : ""} logged in today`}
                        />
                        <RingCard
                            label="Logged Out"
                            value={loggedOutCount} total={totalSessions} color="#ef4444" subtext={`${loggedOutCount} logged out`} />
                        <RingCard label="Location Shared" value={locationSharedUsers} total={totalSessions} color="#0ea5e9" subtext={`${locationSharedPercent}% sharing location`} />
                    </div>

                    <div className="charts-grid">
                        {/* WEEKLY OVERVIEW BAR CHART */}
                        <div className="custom-chart-card" ref={chartRef}>
                            <div className="chart-title"><span>Weekly Attendance Overview</span></div>
                            <div className="bar-chart">
                                {attendanceData.map((item, index) => (
                                    <div className="bar-item" key={index}>
                                        <div className="bar-value">{item.users}</div>
                                        <div
                                            className={`bar-fill ${chartVisible ? "animate-bar" : ""}`}
                                            style={{
                                                height: `${Math.max((item.users / maxUsers) * 120, 14)}px`,
                                                animationDelay: `${index * 0.12}s`
                                            }}
                                        />
                                        <p>{item.day}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* LINE CHART TREND */}
                        <div className="custom-chart-card">
                            <div className="chart-title"><span>Login Activity Trend</span></div>
                            <div className="line-chart">

                                <svg viewBox="0 0 560 320" className="line-svg">
                                    {/* Grid */}

                                    {[0, 1, 2, 3, 4].map(i => {

                                        const y = 40 + i * 57;

                                        return (

                                            <g key={i}>

                                                <line
                                                    x1="40"
                                                    x2="540"
                                                    y1={y}
                                                    y2={y}
                                                    stroke="#e6e8f7"
                                                    strokeWidth="1"
                                                />

                                                <text
                                                    x="18"
                                                    y={y + 5}
                                                    fontSize="15"
                                                    fill="#94a3b8"
                                                    fontWeight="700"
                                                >
                                                    {Math.round(maxUsers - (maxUsers / 4) * i)}
                                                </text>

                                            </g>

                                        );

                                    })}
                                    <path d={areaPath} fill="url(#areaGradient)" opacity="0.18" />
                                    <polyline
                                        fill="none"
                                        stroke="url(#lineGradient)"
                                        strokeWidth="6"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        points={polylinePoints}
                                        className={chartVisible ? "line-path animate-line" : "line-path"}
                                    />
                                    {points.map((p, index) => (
                                        <circle key={index} cx={p.x} cy={p.y} r="7" className="chart-dot" />
                                    ))}
                                    <defs>
                                        <linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                            <stop offset="0%" stopColor="#7c3aed" />
                                            <stop offset="50%" stopColor="#ec4899" />
                                            <stop offset="100%" stopColor="#f43f5e" />
                                        </linearGradient>
                                        <linearGradient id="areaGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                                            <stop offset="0%" stopColor="#ec4899" stopOpacity="0.45" />
                                            <stop offset="100%" stopColor="#7c3aed" stopOpacity="0" />
                                        </linearGradient>
                                    </defs>
                                </svg>
                            </div>
                            <div className="line-days">
                                {weekDays.map(d => <span key={d}>{d}</span>)}
                            </div>
                        </div>

                        {/* PEAK HOURS HEATMAP */}
                        <div className="analytics-card peak-hours-card">
                            <div className="chart-title"><span>Peak Activity Hours</span></div>
                            <div className="modern-heatmap">
                                {heatmapData.filter(item => item.value > 0).map((item, index) => (
                                    <div key={index} className="heatmap-row">
                                        <div className="heatmap-time">{String(item.hour).padStart(2, "0")}:00</div>
                                        <div className="heatmap-track">
                                            <div
                                                className="heatmap-fill"
                                                style={{
                                                    width: `${Math.min((item.value / maxHeatmapValue) * 100, 100)}%`,
                                                    opacity: Math.max(item.value / maxHeatmapValue, 0.3)
                                                }}
                                            />
                                        </div>
                                        <div className="heatmap-count">{item.value}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                </div>
            </DashboardLayout>
        </>
    );
}

export default Dashboard;