import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import jsPDF from "jspdf";
import logo from '../assets/mylogo.jpeg'; // adjust path as needed
import "./BillByID.css";
import Receipt from "../Bill/Receipt";

function BillByID(props) {
  const [billidlist, setBillIdList] = useState([]);
  const [billdatelist, setBillDateList] = useState([]);
  const [billdetailslist, setBillDetailsList] = useState([]);
  const [plist, setPList] = useState([]);
  const [custDetails, setCustDetails] = useState({});
  const [billId, setBillId] = useState(0);
    const [billdate, setBillDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [showReceipt, setShowReceipt] = useState(false);

  useEffect(() => {
     setLoading(true);
  Promise.all([
    axios.get("http://localhost:9191/bill/billshowbillids/" + props.data),
    axios.get("http://localhost:9191/product/showproduct"),
    axios.get("http://localhost:9191/bill/billshowbilldates/" + props.data),
  ])
    .then(([billRes, prodRes,billdatesRes]) => {
      setBillIdList(billRes.data);
      setPList(prodRes.data);
      setBillDateList(billdatesRes.data)
    })
    .catch((err) => alert(err))
    .finally(() => {
      // Delay spinner hide by 1.5 seconds
      setTimeout(() => setLoading(false), 1500);
    });
}, [props.data]);



  const handleBillIdSelect = (evt) => {
    const selectedId = evt.target.value;
    setBillId(selectedId);

    axios
      .get("http://localhost:9191/bill/showbillbyid/" + selectedId)
      .then((res) => setBillDetailsList(res.data))
      .catch((err) => alert(err));
  };

  const handleBillDateSelect = (evt) => {
    const selectedDate = evt.target.value;
    setBillDate(selectedDate);

    axios
      .get("http://localhost:9191/bill/showbillbydate/" + selectedDate)
      .then((res) => setBillDetailsList(res.data))
      .catch((err) => alert(err));
  };

  const fetchCustomerDetails = async () => {
    try {
      const res = await axios.get(`http://localhost:9191/customer/getcustomerdetails/${props.data}`);
      setCustDetails(res.data);
      return res.data;
    } catch (err) {
      alert(err);
      return {};
    }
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
    const customer = await fetchCustomerDetails();
    const doc = new jsPDF();

    const itemsWithBase64Images = await Promise.all(
      billdetailslist.map(async (item) => {
        const product = plist.find((p) => p.pid === item.pid);
        const productpicname = product?.ppicname || "";
        const opricee = product?.oprice || 0;
        const productnamee = product?.pname || "";        
         const qtyy = item.qty || 1;

        const imageUrl = `http://localhost:9191/product/getproductimage/${productpicname}`;
        const base64 = await toDataURL(imageUrl);

        return {
          ...item,
          base64Image: base64,
          pricee: opricee,
          pproductnamee: productnamee,
          qtyy:qtyy,
          amount:opricee*qtyy
        };
      })
    );

    let y = 20;

    // Add company logo   
    const logoBase64 = await toDataURL(logo);

doc.addImage(logoBase64, "JPEG", 10, 10, 40, 20); 

    doc.setFontSize(18);
doc.setTextColor(40, 40, 40);
doc.setFont("helvetica", "bold");
doc.text("Customer Invoice", 70, y);


y += 5;
doc.setDrawColor(200);
doc.line(10, y, 200, y); // horizontal line
y += 15;


    doc.setFontSize(12);
    doc.text(`Customer ID: ${customer.Cid}`, 10, y);
    y += 8;
    doc.text(`Name       : ${customer.CustomerName}`, 10, y);
    y += 8;
    doc.text(`Address    : ${customer.CAddress}`, 10, y);
    y += 8;
    doc.text(`Contact    : ${customer.CContact}`, 10, y);
    y += 8;
    doc.text(`Bill Date  : ${billdetailslist[0]?.billdate || "N/A"}`, 10, y);
    y += 10;

    doc.setFontSize(13);
    doc.text("Products", 10, y);
    y += 8;

    doc.setFontSize(11);
   doc.setFillColor(240, 240, 240); // light gray
doc.rect(10, y - 4, 190, 8, 'F');
doc.setTextColor(0);
doc.setFont("helvetica", "bold");
doc.text("ID", 12, y);
doc.text("Name", 35, y);
doc.text("Price", 80, y);
doc.text("Quantity", 100, y);
doc.text("Amount", 120, y);
doc.text("Image", 150, y);

    y += 15;

    let total = 0;

    itemsWithBase64Images.forEach((item) => {
      doc.text(`${item.pid}`, 10, y);
      doc.text(`${item.pproductnamee}`, 30, y);
      doc.text(`Rs${item.pricee}`, 80, y);
      doc.text(`${item.qtyy}`, 100, y);
      doc.text(`Rs${item.amount}`, 120, y);
      if (item.base64Image) {
        doc.addImage(item.base64Image, "JPEG", 150, y - 5, 20, 20);
      }

      total += item.pricee * item.qtyy;

      y += 25;
    });

    doc.setFontSize(14);
    doc.text(`Total Amount: Rs${total}`, 10, y + 5);
doc.setFontSize(10);
doc.setTextColor(100);
doc.text("Thank you for shopping with us!", 70, 285);

const dateStr = new Date().toLocaleString();
doc.setFontSize(9);
doc.text(`Generated on: ${dateStr}`, 140, 285);

    doc.save(`CID_${customer.Cid}_Invoice_${billId}.pdf`);
  };
  
  const billTotal = useMemo(() => {
  return billdetailslist.reduce((sum, bitem) => {
    const product = plist.find((p) => p.pid === bitem.pid);
    const price = product?.oprice || 0;
    const qty = bitem.qty || 1;
    return sum + price * qty;
  }, 0);
}, [billdetailslist, plist]);


if (loading) {
  return (
    <div style={{ textAlign: "center", marginTop: "40px" }}>
      <div className="loader"></div>
      <p>Loading data, please wait...</p>
    </div>
  );
}

  return (    
    <div>     
      <center>        
        <p>Customer Id = {props.data}</p>
        <table className="table table-bordered table-striped">

          <tbody>
            <tr>
              <td>Bill Id
                <select onChange={handleBillIdSelect}>
                  <option value="">--Select Bill Id--</option>
                  {billidlist.map((item) => (
                    <option key={item.billid} value={item.billid}>
                      {item.billid}
                    </option>
                  ))}
                </select>
              </td>
                <td>Bill Date
                <select onChange={handleBillDateSelect}>
                  <option value="">--Select Bill Date--</option>
                  {billdatelist.map((item) => (
                    <option key={item.billdate} value={item.billdate}>
                      {item.billdate}
                    </option>
                  ))}
                </select>
              </td>

            </tr>
            
          </tbody>
        </table>
       
        <table className="table table-bordered table-striped">
          <thead>
            <tr>
              <th>Bill Id</th>
              <th>Customer Id</th>
              <th>Bill Date</th>
              <th>Product Name</th>
              <th>Price</th>
              <th>Quantity</th>
              <th>Amount</th>
              <th>Photo</th>
            </tr>
          </thead>
          <tbody>
            {billdetailslist.map((bitem, idx) => {
              const product = plist.find((p) => p.pid === bitem.pid);
              const pname = product?.pname || "";
              const oprice = product?.oprice || 0;
               const qty = bitem.qty || 1; 

              const picname = product?.ppicname || "";

              return (
                <tr key={idx}>
                  <td>{bitem.billid}</td>
                  <td>{bitem.cid}</td>
                  <td>{bitem.billdate}</td>
                  <td>{pname}</td>
                  <td>{oprice}</td>
                   <td>{qty}</td>
                   <td>{oprice*qty}</td>
                  <td>
                    <img
                      src={`http://localhost:9191/product/getproductimage/${picname}`}
                      height="100"
                      width="100"
                      alt="Product"
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>        
        <p><b>Total = Rs {billTotal.toFixed(2)}</b></p>        
        <button onClick={downloadPDF} disabled={!billdetailslist.length}>
  Download Bill PDF
</button>        
      </center>
         <Receipt billid={billId}  onClose={() => setShowReceipt(false)} />
    </div>
  );
}
export default BillByID;

