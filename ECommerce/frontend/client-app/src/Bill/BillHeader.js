// import React from "react";
// import { useState } from "react";
// function BillHeader({ cid, custDetails, date }) {

//     const [selectedItems, setSelectedItems] = useState([]);

// const handleClearCart = () => {
//   setSelectedItems([]); // clear cart
// };

// const handleCloseBill = () => {
//   setShowBill(false);
// };


//   return (
//     <div>
        
//     <table>
//       <tbody>
//         <tr>
//           <td>Customer ID</td>
//           <td>{cid}</td>
//         </tr>
//         <tr>
//           <td>Name</td>
//           <td>{custDetails.CustomerName}</td>
//         </tr>
//         <tr>
//           <td>Address</td>
//           <td>{custDetails.CAddress}</td>
//         </tr>
//         <tr>
//           <td>Contact</td>
//           <td>{custDetails.CContact}</td>
//         </tr>
//         <tr>
//           <td>Bill Date</td>
//           <td>{date}</td>
//         </tr>
//       </tbody>
//     </table>

// {showBill && (
//   <div className="bill-overlay">
//     <div className="bill-modal">
//       <button className="bill-close" onClick={handleCloseBill}>X</button>
//       <Bill
//         data={{ selitems: selectedItems, cid: customerId }}
//         onClose={handleCloseBill}
//         onClearCart={handleClearCart}
//       />
//     </div>
//   </div>
// )}

//     </div>
//   );
// }

// export default BillHeader;

import React from "react";

function BillHeader({ cid, custDetails, date }) {
  return (
    <div style={{ marginBottom: "20px" }}>
      <h3 style={{ backgroundColor: "#f0f0f0", padding: "10px" }}>Customer Billing Info</h3>
      <table border="1" cellPadding="10" cellSpacing="0" style={{ width: "100%" }}>
        <tbody>
          <tr>
            <td><strong>Customer ID</strong></td>
            <td>{cid}</td>
          </tr>
          <tr>
            <td><strong>Name</strong></td>
            <td>{custDetails.CustomerName}</td>
          </tr>
          <tr>
            <td><strong>Address</strong></td>
            <td>{custDetails.CAddress}</td>
          </tr>
          <tr>
            <td><strong>Contact</strong></td>
            <td>{custDetails.CContact}</td>
          </tr>
          <tr>
            <td><strong>Bill Date</strong></td>
            <td>{date}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

export default BillHeader;
