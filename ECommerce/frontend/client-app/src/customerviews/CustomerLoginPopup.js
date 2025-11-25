
import React, { useState, useEffect } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import "../customerviews/CustomerLoginPopup.css";

function CustomerLoginPopup({ onClose, onLoginSuccess }) {
  const [uid, setUId] = useState("");
  const [upass, setUPass] = useState("");
  const [isChecked, setIsChecked] = useState(false);

  useEffect(() => {
    const myCookies = Cookies.get("auth");
    if (myCookies) {
      const obj = JSON.parse(myCookies);
      setUId(obj.username);
      setUPass(obj.password);
    }
  }, []);

  const handleLoginButton = () => {
    axios
      .post("http://localhost:9191/customer/login", {
        CUserId: uid,
        CUserPass: upass,
      })
      .then((res) => {
        if (res.data.CUserId) {
          if (res.data.Status === "Inactive") {
            alert("User not active. Please wait for admin activation.");
            return;
          }

          // ✅ Remember Me -> store cookies
          if (isChecked) {
            Cookies.set(
              "auth",
              JSON.stringify({ username: uid, password: upass }),
              { expires: 7 }
            );
          }

          const sessionData = {
            cfname: res.data.CustomerName,
            cpicname: res.data.CPicName,
            cid: res.data.Cid,
          };

          if (isChecked) {
            localStorage.setItem("userSession", JSON.stringify(sessionData));
          } else {
            sessionStorage.setItem("userSession", JSON.stringify(sessionData));
          }

          onLoginSuccess(sessionData);
          onClose();
        } else {
          alert("Invalid Id/Password");
        }
      })
      .catch((err) => alert("Login failed: " + err.message));
  };

  return (
    <div className="login-popup-overlay">
      <div className="login-popup-container">
        <span className="login-popup-close" onClick={onClose}>
          ✖
        </span>

        <h4>Customer Login</h4>

        <input
          type="text"
          placeholder="User Id"
          value={uid}
          onChange={(e) => setUId(e.target.value)}
        />
        <input
          type="password"
          placeholder="Password"
          value={upass}
          onChange={(e) => setUPass(e.target.value)}
        />

        <div className="remember-me">
          <input
            type="checkbox"
            checked={isChecked}
            onChange={(e) => setIsChecked(e.target.checked)}
          />
          <span>Remember Me</span>
        </div>

        <button onClick={handleLoginButton}>Login</button>
      </div>
    </div>
  );
}

export default CustomerLoginPopup;
