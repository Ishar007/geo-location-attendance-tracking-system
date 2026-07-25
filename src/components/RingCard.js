import React from "react";

function RingCard({ label, value, total, color, subtext }) {
    // 1. Prevent division by zero and calculate the actual percentage
    const currentTotal = total || 1;
    const percentage = Math.min(Math.round((value / currentTotal) * 100), 100);

    // 2. SVG Circle Mathematics (Radius = 40 means Circumference = ~251.2)
    const radius = 50;
    const circumference = 2 * Math.PI * radius; // 251.32
    const strokeDashoffset = circumference - (percentage / 100) * circumference;

    return (
        <div className="ring-card">
            <h3>{label}</h3>
            
            <div className="svg-container" style={{ position: "relative", width: "120px", height: "120px", margin: "0 auto" }}>
                
                <svg width="140" height="140" viewBox="0 0 120 120">
                    {/* Background Track Ring */}
                    <circle
                        cx="60"
                        cy="60"
                        r={radius}
                        stroke="#e2e8f0"
                        strokeWidth="8"
                        fill="none"
                    />
                    {/* Active Progress Ring */}
                    <circle
                        cx="60"
                        cy="60"
                        r={radius}
                        stroke={color}
                        strokeWidth="8"
                        fill="none"
                        strokeDasharray={circumference}
                        strokeDashoffset={strokeDashoffset}
                        strokeLinecap="round"
                        transform="rotate(-90 60 60)"
                        style={{ transition: "stroke-dashoffset 0.5s ease-in-out" }}
                    />
                </svg>
                
                {/* Centered Percentage Text */}
                <div className="ring-text" >
                    {percentage}%
                </div>
            </div>

            <p className="subtext">{subtext}</p>
        </div>
    );
}

export default RingCard;