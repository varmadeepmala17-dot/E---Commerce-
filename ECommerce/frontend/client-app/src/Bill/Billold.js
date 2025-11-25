// import React, { useEffect, useState } from "react";
// import axios from "axios";
// import BillHeader from "./BillHeader";
// import BillItemsTable from "./BillItemsTable";
// import BillSummary from "./BillSummary";
// import "./bill.css";
// import jsPDF from "jspdf";
// //import html2canvas from "html2canvas";

// function Bill({ data, onClose, onClearCart }) {

//   const [custDetails, setCustDetails] = useState({});
//   const [date, setDate] = useState("");
//   const [items, setItems] = useState([]);
//   const [billId, setBillId] = useState(null);
//   const [isPaymentDone, setIsPaymentDone] = useState(false);
//   const totalAmount = items.reduce((sum, item) => sum + item.oprice, 0);

//   useEffect(() => {
    
//     setItems(data.selitems);
//     fetchCustomerDetails();
//     setDate(formatDate(new Date()));
//   }, []);

//   const fetchCustomerDetails = async () => {
//     try {
//       const res = await axios.get(`http://localhost:9191/customer/getcustomerdetails/${data.cid}`);
//       setCustDetails(res.data);
//     } catch (err) {
//       alert(err);
//     }
//   };

//   const formatDate = (dateObj) => {
//     const d = dateObj.getDate();
//     const m = dateObj.getMonth() + 1;
//     const y = dateObj.getFullYear();
//     return `${d}-${m}-${y}`;
//   };

//   const loadScript = (src) =>
//     new Promise((resolve) => {
//       const script = document.createElement("script");
//       script.src = src;
//       script.onload = () => resolve(true);
//       script.onerror = () => resolve(false);
//       document.body.appendChild(script);
//     });

//   const saveBill = async () => {
//     const res = await axios.get("http://localhost:9191/bill/getbillid/");
//     const newBillId = parseInt(res.data[0].billid) + 1;
//     setBillId(newBillId);

//     await Promise.all(items.map((item) => {
//       const billObj = {
//         billid: newBillId,
//         billdate: formatDate(new Date()),
//         cid: data.cid,
//         pid: item.pid,
//       };
//       return axios.post("http://localhost:9191/bill/billsave", billObj);
//     }));
//   };

//   const displayRazorpay = async () => {
//     if (isPaymentDone) {
//       alert("Payment already completed");
//       return;
//     }

//     await saveBill();

//     const res = await loadScript("https://checkout.razorpay.com/v1/checkout.js");
//     if (!res) {
//       alert("Failed to load Razorpay SDK");
//       return;
//     }

//     const result = await axios.post(`http://localhost:9191/payment/orders/${totalAmount * 100}`);
//     if (!result) {
//       alert("Server error");
//       return;
//     }

//     const { amount, id: order_id, currency } = result.data;

//     const options = {
//       key: "rzp_test_8CxHBNuMQt1Qn8",
//       amount: amount.toString(),
//       currency,
//       name: "Universal Informatics Pvt. Ltd. Indore",
//       description: "Test Transaction",
//       image: "/logo192.png",
//       order_id,
//       handler: async function (response) {
//         const dataPayload = {
//           orderCreationId: order_id,
//           razorpayPaymentId: response.razorpay_payment_id,
//           razorpayOrderId: response.razorpay_order_id,
//           razorpaySignature: response.razorpay_signature,
//           cid: data.cid,
//           billid: billId,
//           amount: amount / 100,
//         };

//         try {
//           const result = await axios.post("http://localhost:9191/paymentdetails/paymentdetailsave", dataPayload);
//           alert(result.data);
//           if (result.data === "payment details saved successfully") {
//             setIsPaymentDone(true);
//             //window.location.reload();
//             //setItems([]);
            

// // Auto-clear cart and close bill popup
// if (typeof onClearCart === "function") {
//   onClearCart();
   
