import React, { useState, useEffect } from "react";
import axios from "axios";
import VenderForgotPassword from "./VenderForgotPassword";
import VenderHome from "./VenderHome";

function VenderLogin() {
  const [vuid, setVuid] = useState("");
  const [vupass, setVupass] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [vender, setVender] = useState(null);
  const [showForgot, setShowForgot] = useState(false);

  // --- Load session if exists ---
  useEffect(() => {
    const savedSession = localStorage.getItem("venderSession");
    if (savedSession) {
      setVender(JSON.parse(savedSession));
    }
    const savedUid = localStorage.getItem("venderUID");
    const savedPass = localStorage.getItem("venderUPass");
    if (savedUid && savedPass) {
      setVuid(savedUid);
      setVupass(savedPass);
      setRememberMe(true);
    }
  }, []);

  const handleLogin = async () => {
    try {
      const res = await axios.post("http://localhost:9191/vender/login", {
        vuid,
        vupass,
      });

      if (res.data && res.data.VUserId) {
        setVender(res.data);
        localStorage.setItem("venderSession", JSON.stringify(res.data));

        if (rememberMe) {
          localStorage.setItem("venderUID", vuid);
          localStorage.setItem("venderUPass", vupass);
        } else {
          localStorage.removeItem("venderUID");
          localStorage.removeItem("venderUPass");
        }
      } else {
        alert("Invalid login");
      }
    } catch (err) {
      console.error(err);
      alert("Login failed");
    }
  };

  const handleLogout = () => {
    setVender(null);
    localStorage.removeItem("venderSession");
  };

  if (showForgot) {
    return <VenderForgotPassword onBack={() => setShowForgot(false)} />;
  }

  if (vender) {
    return <VenderHome vender={vender} onLogout={handleLogout} />;
  }

  return (
    <div style={{ margin: 20 }}>
      <h3>Vendor Login</h3>
      <input
        type="text"
        placeholder="Vendor User ID"
        value={vuid}
        onChange={(e) => setVuid(e.target.value)}
      />
      <br />
      <input
        type="password"
        placeholder="Password"
        value={vupass}
        onChange={(e) => setVupass(e.target.value)}
      />
      <br />
      <label>
        <input
          type="checkbox"
          checked={rememberMe}
          onChange={(e) => setRememberMe(e.target.checked)}
        />
        Remember Me
      </label>
      <br />
      <button onClick={handleLogin}>Login</button>
      <button onClick={() => setShowForgot(true)}>Forgot Password?</button>
    </div>
  );
}

export default VenderLogin;
