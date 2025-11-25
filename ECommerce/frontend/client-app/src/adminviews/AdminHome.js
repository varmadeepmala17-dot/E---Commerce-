import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import StateMgt from "./StateMgt";
import CityMgt from "./CityMgt";
import ProductCatgMgt from "./ProductCatgMgt";
import VenderMgt from "./VenderMgt";
import "../index.css";
import ShowBills from "./ShowBills";
import ProductList from "./ProductList";
import CustomerMgt from "./CustomerMgt";

function AdminHome() {
  const [isstateshow, setIsStateShow] = useState(false);
  const [iscityshow, setIsCityShow] = useState(false);
  const [ispcatgshow, setIsPCatgShow] = useState(false);
  const [isvendershow, setIsVenderShow] = useState(false);
  const [isbillshow, setIsBillShow] = useState(false);
  const [isproductlistshow, setIsProductListShow] = useState(false);
  const [iscustomershow, setIsCustomerShow] = useState(false);

  const navigate = useNavigate();

  function LogOutButtonClick() {  
   localStorage.removeItem("admintoken");
    navigate("/adminmain/adminlogin");     

  }

  return (
    <div>
      <center>
        <h4>Admin DashBoard</h4>
        <div style={{ backgroundColor: "gray" }}>
          <button onClick={() => setIsStateShow(!isstateshow)} className="btn btn-success">State</button>
          <button onClick={() => setIsCityShow(!iscityshow)} className="btn btn-primary" style={{ marginLeft: 10 }}>City</button>
          <button onClick={() => setIsPCatgShow(!ispcatgshow)} className="btn btn-success" style={{ marginLeft: 10 }}>Product Category</button>
          <button onClick={() => setIsVenderShow(!isvendershow)} className="btn btn-primary" style={{ marginLeft: 10 }}>Vender</button>
          <button onClick={() => setIsBillShow(!isbillshow)} className="btn btn-secondary" style={{ marginLeft: 10 }}>Bills</button>
          <button onClick={() => setIsProductListShow(!isproductlistshow)} className="btn btn-secondary" style={{ marginLeft: 10 }}>Product</button>
          <button onClick={() => setIsCustomerShow(!iscustomershow)} className="btn btn-secondary" style={{ marginLeft: 10 }}>Customer</button>
          <button onClick={LogOutButtonClick} className="btn btn-danger" style={{ marginLeft: 10 }}>Logout</button>
        </div>

        {isstateshow && <StateMgt />}
        {iscityshow && <CityMgt />}
        {ispcatgshow && <ProductCatgMgt />}
        {isvendershow && <VenderMgt />}
        {isbillshow && <ShowBills />}
        {isproductlistshow && <ProductList />}
        {iscustomershow && <CustomerMgt />}
      </center>
    </div>
  );
}

export default AdminHome;
