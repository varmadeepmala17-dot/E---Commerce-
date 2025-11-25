
import React, { useState, useEffect } from "react";
import EditVenderProfile from "./EditVenderProfile";
import Product from "../productviews/Product";
import Sales from "./Sales";
import VendorSales from "./VendorSales";
function VenderHome({ vender, onLogout }) {
  const [editing, setEditing] = useState(false);
  const [venderData, setVenderData] = useState(vender);
  const [isshowproduct, setIsShowProduct] = useState(false);
  const [isShrunk, setIsShrunk] = useState(false);
  const[isshowsales,setShowSales]=useState('');
   const[isshowvendorsales,setShowVendorSales]=useState('')
  // Shrink header on scroll
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) setIsShrunk(true);
      else setIsShrunk(false);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div>
      {/* --- STICKY TOP BAR --- */}
      <div
        style={{
          position: "sticky",
          top: 0,
          zIndex: 1000,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: isShrunk ? "5px 15px" : "15px 25px",
          background: "#f8f9fa",
          borderBottom: "1px solid #ddd",
          transition: "all 0.3s ease",
        }}
      >
        {/* Vendor Info */}
        <div style={{ display: "flex", alignItems: "center", gap: "15px" }}>
          <img
            src={`http://localhost:9191/vender/getimage/${venderData.VPicName}`}
            alt="Vendor"
            width={isShrunk ? 40 : 70}
            height={isShrunk ? 40 : 70}
            style={{ borderRadius: "50%", transition: "all 0.3s ease" }}
          />
          <div>
            <h3 style={{ margin: 0, fontSize: isShrunk ? "16px" : "20px", transition: "0.3s" }}>
              {venderData.VenderName}
            </h3>
            {!isShrunk && (
              <>
                <p style={{ margin: 0, fontSize: "14px" }}>Email: {venderData.VEmail}</p>
                <p style={{ margin: 0, fontSize: "14px" }}>Contact: {venderData.VContact}</p>
              </>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: "flex", gap: "10px" }}>
          <button
            onClick={() => {
              setEditing((prev) => !prev);
              setIsShowProduct(false); // hide product if editing
            }}
            style={{
              padding: isShrunk ? "5px 10px" : "8px 15px",
              borderRadius: "5px",
              background: "#007bff",
              color: "white",
              border: "none",
              cursor: "pointer",
              transition: "all 0.3s ease",
            }}
          >
            {editing ? "Close Edit" : "Edit Profile"}
          </button>

          <button
            onClick={() => {
              localStorage.removeItem("venderSession");
              onLogout();
            }}
            style={{
              padding: isShrunk ? "5px 10px" : "8px 15px",
              borderRadius: "5px",
              background: "red",
              color: "white",
              border: "none",
              cursor: "pointer",
              transition: "all 0.3s ease",
            }}
          >
            Logout
          </button>

          <button
            type="button"
            onClick={() => {
              setIsShowProduct((prev) => !prev);
              setEditing(false); // hide edit if showing product
            }}
            style={{
              padding: isShrunk ? "5px 10px" : "8px 15px",
              borderRadius: "5px",
              background: "gray",
              color: "white",
              border: "none",
              cursor: "pointer",
              transition: "all 0.3s ease",
            }}
          >
            {isshowproduct ? "Close Product" : "Manage Product"}
          </button>
          {/* <button onClick={() => setShowSales("sales")} className="btn btn-info">
  View Sales
</button> */}

<button onClick={() => setShowVendorSales("sales")} className="btn btn-info">
  View  Vendor Sales
</button>


        </div>
      </div>

      {/* --- MAIN CONTENT AREA --- */}
      <div style={{ padding: "20px" }}>
        {editing && (
          <EditVenderProfile
            vender={venderData}
            onClose={() => setEditing(false)}
            onUpdate={(updated) => setVenderData(updated)}
          />
        )}

        {isshowproduct && <Product data={vender.Vid} />}
      </div>
        <div style={{ padding: "20px" }}>

       
      {/* {isshowsales === "sales" && <Sales vender={vender}   />} */}

      {isshowvendorsales === "sales" && <VendorSales vender={vender}   />}
       </div>
    </div>
  );
}

export default VenderHome;
