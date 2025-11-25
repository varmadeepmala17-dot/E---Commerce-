import React, { useEffect, useState } from "react";
import axios from "axios";
import Bill from "../customerviews/Bill";
import CustomerLoginPopup from "../customerviews/CustomerLoginPopup";
import "../index.css";
import "./ProductListUpdated.css";

function ProductList(props) {
  const [itemcount, setItemCount] = useState(0);
  const [selitems, setSelItems] = useState([]);
  const [quantities, setQuantities] = useState({});
  const [cid, setCId] = useState(null);
  const [customerSession, setCustomerSession] = useState(null);
  const [pcatglist, setPCatgList] = useState([]);
  const [plist, setPList] = useState([]);
  const [showLogin, setShowLogin] = useState(false);
  const [showBill, setShowBill] = useState(false);

  useEffect(() => {
   // alert("cid="+props.data)
    setCId(props.data)
    axios
      .get("http://localhost:9191/product/showproduct")
      .then((res) => setPList(res.data))
      .catch((err) => alert(err));

    axios
      .get("http://localhost:9191/productcatg/showproductcatg")
      .then((res) => setPCatgList(res.data))
      .catch((err) => alert(err));

    const session =
      sessionStorage.getItem("userSession") ||
      localStorage.getItem("userSession");
    if (session) {
      const obj = JSON.parse(session);
      setCustomerSession(obj);
      setCId(obj.cid);
    }
  }, []);

  const handleLoginSuccess = (sessionData) => {
    setCustomerSession(sessionData);
    setCId(sessionData.cid);
    setShowLogin(false);
  };

  const handleLogout = () => {
    sessionStorage.removeItem("userSession");
    localStorage.removeItem("userSession");
    setCustomerSession(null);
    setCId(null);
    setSelItems([]);
    setQuantities({});
    setItemCount(0);
    alert("You have been logged out.");
  };

  // 🛒 Buy button — adds or increases quantity
  const handleBuyButton = (pid) => {
    //alert("Please Login"+props.data)
    setCId(props.data)
    if (!props.data) {
      setShowLogin(true);
      return;
    }

    axios
      .get(`http://localhost:9191/product/showproductstatus/${pid}`)
      .then((res) => {
        if (res.data.status === "Active") {
          const selected = plist.find((item) => item.pid === pid);
          if (!selected) return;

          setSelItems((prev) => {
            const already = prev.find((i) => i.pid === pid);
            if (already) return prev; // already in cart
            return [...prev, selected];
          });

          setQuantities((prev) => ({
            ...prev,
            [pid]: (prev[pid] || 0) + 1,
          }));
          setItemCount((prev) => prev + 1);
        } else {
          alert("Product out of Stock");
        }
      })
      .catch((err) => alert(err));
  };

  // ➕ increase quantity
  const increaseQty = (pid) => {
    setQuantities((prev) => ({
      ...prev,
      [pid]: (prev[pid] || 1) + 1,
    }));
    setItemCount((prev) => prev + 1);
  };

  // ➖ decrease quantity
  const decreaseQty = (pid) => {
    setQuantities((prev) => {
      const newQty = (prev[pid] || 1) - 1;
      if (newQty <= 0) {
        setSelItems((old) => old.filter((item) => item.pid !== pid));
        return Object.fromEntries(Object.entries(prev).filter(([k]) => k !== String(pid)));
      }
      return { ...prev, [pid]: newQty };
    });
    setItemCount((prev) => (prev > 0 ? prev - 1 : 0));
  };

  const handleCheckOutButton = () => {
    if (!cid) {
      setShowLogin(true);
      return;
    }
    if (selitems.length <= 0) {
      alert("Please buy some products before checkout.");
      return;
    }
    setShowBill(true);
  };

  const handlePaymentSuccess = () => {
    setSelItems([]);
    setQuantities({});
    setItemCount(0);
    setShowBill(false);
  };

  const handleSearch = (evt) => {
    const catgId = evt.target.value;
    const url =
      catgId > 0
        ? `http://localhost:9191/product/showproductbycatgid/${catgId}`
        : "http://localhost:9191/product/showproduct";

    axios
      .get(url)
      .then((res) => setPList(res.data))
      .catch((err) => alert(err));
  };

  if (showBill) {
    return (
      <Bill
        data={{ selitems, cid, quantities }}
        onBack={() => setShowBill(false)}
        onPaymentSuccess={handlePaymentSuccess}
      />
    );
  }

  return (
    <>
      {showLogin && (
        <CustomerLoginPopup
          onClose={() => setShowLogin(false)}
          onLoginSuccess={handleLoginSuccess}
        />
      )}

      <div className={showLogin ? "blurred-content" : ""}>
        <div className="customer-info">
          {customerSession ? (
            <>
              {/* <img
                style={{ borderRadius: 50, height: 40, width: 50 }}
                src={`http://localhost:9191/customer/getimage/${customerSession.cpicname}`}
                alt={customerSession.cfname}
              />
              <span className="customer-name">{customerSession.cfname}</span> */}

              <span style={{ marginLeft: "15px", fontWeight: "bold" }}>
                🛒 {itemcount}
              </span>

              <button
                onClick={handleCheckOutButton}
                style={{
                  marginLeft: "10px",
                  backgroundColor: "#28a745",
                  color: "white",
                  border: "none",
                  padding: "5px 12px",
                  borderRadius: "5px",
                  cursor: "pointer",
                }}
              >
                Checkout
              </button>

              {/* <button
                onClick={handleLogout}
                style={{
                  marginLeft: "10px",
                  backgroundColor: "#dc3545",
                  color: "white",
                  border: "none",
                  padding: "5px 12px",
                  borderRadius: "5px",
                  cursor: "pointer",
                }}
              >
                Logout
              </button> */}
            </>
          ) : (
            <span>Customer: Guest</span>
          )}
        </div>

        <div className="containerinner">
          <div className="form-container">
            <center>
              <label>Search By Category</label>
              <select className="select" onChange={handleSearch}>
                <option value="0">All</option>
                {pcatglist.map((pcatgitem) => (
                  <option key={pcatgitem.pcatgid} value={pcatgitem.pcatgid}>
                    {pcatgitem.pcatgname}
                  </option>
                ))}
              </select>

              <div className="product-list">
                {plist.map((item) => {
                  const cname =
                    pcatglist.find((c) => c.pcatgid === item.pcatgid)
                      ?.pcatgname || "N/A";
                  const qty = quantities[item.pid] || 0;
                  return (
                    <div className="product-card" key={item.pid}>
                      <img
                        className="product-image"
                        src={`http://localhost:9191/product/getproductimage/${item.ppicname}`}
                        alt={item.pname}
                      />
                      <h4>{item.pname}</h4>
                      <p>
                        ₹{item.oprice}{" "}
                        <span className="strike">₹{item.pprice}</span>
                      </p>
                      <p>{cname}</p>

                      {qty > 0 ? (
                        <div>
                          <button onClick={() => decreaseQty(item.pid)}>-</button>
                          <span style={{ margin: "0 8px" }}>{qty}</span>
                          <button onClick={() => increaseQty(item.pid)}>+</button>
                        </div>
                      ) : (
                        <button className="buy" onClick={() => handleBuyButton(item.pid)}>
                          Buy
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </center>
          </div>
        </div>
      </div>
    </>
  );
}

export default ProductList;