// }
// if (typeof onClose === "function") {
//   setTimeout(() => {
//     onClose();
//   }, 6000); // Delay to show success briefly
// }

//           }
//         } catch (err) {
//           alert(err);
//         }
//       },
//       prefill: {
//         name: "Universal Informatics",
//         email: "universal@gmail.com",
//         contact: "9999999999",
//       },
//       notes: {
//         address: "Universal Informatics Pvt. Ltd.",
//       },
//       theme: {
//         color: "#61dafb",
//       },
//     };

//     const paymentObject = new window.Razorpay(options);
//     paymentObject.open();
//   };
//   //code for pdf

//   const toDataURL = url =>
//   fetch(url)
//     .then(response => response.blob())
//     .then(blob => new Promise((resolve) => {
//       const reader = new FileReader();
//       reader.onloadend = () => resolve(reader.result);
//       reader.readAsDataURL(blob);
//     }));

//     async function downloadPDF() {
//   const doc = new jsPDF();

//   const itemsWithBase64Images = await Promise.all(
//     data.selitems.map(async (item) => {
//       const imageUrl = `http://localhost:9191/product/getproductimage/${item.ppicname}`;
//       const base64 = await toDataURL(imageUrl);
//       return { ...item, base64Image: base64 };
//     })
//   );

//   // -------------------------------
//   // 1. Add Bill Header Info
//   // -------------------------------
//   let y = 20;
//   doc.setFontSize(16);
//   doc.setFont("Times New Roman","Italic",40);
//   doc.text("Customer-Invoice", 80, y);

//   y += 10;

//   doc.setFontSize(12);
//   doc.text(`Customer ID: ${custDetails.Cid}`, 10, y); y += 7;
//   doc.text(`Name       : ${custDetails.CustomerName}`, 10, y); y += 7;
//   doc.text(`Address    : ${custDetails.CAddress}`, 10, y); y += 7;
//   doc.text(`Contact    : ${custDetails.CContact}`, 10, y); y += 7;
//   doc.text(`Bill Date       : ${date}`, 10, y); y += 10;

//   // -------------------------------
//   // 2. Add Product Table Header
//   // -------------------------------
//   doc.setFontSize(13);
//   doc.text("Products", 10, y);
//   y += 8;

//   doc.setFontSize(11);
//   doc.text("ID", 10, y);
//   doc.text("Name", 30, y);
//   doc.text("Price", 100, y);
//   doc.text("Image", 130, y);
//   y += 5;

//   // -------------------------------
//   // 3. Add Products With Images
//   // -------------------------------
//   let total = 0;

//   itemsWithBase64Images.forEach((item) => {
//     doc.text(`${item.pid}`, 10, y);
//     doc.text(`${item.pname}`, 30, y);
//     doc.text(`Rs${item.oprice}`, 100, y);

//     if (item.base64Image) {
//       doc.addImage(item.base64Image, "JPEG", 130, y - 5, 20, 20);
//     }

//     total += item.oprice;
//     y += 25;
//   });

//   // -------------------------------
//   // 4. Add Total Amount
//   // -------------------------------
//   doc.setFontSize(14);
//   doc.text(`Total Amount: Rs${total}`, 10, y + 5);

//   //doc.save("Customer_Bill.pdf");
//   doc.save(`CID ${custDetails.Cid}_Invoice_${billId}.pdf`);
// }

// // async function downloadPDF() {

// //   const input = document.getElementById("bill-content");

// //   // Wait for all product images to convert to base64
// //   const itemsWithBase64Images = await Promise.all(
// //     data.selitems.map(async (item) => {
// //       const imageUrl = `http://localhost:9191/product/getproductimage/${item.ppicname}`;
// //       const base64 = await toDataURL(imageUrl);
// //       return { ...item, base64Image: base64 };
// //     })
// //   );

// //   const doc = new jsPDF();

