
import React from "react";
import { Link, Outlet } from "react-router-dom";
import "./VenderMain.css";

function VenderMain() {
  return (
    <div className="vendermain">
      <nav>
        <ul>
          <li><Link to="/vendermain/venderlogin">Login</Link></li>
          <li><Link to="/vendermain/venderreg">Registration</Link></li>
        </ul>
      </nav>

      <div className="vendermain-content">
        <h2 className="panel-title">Vendor Panel</h2>
        <Outlet />
      </div>
    </div>
  );
}

export default VenderMain;
