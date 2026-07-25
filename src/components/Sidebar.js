import React from "react";
import { NavLink } from "react-router-dom";
import "./Sidebar.css";

function Sidebar() {
    return (
        <aside className="sidebar">
            <h3 className="sidebar-title">Monitoring</h3>

            <nav className="sidebar-nav">
                <NavLink to="/dashboard" className="sidebar-link">
                <span>📊</span> Overview
                </NavLink>

            </nav>
        </aside>
    );
}

export default Sidebar;