// //   // Example: draw bill table manually with images
// //   let y = 20;
// //   doc.text("Customer Bill", 10, y);
// //   y += 10;

// //   itemsWithBase64Images.forEach((item) => {
// //     doc.text(`ID: ${item.pid}`, 10, y);
// //     doc.text(`Name: ${item.pname}`, 50, y);
// //     doc.text(`Price: ₹${item.oprice}`, 100, y);

// //     if (item.base64Image) {
// //       doc.addImage(item.base64Image, "JPEG", 150, y - 5, 20, 20);
// //     }

// //     y += 25;
// //   });

// //   doc.save("Customer_Bill.pdf");
// // }

// // const downloadPDF = async () => {
// //   const input = document.getElementById("bill-content");

// //   const canvas = await html2canvas(input);
// //   const imgData = canvas.toDataURL("image/png");
// //   const pdf = new jsPDF();

// //   const imgProps = pdf.getImageProperties(imgData);
// //   const pdfWidth = pdf.internal.pageSize.getWidth();
// //   const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

// //   pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
// //   pdf.save(`Invoice_${billId}.pdf`);
// // };

//   return (
//     <div className="bill-wrapper" id="bill-content">
   
//       <BillHeader cid={data.cid} custDetails={custDetails} date={date} />
//       <BillItemsTable items={items} />
//       <BillSummary total={totalAmount} isPaid={isPaymentDone} onPay={displayRazorpay} />
   
//    {isPaymentDone && (
//   <>
//     <button onClick={downloadPDF}>Download PDF</button>
//     <button onClick={onClose} style={{ marginLeft: "10px" }}>Close</button>
//   </>
// )}

//     </div>
//   );
// }

// export default Bill;
//23/07/25
// import React, { useEffect, useState } from "react";
// import axios from "axios";
// import BillHeader from "./BillHeader";
// import BillItemsTable from "./BillItemsTable";
// import BillSummary from "./BillSummary";
// import "./bill.css";
// import jsPDF from "jspdf";
// import Receipt from "./Receipt";

// function Bill({ data, onClose, onClearCart }) {
//   const [custDetails, setCustDetails] = useState({});
//   const [date, setDate] = useState("");
//   const [items, setItems] = useState([]);
//   const [quantities, setQuantities] = useState({});
//   const [billId, setBillId] = useState(null);
//   const [isPaymentDone, setIsPaymentDone] = useState(false);
//   const [showReceipt, setShowReceipt] = useState(false);


//   const totalAmount = items.reduce(
//     (sum, item) => sum + item.oprice * (quantities[item.pid] || 0),
//     0
//   );
//   //const [loading, setLoading] = useState(true);
//   const [loading, setLoading] = useState(true);
//   const [fadeOut, setFadeOut] = useState(false);


//   useEffect(async() => {
//     setLoading(true);
//   const timer = setTimeout(() => {
//     setFadeOut(true); // trigger fade out
//     setTimeout(() => setLoading(false), 800); // wait for fade to complete
//   }, 1500);


//    const res = await axios.get("http://localhost:9191/bill/getbillid/");
//     const newBillId = parseInt(res.data[0].billid) + 1;
//     setBillId(newBillId);

//     setItems(data.selitems);
//     fetchCustomerDetails();
//     setDate(formatDate(new Date()));

//     const initialQuantities = {};
//     data.selitems.forEach((item) => {
//       initialQuantities[item.pid] = 1;
//     });
//     setQuantities(initialQuantities);
//     return () => clearTimeout(timer);
//   }, []);

//   const fetchCustomerDetails = async () => {
//     try {
//       const res = await axios.get(`http://localhost:9191/customer/getcustomerdetails/${data.cid}`);
//       setCustDetails(res.data);
//     } catch (err) {
//       alert(err);
//     }
//   };

//   const formatDate = (dateObj) => {
//     const d = dateObj.getDate();
//     const m = dateObj.getMonth() + 1;
//     const y = dateObj.getFullYear();
//     return `${d}-${m}-${y}`;
//   };

