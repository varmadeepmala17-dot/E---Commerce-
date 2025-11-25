import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import ProductList from "../productviews/ProductList";
import BillByID from "./BillByID";
import EditCustomerProfile from "./EditCustomerProfile";
import "../index.css";
import "./CustomerHome.css";

function CustomerHome() {
  const [user, setUser] = useState(null);
  const [isshowplist, setIsShowPList] = useState(false);
  const [isshowbill, setIsShowBill] = useState(false);
  const [isEditProfile, setIsEditProfile] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const localData = localStorage.getItem("userSession");
    const sessionData = sessionStorage.getItem("userSession");
    const userData = localData || sessionData;

    if (!userData) {
      alert("Session expired. Please log in again.");
      navigate("/customermain/customerlogin");
    } else {
      setUser(JSON.parse(userData));
    }
  }, [navigate]);

  const handleLogout = () => {
    if (window.confirm("Are you sure you want to logout?")) {
      localStorage.removeItem("userSession");
      sessionStorage.removeItem("userSession");
      localStorage.removeItem("customertoken");
      navigate("/customermain/customerlogin");
    }
  };

  if (!user) return null;

  return (
    <div className="customer-home">
      {/* --- Top Bar --- */}
      <header
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          backgroundColor: "#007bff",
          color: "white",
          padding: "8px 15px",
          borderRadius: "6px",
          marginBottom: "15px",
          flexWrap: "wrap",
          
        }}
      >
        {/* Left: Title */}
        <h3 style={{ margin: 0, flex: "1 1 auto" }}>Customer Home</h3>

        {/* Center: Customer Info */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            flex: "2 1 auto",
            justifyContent: "center",
          }}
        >
          <img
            src={`http://localhost:9191/customer/getimage/${user.cpicname}`}
            alt="Customer"
            height={45}
            width={45}
            style={{
              borderRadius: "50%",
              border: "2px solid white",
              objectFit: "cover",
            }}
          />
          <span style={{ fontWeight: "bold" }}>Welcome, {user.cfname}</span>

          <button
            type="button"
            className="btn btn-warning btn-sm"
            onClick={() => setIsEditProfile((prev) => !prev)}
          >
            Edit Profile
          </button>
        </div>

        {/* Right: Action Buttons */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            flex: "1 1 auto",
            justifyContent: "flex-end",
          }}
        >
          <button
            type="button"
            onClick={() => setIsShowPList((prev) => !prev)}
            className="btn btn-light btn-sm"
          >
            Shopping
          </button>

          <button
            type="button"
            onClick={() => setIsShowBill((prev) => !prev)}
            className="btn btn-warning btn-sm"
          >
            Show Bills
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="btn btn-danger btn-sm"
          >
            Logout
          </button>
        </div>
      </header>

      {/* --- Main Content --- */}
      <div className="customer-content">
        {isshowplist && <ProductList data={user.Cid} />}
        {isshowbill && <BillByID data={user.Cid} />}

        {isEditProfile && (
          <EditCustomerProfile
            user={user}
            onClose={() => setIsEditProfile(false)}
            onUpdate={(updatedUser) => {
              setUser({
                cfname: updatedUser.CustomerName,
                cpicname: updatedUser.CPicName,
                Cid: updatedUser.Cid,
              });

              const updatedSession = {
                cfname: updatedUser.CustomerName,
                cpicname: updatedUser.CPicName,
                Cid: updatedUser.Cid,
              };

              if (localStorage.getItem("userSession")) {
                localStorage.setItem("userSession", JSON.stringify(updatedSession));
              } else {
                sessionStorage.setItem("userSession", JSON.stringify(updatedSession));
              }
            }}
          />
        )}
      </div>

      {/* --- Footer --- */}
      <footer className="footer-marquee">
        <marquee>www.sabkuchmiltahai.com</marquee>
      </footer>
    </div>
  );
}

export default CustomerHome;
