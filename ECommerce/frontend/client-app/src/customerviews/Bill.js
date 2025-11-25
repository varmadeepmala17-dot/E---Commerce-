import React, { useEffect, useState } from "react";
import axios from "axios";
import logo from "../logo.svg";

function Bill({ data, onBack, onPaymentSuccess }) {
  const [mydate, setMyDate] = useState("");
  const [cname, setCName] = useState("");
  const [caddress, setCAddress] = useState("");
  const [ccontact, setCContact] = useState("");
  const [sitems, setSItems] = useState([]);
  const [nextbillid, setNextBillId] = useState("");
  const [isPaymentDone, setIsPaymentDone] = useState(false);

  useEffect(() => {
    if (!data || !data.cid || !data.selitems) return;

    setSItems(data.selitems);

    axios
      .get(`http://localhost:9191/customer/getcustomerdetails/${data.cid}`)
      .then((res) => {
        setCName(res.data.CustomerName);
        setCAddress(res.data.CAddress);
        setCContact(res.data.CContact);
        setMyDate(getCurrentDate());
      })
      .catch((err) => alert(err));
  }, [data]);

  // ✅ Calculate total with quantities
  const total = sitems.reduce(
    (acc, item) => acc + (item.oprice || 0) * (data.quantities?.[item.pid] || 1),
    0
  );

  function getCurrentDate() {
    const date = new Date();
    return `${date.getDate()}-${date.getMonth() + 1}-${date.getFullYear()}`;
  }

  function loadScript(src) {
    return new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = src;
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  }

  // ✅ Save bill + sales entries with quantity
  async function SaveBill() {
    if (!data || !data.cid || !sitems.length) return;

    const res = await axios.get("http://localhost:9191/bill/getbillid/");
    const nextBillId = parseInt(res.data[0].billid) + 1;
    setNextBillId(nextBillId);

    const currentDate = getCurrentDate();

    for (const item of sitems) {
      const qty = data.quantities?.[item.pid] || 1;
      const subtotal = item.oprice * qty;

      // Save in bill
      await axios.post("http://localhost:9191/bill/billsave", {
        billid: nextBillId,
        billdate: currentDate,
        cid: data.cid,
        pid: item.pid,
        qty:qty
      });

      // Save in sales
      await axios
        .post("http://localhost:9191/sales/add", {
          venderId: item.vid,
          productId: item.pid,
          quantity: qty,
          totalPrice: subtotal,
          billid: nextBillId,
          date: currentDate,
        })
        .catch((err) => {
          console.error("Sales save error", err);
          alert(err);
        });
    }
  }

  async function displayRazorpay() {
    if (isPaymentDone) {
      alert("Payment Already Done");
      return;
    }

    await SaveBill();

    const res = await loadScript(
      "https://checkout.razorpay.com/v1/checkout.js"
    );
    if (!res) {
      alert("Razorpay SDK failed to load. Are you online?");
      return;
    }

    const myamount = total * 100;

    const result = await axios.post(
      `http://localhost:9191/payment/orders/${myamount}`
    );

    const { amount, id: order_id, currency } = result.data;

    const options = {
      key: "rzp_test_8CxHBNuMQt1Qn8",
      amount: amount.toString(),
      currency,
      name: "Universal Informatics Pvt. Ltd. Indore",
      description: "Test Transaction",
      image: { logo },
      order_id,
      handler: async function (response) {
        await axios.post(
          "http://localhost:9191/paymentdetails/paymentdetailsave",
          {
            orderCreationId: order_id,
            razorpayPaymentId: response.razorpay_payment_id,
            razorpayOrderId: response.razorpay_order_id,
            razorpaySignature: response.razorpay_signature,
            cid: data.cid,
            amount: amount / 100,
          }
        );

        setIsPaymentDone(true);
        alert("Payment Successful!");

        // ✅ Clear cart in parent
        if (onPaymentSuccess) onPaymentSuccess();
      },
      prefill: {
        name: cname,
        email: "universal@gmail.com",
        contact: ccontact || "9999999999",
      },
      notes: { address: "Universal Informatics Indore Pvt. Ltd." },
      theme: { color: "#61dafb" },
    };

    const paymentObject = new window.Razorpay(options);
    paymentObject.open();
  }

  return (
    <div style={{ padding: "20px" }}>
      <button onClick={onBack} style={{ marginBottom: "10px" }}>
        ⬅ Back to Product List
      </button>

      {!data || !data.cid || !data.selitems ? (
        <div style={{ color: "red" }}>❌ No billing data available</div>
      ) : (
        <>
          <table>
            <tbody>
              <tr>
                <td>Customer Id</td>
                <td>{data.cid}</td>
              </tr>
              <tr>
                <td>Customer Name</td>
                <td>{cname}</td>
              </tr>
              <tr>
                <td>Address</td>
                <td>{caddress}</td>
              </tr>
              <tr>
                <td>Contact</td>
                <td>{ccontact}</td>
              </tr>
              <tr>
                <td>Bill Date</td>
                <td>{mydate}</td>
              </tr>
            </tbody>
          </table>

          <center>
            <h4 style={{ backgroundColor: "green", color: "white" }}>Bill</h4>
            <table border="1" cellPadding="5">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Product Name</th>
                  <th>Qty</th>
                  <th>Price</th>
                  <th>Subtotal</th>
                  <th>Photo</th>
                </tr>
              </thead>
              <tbody>
                {sitems.map((item) => {
                  const qty = data.quantities?.[item.pid] || 1;
                  const subtotal = item.oprice * qty;
                  return (
                    <tr key={item.pid}>
                      <td>{item.pid}</td>
                      <td>{item.pname}</td>
                      <td>{qty}</td>
                      <td>₹{item.oprice}</td>
                      <td>₹{subtotal}</td>
                      <td>
                        <img
                          src={`http://localhost:9191/product/getproductimage/${item.ppicname}`}
                          height="50"
                          width="50"
                          alt={item.pname}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            <h4 style={{ backgroundColor: "green", color: "white" }}>
              Total Amount = ₹{total}
            </h4>

            <button
              type="button"
              onClick={displayRazorpay}
              style={{
                padding: "10px 20px",
                backgroundColor: "#007bff",
                color: "white",
                border: "none",
                borderRadius: "5px",
                cursor: "pointer",
              }}
            >
              Pay Now
            </button>
          </center>
        </>
      )}
    </div>
  );
}

export default Bill;