//   const loadScript = (src) =>
//     new Promise((resolve) => {
//       const script = document.createElement("script");
//       script.src = src;
//       script.onload = () => resolve(true);
//       script.onerror = () => resolve(false);
//       document.body.appendChild(script);
//     });

//   const saveBill = async () => {
//     // const res = await axios.get("http://localhost:9191/bill/getbillid/");
//     // const newBillId = parseInt(res.data[0].billid) + 1;
//     // setBillId(newBillId);

//     const filteredItemstosave = items.filter(item => quantities[item.pid] > 0);

//     await Promise.all(filteredItemstosave.map((item) => {
//       const billObj = {
//         billid: billId,
//         billdate: formatDate(new Date()),
//         cid: data.cid,
//         pid: item.pid,
//         qty: quantities[item.pid] || 1,
//       };
//       return axios.post("http://localhost:9191/bill/billsave", billObj);
//     }));
//   };

//   const displayRazorpay = async () => {
//     if (isPaymentDone) {
//       alert("Payment already completed");
//       return;
//     }

//     await saveBill();

//     const res = await loadScript("https://checkout.razorpay.com/v1/checkout.js");
//     if (!res) {
//       alert("Failed to load Razorpay SDK");
//       return;
//     }

//     const result = await axios.post(`http://localhost:9191/payment/orders/${totalAmount * 100}`);
//     if (!result) {
//       alert("Server error");
//       return;
//     }

//     const { amount, id: order_id, currency } = result.data;

//     const options = {
//       key: "rzp_test_8CxHBNuMQt1Qn8",
//       amount: amount.toString(),
//       currency,
//       name: "Universal Informatics Pvt. Ltd. Indore",
//       description: "Test Transaction",
//       image: "/logo192.png",
//       order_id,
//       handler: async function (response) {
//         const dataPayload = {
//           orderCreationId: order_id,
//           razorpayPaymentId: response.razorpay_payment_id,
//           razorpayOrderId: response.razorpay_order_id,
//           razorpaySignature: response.razorpay_signature,
//           cid: data.cid,
//           billid: billId,
//           amount: amount / 100,
//         };

//         try {
//           const result = await axios.post("http://localhost:9191/paymentdetails/paymentdetailsave", dataPayload);
//          // alert(result.data);
//           if (result.data === "payment details saved successfully") {
//             setIsPaymentDone(true);
         
//             if (typeof onClearCart === "function") onClearCart();
//             if (typeof onClose === "function") setTimeout(() => onClose(), 6000);
//           }
//         } catch (err) {
//           alert(err);
//         }
        
//       },
//       prefill: {
//         name: "Universal Informatics",
//         email: "universal@gmail.com",
//         contact: "9999999999",
//       },
//       notes: {
//         address: "Universal Informatics Pvt. Ltd.",
//       },
//       theme: {
//         color: "#61dafb",
//       },
//     };

//     const paymentObject = new window.Razorpay(options);
//     paymentObject.open();
//   };

//   const toDataURL = url =>
//     fetch(url)
//       .then(response => response.blob())
//       .then(blob => new Promise((resolve) => {
//         const reader = new FileReader();
//         reader.onloadend = () => resolve(reader.result);
//         reader.readAsDataURL(blob);
//       }));

//   async function downloadPDF() {
//     const doc = new jsPDF();

//     // const itemsWithBase64Images = await Promise.all(
//     //   items.map(async (item) => {
//     //     const imageUrl = `http://localhost:9191/product/getproductimage/${item.ppicname}`;
//     //     const base64 = await toDataURL(imageUrl);
//     //     return { ...item, base64Image: base64 };
//     //   })
//     // );
    
//     const filteredItems = items.filter(item => quantities[item.pid] > 0);

