// import React from "react";

// function BillItemsTable({ items }) {
//   return (
//     <>
//       <h4 style={{ backgroundColor: "green", color: "white" }}>Bill</h4>
//       <table border="1">
//         <thead>
//           <tr>
//             <th>ID</th>
//             <th>Product Name</th>
//             <th>Price</th>
//             <th>Photo</th>
//           </tr>
//         </thead>
//         <tbody>
//           {items.map((item) => (
//             <tr key={item.pid}>
//               <td>{item.pid}</td>
//               <td>{item.pname}</td>
//               <td>{item.oprice}</td>
//               <td>
//                 <img
//                   src={`http://localhost:9191/product/getproductimage/${item.ppicname}`}
//                   height="50"
//                   width="50"
//                   alt={item.pname}
//                 />
//               </td>
//             </tr>
//           ))}
//         </tbody>
//       </table>
//     </>
//   );
// }

// export default BillItemsTable;


// import React, { useState } from "react";
// import "./BillItemsTable.css";

// function BillItemsTable({ items }) {
//   const [quantities, setQuantities] = useState(
//     items.reduce((acc, item) => {
//       acc[item.pid] = 1; // Default quantity = 1
//       return acc;
//     }, {})
//   );

//   const increaseQuantity = (pid) => {
//     setQuantities((prev) => ({
//       ...prev,
//       [pid]: prev[pid] + 1,
//     }));
//   };

//   const decreaseQuantity = (pid) => {
//     setQuantities((prev) => ({
//       ...prev,
//       [pid]: prev[pid] > 1 ? prev[pid] - 1 : 1, // Prevent going below 1
//     }));
//   };

//   const calculateTotal = (item) => {
//     return item.oprice * quantities[item.pid];
//   };

//   const grandTotal = items.reduce(
//     (sum, item) => sum + calculateTotal(item),
//     0
//   );

//   return (
//     <div className="bill-table-container">
//       <h4 className="bill-header">Bill</h4>
//       <table className="bill-table">
//         <thead>
//           <tr>
//             <th>ID</th>
//             <th>Product Name</th>
//             <th>Price (₹)</th>
//             <th>Photo</th>
//             <th>Quantity</th>
//             <th>Total (₹)</th>
//           </tr>
//         </thead>
//         <tbody>
//           {items.map((item) => (
//             <tr key={item.pid}>
//               <td>{item.pid}</td>
//               <td>{item.pname}</td>
//               <td>{item.oprice}</td>
//               <td>
//                 <img
//                   src={`http://localhost:9191/product/getproductimage/${item.ppicname}`}
//                   height="50"
//                   width="50"
//                   alt={item.pname}
//                 />
//               </td>
//               <td>
//                 <button onClick={() => decreaseQuantity(item.pid)}>-</button>
//                 <span style={{ margin: "0 10px" }}>{quantities[item.pid]}</span>
//                 <button onClick={() => increaseQuantity(item.pid)}>+</button>
//               </td>
//               <td>{calculateTotal(item)}</td>
//             </tr>
//           ))}
//         </tbody>
//         <tfoot>
//           <tr>
//             <td colSpan="5" style={{ textAlign: "right", fontWeight: "bold" }}>
//               Grand Total:
//             </td>
//             <td style={{ fontWeight: "bold" }}>₹{grandTotal}</td>
//           </tr>
//         </tfoot>
//       </table>
//     </div>
//   );
// }

// export default BillItemsTable;


// import React, { useState } from "react";
// import "./BillItemsTable.css";

// function BillItemsTable({ items }) {
//   const [quantities, setQuantities] = useState(
//     items.reduce((acc, item) => {
//       acc[item.pid] = 1; // Default quantity
//       return acc;
//     }, {})
//   );

//   const increaseQuantity = (pid) => {
//     setQuantities((prev) => ({
//       ...prev,
//       [pid]: (prev[pid] || 0) + 1,
//     }));
//   };

//   const decreaseQuantity = (pid) => {
//     setQuantities((prev) => {
//       const newQty = (prev[pid] || 0) - 1;
//       const updated = { ...prev };
//       if (newQty <= 0) {
//         delete updated[pid]; // Remove from quantity list
//       } else {
//         updated[pid] = newQty;
//       }
//       return updated;
//     });
//   };

//   const calculateTotal = (item) => {
//     return item.oprice * (quantities[item.pid] || 0);
//   };

