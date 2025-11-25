// src/productviews/VendorSales.js
import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import jsPDF from "jspdf";
import "jspdf-autotable";
import * as XLSX from "xlsx";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from "chart.js";
import "./VendorSales.css";

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip, Legend);

function VendorSales({ vender }) {
  const [sales, setSales] = useState([]);
  const [salesSearch, setSalesSearch] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [salesPage, setSalesPage] = useState(1);
  const [salesPerPage] = useState(10);

  const [grandTotal, setGrandTotal] = useState(0);
  const [productTotals, setProductTotals] = useState({});
  const [totalProductsSold, setTotalProductsSold] = useState(0);

  const chartRef = useRef(null); // 🔹 Reference for chart image

  useEffect(() => {
    if (!vender?.Vid) return;
    const fetchSales = async () => {
      try {
        const res = await axios.get(`http://localhost:9191/sales/vender/${vender.Vid}`);
        setSales(res.data.sales || []);
      } catch (err) {
        console.error(err);
        alert("Error fetching sales data");
      }
    };
    fetchSales();
  }, [vender.Vid]);

  const filteredSales = sales.filter((s) => {
    const productName = s.product?.pname?.toLowerCase() || "";
    const billIdStr = s.billid ? s.billid.toString() : "";
    const searchLower = salesSearch.toLowerCase();

    const matchSearch =
      productName.includes(searchLower) || billIdStr.includes(searchLower);

    const saleDate = new Date(s.date);
    const matchDate =
      (!fromDate || saleDate >= new Date(fromDate)) &&
      (!toDate || saleDate <= new Date(toDate));

    return matchSearch && matchDate;
  });

  const totalPages = Math.ceil(filteredSales.length / salesPerPage);
  const startIndex = (salesPage - 1) * salesPerPage;
  const currentSales = filteredSales.slice(startIndex, startIndex + salesPerPage);

  useEffect(() => {
    const totalRevenue = filteredSales.reduce((sum, s) => sum + (s.totalPrice || 0), 0);
    setGrandTotal(totalRevenue);

    const summary = {};
    let totalQty = 0;
    filteredSales.forEach((s) => {
      const pname = s.product?.pname || "Unknown";
      if (!summary[pname]) summary[pname] = { qty: 0, revenue: 0 };
      summary[pname].qty += s.quantity;
      summary[pname].revenue += s.totalPrice;
      totalQty += s.quantity;
    });

    setProductTotals(summary);
    setTotalProductsSold(totalQty);
  }, [filteredSales]);

  // --- Chart Data ---
  const chartData = {
    labels: Object.keys(productTotals),
    datasets: [
      {
        label: "Revenue (₹)",
        data: Object.values(productTotals).map((p) => p.revenue),
        backgroundColor: "rgba(54,162,235,0.6)",
        borderColor: "rgba(54,162,235,1)",
        borderWidth: 1,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: { legend: { position: "top" } },
    scales: {
      y: {
        beginAtZero: true,
        ticks: { callback: (val) => `₹${val}` },
      },
    },
  };

  // --- Export PDF ---
  const exportPDF = async () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text(`Sales Report - ${vender.VenderName}`, 10, 10);

    if (fromDate || toDate)
      doc.text(`(${fromDate || "All"} → ${toDate || "Now"})`, 10, 18);

    doc.autoTable({
      startY: 25,
      head: [["Bill ID", "Date", "Product", "Qty", "Price", "Offer Price"]],
      body: filteredSales.map((s) => [
        s.billid,
        new Date(s.date).toLocaleDateString(),
        s.product?.pname || "Unknown",
        s.quantity,
        s.product?.pprice || "-",
        s.totalPrice,
      ]),
    });

    let y = doc.lastAutoTable.finalY + 10;
    doc.text("Per-Product Summary", 14, y);
    doc.autoTable({
      startY: y + 5,
      head: [["Product", "Total Qty", "Revenue"]],
      body: Object.keys(productTotals).map((p) => [
        p,
        productTotals[p].qty,
        productTotals[p].revenue,
      ]),
    });

    y = doc.lastAutoTable.finalY + 10;
    doc.text(`Total Products Sold: ${totalProductsSold}`, 14, y);
    y += 8;
    doc.text(`Grand Total Sales: ₹${grandTotal.toLocaleString("en-IN")}`, 14, y);
    y += 15;

    // 🔹 Add Chart Image if available
    const chart = chartRef.current;
    if (chart) {
      const chartImage = chart.toBase64Image();
      const pageWidth = doc.internal.pageSize.getWidth();
      const chartWidth = 150;
      const chartHeight = 90;
      const x = (pageWidth - chartWidth) / 2;
      doc.addImage(chartImage, "PNG", x, y, chartWidth, chartHeight);
      y += chartHeight + 10;
    }

    doc.save(`Vendor_${vender.Vid}_Sales_Report.pdf`);
  };

  // --- Export Excel ---
  const exportExcel = () => {
    const wsData = [
      ["Sales Report", vender.VenderName],
      ["Date Range", `${fromDate || "All"} → ${toDate || "Now"}`],
      [],
      ["Bill ID", "Date", "Product", "Qty", "Price", "Offer Price"],
      ...filteredSales.map((s) => [
        s.billid,
        new Date(s.date).toLocaleDateString(),
        s.product?.pname || "Unknown",
        s.quantity,
        s.product?.pprice || "-",
        s.totalPrice,
      ]),
      [],
      ["Per-Product Summary"],
      ["Product", "Total Qty", "Revenue"],
      ...Object.keys(productTotals).map((p) => [
        p,
        productTotals[p].qty,
        productTotals[p].revenue,
      ]),
      [],
      ["Total Products Sold", totalProductsSold],
      ["Grand Total Sales", grandTotal],
      [],
      ["Chart Data (Revenue per Product)"],
      ["Product", "Revenue (₹)"],
      ...Object.keys(productTotals).map((p) => [p, productTotals[p].revenue]),
    ];

    const ws = XLSX.utils.aoa_to_sheet(wsData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Sales Report");
    XLSX.writeFile(wb, `Vendor_${vender.Vid}_Sales_Report.xlsx`);
  };

  return (
    <div className="vendor-sales-container">
      <h3>Sales Report</h3>

      <div className="filters">
        <input
          type="text"
          placeholder="Search by Bill ID or Product"
          value={salesSearch}
          onChange={(e) => {
            setSalesSearch(e.target.value);
            setSalesPage(1);
          }}
          className="search-input"
        />
        <div className="date-filters">
          <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
          <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} />
          <button onClick={() => { setFromDate(""); setToDate(""); }}>Reset Dates</button>
        </div>
      </div>

      <div className="export-buttons">
        <button onClick={exportPDF} disabled={!filteredSales.length}>📄 PDF</button>
        <button onClick={exportExcel} disabled={!filteredSales.length}>📊 Excel</button>
      </div>

      <div className="sales-table-wrapper">
        {filteredSales.length === 0 ? (
          <p style={{ textAlign: "center" }}>No sales found for filters.</p>
        ) : (
          <table border="1" cellPadding="8" style={{ width: "100%" }}>
            <thead>
              <tr>
                <th>Bill ID</th>
                <th>Date</th>
                <th>Product</th>
                <th>Qty</th>
                <th>Price (₹)</th>
                <th>Offer Price (₹)</th>
              </tr>
            </thead>
            <tbody>
              {currentSales.map((s) => (
                <tr key={s._id}>
                  <td>{s.billid}</td>
                  <td>{new Date(s.date).toLocaleDateString()}</td>
                  <td>{s.product?.pname || "Unknown"}</td>
                  <td>{s.quantity}</td>
                  <td>{s.product?.pprice || "-"}</td>
                  <td>{s.totalPrice}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {totalPages > 1 && (
        <div className="pagination">
          {Array.from({ length: totalPages }, (_, i) => (
            <button
              key={i}
              onClick={() => setSalesPage(i + 1)}
              style={{
                margin: "2px",
                backgroundColor: salesPage === i + 1 ? "#007bff" : "#eee",
                color: salesPage === i + 1 ? "white" : "black",
              }}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}

      <h5>Per-Product Summary</h5>
      <table border="1" cellPadding="8" style={{ width: "100%" }}>
        <thead>
          <tr>
            <th>Product</th>
            <th>Total Qty</th>
            <th>Total Revenue (₹)</th>
          </tr>
        </thead>
        <tbody>
          {Object.keys(productTotals).map((p) => (
            <tr key={p}>
              <td>{p}</td>
              <td>{productTotals[p].qty}</td>
              <td>{productTotals[p].revenue}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h5>Total Products Sold: {totalProductsSold}</h5>
      <h5>Grand Total Sales: ₹{grandTotal.toLocaleString("en-IN")}</h5>

      {Object.keys(productTotals).length > 0 && (
        <details style={{ marginTop: "20px" }}>
          <summary>📊 View Revenue Chart</summary>
          <div style={{ width: "100%", maxWidth: "800px", margin: "20px auto" }}>
            <Bar ref={chartRef} data={chartData} options={chartOptions} />
          </div>
        </details>
      )}
    </div>
  );
}

export default VendorSales;