// const itemsWithBase64Images = await Promise.all(
//   filteredItems.map(async (item) => {
//     const imageUrl = `http://localhost:9191/product/getproductimage/${item.ppicname}`;
//     const base64 = await toDataURL(imageUrl);
//     return { ...item, base64Image: base64 };
//   })
// );


//     let y = 20;
//     doc.setFontSize(16);
//     doc.setFont("Times New Roman", "Italic", 40);
//     doc.text("Customer-Invoice", 80, y);

//     y += 10;
//     doc.setFontSize(12);
//     doc.text(`Customer ID: ${custDetails.Cid}`, 10, y); y += 7;
//     doc.text(`Name       : ${custDetails.CustomerName}`, 10, y); y += 7;
//     doc.text(`Address    : ${custDetails.CAddress}`, 10, y); y += 7;
//     doc.text(`Contact    : ${custDetails.CContact}`, 10, y); y += 7;
//     doc.text(`Bill Date  : ${date}`, 10, y); y += 10;

//     doc.setFontSize(13);
//     doc.text("Products", 10, y); y += 8;
//     doc.setFontSize(11);
//     doc.text("ID", 10, y);
//     doc.text("Name", 30, y);
//     doc.text("Price", 80, y);
//     doc.text("Qty", 110, y);
//     doc.text("Amount", 130, y);
//     doc.text("Image", 150, y);
//     y += 5;

//     let total = 0;
//     itemsWithBase64Images.forEach((item) => {
//       doc.text(`${item.pid}`, 10, y);
//       doc.text(`${item.pname}`, 30, y);
//       doc.text(`Rs${item.oprice}`, 80, y);
//       doc.text(`${quantities[item.pid] || 1}`, 110, y);
//       let amount=item.oprice*quantities[item.pid] || 1;
//       doc.text(`Rs${amount}`, 130, y);

//       if (item.base64Image) {
//         doc.addImage(item.base64Image, "JPEG", 150, y - 5, 20, 20);
//       }

//       total += item.oprice * (quantities[item.pid] || 1);
//       y += 25;
//     });

//     doc.setFontSize(14);
//     doc.text(`Total Amount: Rs${total}`, 10, y + 5);
//     doc.save(`CID ${custDetails.Cid}_Invoice_${billId}.pdf`);
//   }

  
// if (loading) {
//   return (
//     <div className={`loader-wrapper ${fadeOut ? "fade-out" : ""}`}>
//       <div className="loader"></div>
//     </div>
//   );
// }

//   return (
//     <div className="bill-wrapper" id="bill-content">
//       <BillHeader cid={data.cid} custDetails={custDetails} date={date} />
//       <BillItemsTable items={items} quantities={quantities} setQuantities={setQuantities} />
//       <BillSummary total={totalAmount} isPaid={isPaymentDone} onPay={displayRazorpay} onDownload={downloadPDF} />
      
// {isPaymentDone && billId && (
//   <>
//     {!showReceipt && (
//       <button onClick={() => setShowReceipt(true)} style={{ marginTop: "15px" }}>
//         View Receipt
//       </button>
//     )}

//     {showReceipt && (
//       <Receipt billid={billId} onClose={() => setShowReceipt(false)} />
//     )}
//   </>
// )}

//     </div>
//   );
// }

// export default Bill;


//24/07/25

// import React, { useEffect, useState } from "react";
// import axios from "axios";
// import jsPDF from "jspdf";
// import logo from "../assets/mylogo.jpeg";

// import BillHeader from "./BillHeader";
// import BillItemsTable from "./BillItemsTable";
// import BillSummary from "./BillSummary";
// import PayNow from "./PayNow";
// import Receipt from "./Receipt";

// function Bill({ data, onClose, onClearCart }) {
//   const [custDetails, setCustDetails] = useState({});
//   const [billId, setBillId] = useState(null);
//   const [isPaymentDone, setIsPaymentDone] = useState(false);
//   const [showReceipt, setShowReceipt] = useState(false);