//   // Only show items that still have quantity
//   const filteredItems = items.filter((item) => quantities[item.pid] > 0);

//   const grandTotal = filteredItems.reduce(
//     (sum, item) => sum + calculateTotal(item),
//     0
//   );

//   return (
//     <div className="bill-table-container">
//       <h4 className="bill-header">Bill</h4>
//       {filteredItems.length > 0 ? (
//         <table className="bill-table">
//           <thead>
//             <tr>
//               <th>ID</th>
//               <th>Product Name</th>
//               <th>Price (₹)</th>
//               <th>Photo</th>
//               <th>Quantity</th>
//               <th>Total (₹)</th>
//             </tr>
//           </thead>
//           <tbody>
//             {filteredItems.map((item) => (
//               <tr key={item.pid}>
//                 <td>{item.pid}</td>
//                 <td>{item.pname}</td>
//                 <td>{item.oprice}</td>
//                 <td>
//                   <img
//                     src={`http://localhost:9191/product/getproductimage/${item.ppicname}`}
//                     height="50"
//                     width="50"
//                     alt={item.pname}
//                   />
//                 </td>
//                 <td>
//                   <button onClick={() => decreaseQuantity(item.pid)}>-</button>
//                   <span style={{ margin: "0 10px" }}>{quantities[item.pid]}</span>
//                   <button onClick={() => increaseQuantity(item.pid)}>+</button>
//                 </td>
//                 <td>{calculateTotal(item)}</td>
//               </tr>
//             ))}
//           </tbody>
//           <tfoot>
//             <tr>
//               <td colSpan="5" style={{ textAlign: "right", fontWeight: "bold" }}>
//                 Grand Total:
//               </td>
//               <td style={{ fontWeight: "bold" }}>₹{grandTotal}</td>
//             </tr>
//           </tfoot>
//         </table>
//       ) : (
//         <p style={{ textAlign: "center", color: "gray" }}>No items in the bill.</p>
//       )}
//     </div>
//   );
// }

// export default BillItemsTable;


// import React, { useEffect, useState,useMemo } from "react";
// import "./BillItemsTable.css";

// function BillItemsTable({ items }) {
//   const [quantities, setQuantities] = useState({});

//   // Set default quantity = 1 for each new item when items change
//   useEffect(() => {
//     if (items && items.length > 0) {
//       const initial = {};
//       items.forEach(item => {
//         initial[item.pid] = quantities[item.pid] || 1;
//       });
//       setQuantities(initial);
//     }
//   }, [items]);

//   const increaseQuantity = (pid) => {
//     setQuantities(prev => ({
//       ...prev,
//       [pid]: (prev[pid] || 0) + 1,
//     }));
//   };

//   const decreaseQuantity = (pid) => {
//     setQuantities(prev => {
//       const newQty = (prev[pid] || 0) - 1;
//       const updated = { ...prev };
//       if (newQty <= 0) {
//         delete updated[pid];
//       } else {
//         updated[pid] = newQty;
//       }
//       return updated;
//     });
//   };

//   const calculateTotal = (item) => {
//     return item.oprice * (quantities[item.pid] || 0);
//   };

//   // const filteredItems = items.filter(item => quantities[item.pid] > 0);
//   // const grandTotal = filteredItems.reduce((sum, item) => sum + calculateTotal(item), 0);
// const filteredItems = useMemo(() => {
//   return items.filter((item) => quantities[item.pid] > 0);
// }, [items, quantities]);

// const grandTotal = useMemo(() => {
//   return filteredItems.reduce(
//     (sum, item) => sum + item.oprice * (quantities[item.pid] || 0),
//     0
//   );
// }, [filteredItems, quantities]);
// useEffect(() => {
//   console.log("Quantities:", quantities);
//   console.log("Grand Total:", grandTotal);
// }, [quantities, grandTotal]);

//   return (
//     <div className="bill-table-container">
//       <h4 className="bill-header">Bill</h4>
//       {filteredItems.length > 0 ? (
//         <table className="bill-table">
//           <thead>
//             <tr>
//               <th>ID</th>
//               <th>Product Name</th>
//               <th>Price (₹)</th>
//               <th>Photo</th>
//               <th>Quantity</th>
//               <th>Total (₹)</th>
//             </tr>
//           </thead>
//           <tbody>
//             {filteredItems.map((item) => (
//               <tr key={item.pid}>
//                 <td>{item.pid}</td>
//                 <td>{item.pname}</td>
//                 <td>{item.oprice}</td>
//                 <td>
//                   <img
//                     src={`http://localhost:9191/product/getproductimage/${item.ppicname}`}
//                     height="50"
//                     width="50"
//                     alt={item.pname}
//                   />
//                 </td>
//                 <td>
//                   <button onClick={() => decreaseQuantity(item.pid)}>-</button>
//                   <span style={{ margin: "0 10px" }}>{quantities[item.pid]}</span>
//                   <button onClick={() => increaseQuantity(item.pid)}>+</button>
//                 </td>
//                 <td>₹{calculateTotal(item)}</td>
//               </tr>
//             ))}
//           </tbody>
//           <tfoot>
//             <tr>
//               <td colSpan="5" style={{ textAlign: "right", fontWeight: "bold" }}>
//                 Grand Total:
//               </td>
//               <td style={{ fontWeight: "bold" }}>₹{grandTotal}</td>
//             </tr>
//           </tfoot>
//         </table>
//       ) : (
//         <p style={{ textAlign: "center", color: "gray" }}>No items in the bill.</p>
//       )}
//     </div>
//   );
// }

// export default BillItemsTable;

import React, { useMemo ,useCallback} from "react";
import "./BillItemsTable.css";

function BillItemsTable({ items, quantities, setQuantities }) {
  // const increaseQuantity = (pid) => {
  //   setQuantities(prev => ({
  //     ...prev,
  //     [pid]: (prev[pid] || 0) + 1,
  //   }));
  // };

  // const decreaseQuantity = (pid) => {
  //   setQuantities(prev => {
  //     const newQty = (prev[pid] || 0) - 1;
  //     const updated = { ...prev };
  //     if (newQty <= 0) {
  //       delete updated[pid];
  //     } else {
  //       updated[pid] = newQty;
  //     }
  //     return updated;
  //   });
  // };

  const increaseQuantity = useCallback((pid) => {
  setQuantities(prev => ({
    ...prev,
    [pid]: (prev[pid] || 0) + 1,
  }));
}, []);

const decreaseQuantity = useCallback((pid) => {
  setQuantities(prev => {
    const newQty = (prev[pid] || 0) - 1;
    const updated = { ...prev };
    if (newQty <= 0) delete updated[pid];
    else updated[pid] = newQty;
    return updated;
  });
}, []);

  const calculateTotal = (item) => {
    return item.oprice * (quantities[item.pid] || 0);
  };

  const filteredItems = useMemo(() => {
    return items.filter(item => quantities[item.pid] > 0);
  }, [items, quantities]);

  const grandTotal = useMemo(() => {
    return filteredItems.reduce((sum, item) => sum + calculateTotal(item), 0);
  }, [filteredItems, quantities]);

  return (
    <div className="bill-table-container">
      <h4 className="bill-header">Bill</h4>
      {filteredItems.length > 0 ? (
        <table className="bill-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Product Name</th>
              <th>Price (₹)</th>
              <th>Photo</th>
              <th>Quantity</th>
              <th>Total (₹)</th>
            </tr>
          </thead>
          <tbody>
            {filteredItems.map((item) => (
              <tr key={item.pid}>
                <td>{item.pid}</td>
                <td>{item.pname}</td>
                <td>{item.oprice}</td>
                <td>
                  <img
                    src={`http://localhost:9191/product/getproductimage/${item.ppicname}`}
                    height="50"
                    width="50"
                    alt={item.pname}
                  />
                </td>
                <td>
                  <button onClick={() => decreaseQuantity(item.pid)}>-</button>
                  <span style={{ margin: "0 10px" }}>{quantities[item.pid]}</span>
                  <button onClick={() => increaseQuantity(item.pid)}>+</button>
                </td>
                <td>₹{calculateTotal(item)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan="5" style={{ textAlign: "right", fontWeight: "bold" }}>
                Grand Total:
              </td>
              <td style={{ fontWeight: "bold" }}>₹{grandTotal}</td>
            </tr>
          </tfoot>
        </table>
      ) : (
        <p style={{ textAlign: "center", color: "gray" }}>No items in the bill.</p>
      )}
    </div>
  );
}

export default BillItemsTable;