//   useEffect(() => {
//     if (data && data.cid) {
//       axios
//         .get(`http://localhost:9191/customer/custbyid/${data.cid}`)
//         .then((response) => {
//           setCustDetails(response.data);
//         })
//         .catch((error) => {
//           console.error("Error fetching customer details:", error);
//         });
//     }
//   }, [data]);

//   //const totalAmount = data.cart.reduce((acc, item) => acc + item.price * item.qty, 0);
// const totalAmount = data?.cart?.reduce((acc, item) => acc + item.price * item.qty, 0) || 0;


//   const downloadPDF = () => {
//     const doc = new jsPDF();
//     doc.addImage(logo, "JPEG", 10, 10, 30, 30);
//     doc.setFontSize(18);
//     doc.text("Universal Informatics Pvt. Ltd.", 50, 20);
//     doc.setFontSize(12);
//     doc.text("Customer ID: " + data.cid, 10, 50);
//     doc.text("Customer Name: " + custDetails.cname, 10, 60);
//     doc.text("Contact No: " + custDetails.cmob, 10, 70);
//     doc.text("Bill Date: " + new Date().toLocaleDateString(), 10, 80);

//     let y = 100;
//     doc.setFontSize(14);
//     doc.text("Items", 10, y);
//     y += 10;

//     data.cart.forEach((item, index) => {
//       doc.text(
//         `${index + 1}. ${item.pname} (Qty: ${item.qty}, Price: ₹${item.price})`,
//         10,
//         y
//       );
//       y += 10;
//     });

//     y += 10;
//     doc.setFontSize(16);
//     doc.text(`Total: ₹${totalAmount}`, 10, y);

//     doc.save("invoice.pdf");
//   };

//   const saveBillToBackend = () => {
//     const bill = {
//       cid: data.cid,
//       bamt: totalAmount,
//       billdate: new Date(),
//       itemList: data.cart.map((item) => ({
//         pid: item.pid,
//         qty: item.qty,
//         price: item.price,
//       })),
//     };

//     axios
//       .post("http://localhost:9191/bill/billsave", bill)
//       .then((response) => {
//         const savedBillId = response.data;
//         setBillId(savedBillId);
//         onClearCart(); // Empty cart after saving
//       })
//       .catch((error) => {
//         console.error("Error saving bill:", error);
//       });
//   };

//   useEffect(() => {
//     if (data.cart.length > 0) {
//       saveBillToBackend();
//     }
//   }, []);

//   return (
//     <div style={{ padding: "20px", border: "1px solid #ccc" }}>
//       <BillHeader customer={custDetails} />
//       <BillItemsTable items={data.cart} />
//       <BillSummary total={totalAmount} isPaid={isPaymentDone} onDownload={downloadPDF} />

//       {!isPaymentDone && (
//         <PayNow
//           amount={totalAmount}
//           customerData={{ cid: data.cid, billid: billId }}
//           onSuccess={() => setIsPaymentDone(true)}
//         />
//       )}

//       {isPaymentDone && billId && (
//         <>
//           {!showReceipt && (
//             <button
//               onClick={() => setShowReceipt(true)}
//               style={{
//                 marginTop: "15px",
//                 padding: "10px 20px",
//                 backgroundColor: "#4CAF50",
//                 color: "white",
//                 border: "none",
//                 borderRadius: "5px",
//                 cursor: "pointer",
//               }}
//             >
//               View Receipt
//             </button>
//           )}

//           {showReceipt && (
//             <Receipt billid={billId} onClose={() => setShowReceipt(false)} />
//           )}
//         </>
//       )}

//       <button
//         onClick={onClose}
//         style={{
//           marginTop: "20px",
//           padding: "10px 20px",
//           backgroundColor: "#ccc",
//           border: "none",
//           borderRadius: "5px",
//           cursor: "pointer",
//         }}
//       >
//         Close
//       </button>
//     </div>
//   );
// }

// export default Bill;


import React, { useEffect, useState } from "react";
import axios from "axios";
import BillHeader from "./BillHeader";
import BillItemsTable from "./BillItemsTable";
import BillSummary from "./BillSummary";
import Receipt from "./Receipt";
import "./bill.css";
import jsPDF from "jspdf";

function Bill({ data, onClose, onClearCart }) {
  const [custDetails, setCustDetails] = useState({});
  const [date, setDate] = useState("");
  const [items, setItems] = useState([]);
  const [quantities, setQuantities] = useState({});
  const [billId, setBillId] = useState(null);
  const [isPaymentDone, setIsPaymentDone] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);
  const [loading, setLoading] = useState(true);
  const [fadeOut, setFadeOut] = useState(false);

  const totalAmount = items?.reduce(
    (sum, item) => sum + item.oprice * (quantities[item.pid] || 0),
    0
  ) || 0;

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      const timer = setTimeout(() => {
        setFadeOut(true);
        setTimeout(() => setLoading(false), 800);
      }, 1500);

      try {
        const res = await axios.get("http://localhost:9191/bill/getbillid/");
        const newBillId = parseInt(res.data[0].billid) + 1;
        setBillId(newBillId);

        setItems(data?.selitems || []);
        fetchCustomerDetails();
        setDate(formatDate(new Date()));

        const initialQuantities = {};
        (data?.selitems || []).forEach((item) => {
          initialQuantities[item.pid] = 1;
        });
        setQuantities(initialQuantities);
      } catch (err) {
        console.error("Init error:", err);
      }

      return () => clearTimeout(timer);
    };

    init();
  }, [data]);

  const fetchCustomerDetails = async () => {
    try {
      const res = await axios.get(`http://localhost:9191/customer/getcustomerdetails/${data.cid}`);
      setCustDetails(res.data);
    } catch (err) {
      alert("Customer details error: " + err);
    }
  };

  const formatDate = (dateObj) => {
    const d = dateObj.getDate();
    const m = dateObj.getMonth() + 1;
    const y = dateObj.getFullYear();
    return `${d}-${m}-${y}`;
  };

  const loadScript = (src) =>
    new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = src;
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });

  const saveBill = async () => {
    const filteredItems = items.filter((item) => quantities[item.pid] > 0);

    await Promise.all(
      filteredItems.map((item) => {
        const billObj = {
          billid: billId,
          billdate: formatDate(new Date()),
          cid: data.cid,
          pid: item.pid,
          qty: quantities[item.pid] || 1,
        };
        return axios.post("http://localhost:9191/bill/billsave", billObj);
      })
    );
  };

  const displayRazorpay = async () => {
    if (isPaymentDone) {
      alert("Payment already completed");
      return;
    }

    await saveBill();

    const res = await loadScript("https://checkout.razorpay.com/v1/checkout.js");
    if (!res) {
      alert("Failed to load Razorpay SDK");
      return;
    }

    const result = await axios.post(`http://localhost:9191/payment/orders/${totalAmount * 100}`);
    if (!result) {
      alert("Server error");
      return;
    }

    const { amount, id: order_id, currency } = result.data;

    const options = {
      key: "rzp_test_8CxHBNuMQt1Qn8",
      amount: amount.toString(),
      currency,
      name: "Universal Informatics Pvt. Ltd. Indore",
      description: "Test Transaction",
      image: "/logo192.png",
      order_id,
      handler: async function (response) {
        const dataPayload = {
          orderCreationId: order_id,
          razorpayPaymentId: response.razorpay_payment_id,
          razorpayOrderId: response.razorpay_order_id,
          razorpaySignature: response.razorpay_signature,
          cid: data.cid,
          billid: billId,
          amount: amount / 100,
        };

        try {
          const result = await axios.post("http://localhost:9191/paymentdetails/paymentdetailsave", dataPayload);
          if (result.data === "payment details saved successfully") {
            setIsPaymentDone(true);
            if (typeof onClearCart === "function") onClearCart();
            if (typeof onClose === "function") setTimeout(() => onClose(), 6000);
          }
        } catch (err) {
          alert("Payment error: " + err);
        }
      },
      prefill: {
        name: "Universal Informatics",
        email: "universal@gmail.com",
        contact: "9999999999",
      },
      notes: {
        address: "Universal Informatics Pvt. Ltd.",
      },
      theme: {
        color: "#61dafb",
      },
    };

    const paymentObject = new window.Razorpay(options);
    paymentObject.open();
  };

  const toDataURL = (url) =>
    fetch(url)
      .then((response) => response.blob())
      .then(
        (blob) =>
          new Promise((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result);
            reader.readAsDataURL(blob);
          })
      );

  const downloadPDF = async () => {
    const doc = new jsPDF();
    const filteredItems = items.filter((item) => quantities[item.pid] > 0);
    const itemsWithBase64Images = await Promise.all(
      filteredItems.map(async (item) => {
        const imageUrl = `http://localhost:9191/product/getproductimage/${item.ppicname}`;
        const base64 = await toDataURL(imageUrl);
        return { ...item, base64Image: base64 };
      })
    );

    let y = 20;
    doc.setFontSize(16);
    doc.setFont("Times New Roman", "Italic", 40);
    doc.text("Customer-Invoice", 80, y);
    y += 10;

    doc.setFontSize(12);
    doc.text(`Customer ID: ${custDetails.Cid}`, 10, y); y += 7;
    doc.text(`Name       : ${custDetails.CustomerName}`, 10, y); y += 7;
    doc.text(`Address    : ${custDetails.CAddress}`, 10, y); y += 7;
    doc.text(`Contact    : ${custDetails.CContact}`, 10, y); y += 7;
    doc.text(`Bill Date  : ${date}`, 10, y); y += 10;

    doc.setFontSize(13);
    doc.text("Products", 10, y); y += 8;
    doc.setFontSize(11);
    doc.text("ID", 10, y);
    doc.text("Name", 30, y);
    doc.text("Price", 80, y);
    doc.text("Qty", 110, y);
    doc.text("Amount", 130, y);
    doc.text("Image", 150, y);
    y += 5;

    let total = 0;
    itemsWithBase64Images.forEach((item) => {
      doc.text(`${item.pid}`, 10, y);
      doc.text(`${item.pname}`, 30, y);
      doc.text(`Rs${item.oprice}`, 80, y);
      doc.text(`${quantities[item.pid] || 1}`, 110, y);
      let amount = item.oprice * (quantities[item.pid] || 1);
      doc.text(`Rs${amount}`, 130, y);

      if (item.base64Image) {
        doc.addImage(item.base64Image, "JPEG", 150, y - 5, 20, 20);
      }

      total += amount;
      y += 25;
    });

    doc.setFontSize(14);
    doc.text(`Total Amount: Rs${total}`, 10, y + 5);
    doc.save(`CID_${custDetails.Cid}_Invoice_${billId}.pdf`);
  };

  if (loading) {
    return (
      <div className={`loader-wrapper ${fadeOut ? "fade-out" : ""}`}>
        <div className="loader"></div>
      </div>
    );
  }

  return (
    <div className="bill-wrapper" id="bill-content">
      <BillHeader cid={data.cid} custDetails={custDetails} date={date} />
      <BillItemsTable items={items} quantities={quantities} setQuantities={setQuantities} />
      <BillSummary total={totalAmount} isPaid={isPaymentDone} onPay={displayRazorpay} onDownload={downloadPDF} />

      {isPaymentDone && billId && (
        <>
          {!showReceipt && (
            <button onClick={() => setShowReceipt(true)} style={{ marginTop: "15px" }}>
              View Receipt
            </button>
          )}
          {showReceipt && (
            <Receipt billid={billId} onClose={() => setShowReceipt(false)} />
          )}
        </>
      )}
    </div>
  );
}

export default Bill;
