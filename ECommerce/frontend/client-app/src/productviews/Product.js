
import React, { useEffect, useState } from "react";
import axios from "axios";

function Product({ data }) {
  const venderid = data;

  const [pid, setPId] = useState();
  const [pname, setPName] = useState("");
  const [pprice, setPPrice] = useState("");
  const [oprice, setOPrice] = useState("");
  const [ppicname, setPPicName] = useState("");
  const [pcatgid, setPCatgId] = useState("");
  const [pcatglist, setPCatgList] = useState([]);
  const [image, setImage] = useState({ preview: "", data: "" });
  const [plist, setPList] = useState([]);
  const [isEditing, setIsEditing] = useState(false);

  // --- Fetch categories & next product id ---
  useEffect(() => {
    getNewPid();
    axios.get("http://localhost:9191/productcatg/showproductcatg")
      .then(res => setPCatgList(res.data))
      .catch(err => alert(err));
  }, []);

  // --- Fetch vendor products ---
  const fetchProducts = () => {
    if (venderid) {
      axios.get(`http://localhost:9191/product/showproductbyvender/${venderid}`)
        .then(res => setPList(res.data))
        .catch(err => alert(err));
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [venderid]);

  // --- Get new product id ---
  const getNewPid = () => {
    axios.get("http://localhost:9191/product/getmaxpid")
      .then(res => setPId(res.data.length + 1))
      .catch(err => alert(err));
  };

  // --- Image selection ---
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage({ preview: URL.createObjectURL(file), data: file });
      setPPicName(file.name);
    }
  };

  // --- Upload image ---
  const handleUpload = async (e) => {
    e.preventDefault();
    if (!image.data) { alert("Select a file first"); return; }
    const formData = new FormData();
    formData.append("file", image.data);
    try {
      const response = await fetch("http://localhost:9191/product/saveproductimage", {
        method: "POST", body: formData
      });
      alert(response.ok ? "File Uploaded Successfully" : "Upload Failed");
    } catch (err) { alert("Error: " + err.message); }
  };

  // --- Save or Update Product ---
  const handleSaveButton = () => {
    const obj = { pid, pname, pprice, oprice, ppicname, pcatgid, vid: venderid, status: "Active" };
    if (isEditing) {
      axios.put(`http://localhost:9191/product/updateproduct/${pid}`, obj)
        .then(() => { alert("Product Updated"); fetchProducts(); handleNewButton(); })
        .catch(err => alert(err));
    } else {
      axios.post("http://localhost:9191/product/saveproduct/", obj)
        .then(() => { alert("Product Saved"); fetchProducts(); handleNewButton(); })
        .catch(err => alert(err));
    }
  };

  // --- Reset form ---
  const handleNewButton = () => {
    getNewPid(); setPName(""); setPPrice(""); setOPrice(""); setPPicName(""); setPCatgId("");
    setImage({ preview: "", data: "" }); setIsEditing(false);
  };

  // --- Edit product ---
  const handleEdit = (item) => {
    setPId(item.pid); setPName(item.pname); setPPrice(item.pprice); setOPrice(item.oprice);
    setPPicName(item.ppicname); setPCatgId(item.pcatgid);
    setImage({ preview: `http://localhost:9191/product/getproductimage/${item.ppicname}`, data: "" });
    setIsEditing(true);
  };

  // --- Soft delete product ---
  const handleDelete = (pid) => {
    if (!window.confirm("Delete this product?")) return;
    axios.put(`http://localhost:9191/product/updateproductstatus/${pid}/Inactive`)
      .then(() => { alert("Product Deleted"); fetchProducts(); })
      .catch(err => alert(err));
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2 style={{ textAlign: "center" }}>Manage Products</h2>

      {/* --- PRODUCT FORM --- */}
      <div style={{ maxWidth: "600px", margin: "auto", background: "#f9f9f9", padding: "15px", borderRadius: "8px", boxShadow: "0 2px 6px rgba(0,0,0,0.1)" }}>
        <h4>{isEditing ? "Edit Product" : "Add New Product"}</h4>
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          <label>Product ID: <b>{pid}</b></label>
          <input placeholder="Product Name" value={pname} onChange={e => setPName(e.target.value)} />
          <input type="number" placeholder="Price" value={pprice} onChange={e => setPPrice(e.target.value)} />
          <input type="number" placeholder="Offer Price" value={oprice} onChange={e => setOPrice(e.target.value)} />
          <select value={pcatgid} onChange={e => setPCatgId(e.target.value)}>
            <option value="">-- Select Category --</option>
            {pcatglist.map(cat => <option key={cat.pcatgid} value={cat.pcatgid}>{cat.pcatgname}</option>)}
          </select>
          <input type="file" onChange={handleFileChange} />
          {image.preview && <img src={image.preview} width="100" height="100" alt="Preview" />}
          <button onClick={handleUpload}>Upload Image</button>
          <div style={{ display: "flex", gap: "10px" }}>
            <button onClick={handleNewButton}>New</button>
            <button onClick={handleSaveButton}>{isEditing ? "Update" : "Save"}</button>
          </div>
        </div>
      </div>

      {/* --- PRODUCT LIST --- */}
      <h3 style={{ marginTop: "30px" }}>Product List</h3>
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", minWidth: "700px" }}>
          <thead style={{ background: "#007bff", color: "white" }}>
            <tr><th>SNO</th><th>PID</th><th>Name</th><th>Price</th><th>Offer</th><th>Category</th><th>Photo</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {plist.map((item, index) => (
              <tr key={item.pid} style={{ textAlign: "center" }}>
                <td>{index + 1}</td>
                <td>{item.pid}</td>
                <td>{item.pname}</td>
                <td>{item.pprice}</td>
                <td>{item.oprice}</td>
                <td>{pcatglist.find(c => c.pcatgid === item.pcatgid)?.pcatgname || "N/A"}</td>
                <td><img src={`http://localhost:9191/product/getproductimage/${item.ppicname}`} alt={item.pname} width="60" height="60" style={{ borderRadius: "6px" }} /></td>
                <td>
                  <button onClick={() => handleEdit(item)}>Edit</button>
                  <button onClick={() => handleDelete(item.pid)} style={{ background: "red", color: "white" }}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Product;





// import React, { useEffect, useState } from "react";
// import axios from "axios";
// import { useNavigate } from "react-router-dom";

// function Product({ data }) 
// {   
//   const navigate = useNavigate();
//   const venderid = data;       

//   const [pid, setPId] = useState();
//   const [pname, setPName] = useState("");
//   const [pprice, setPPrice] = useState("");
//   const [oprice, setOPrice] = useState("");
//   const [ppicname, setPPicName] = useState("");
//   const [pcatgid, setPCatgId] = useState("");
//   const [pcatglist, setPCatgList] = useState([]);
//   const [image, setImage] = useState({ preview: "", data: "" });
//   const [plist, setPList] = useState([]);

  
//   useEffect(() => {
//     axios
//       .get("http://localhost:9191/product/getmaxpid")
//       .then((res) => setPId(res.data.length + 1))
//       .catch((err) => alert(err));

//     axios
//       .get("http://localhost:9191/productcatg/showproductcatg")
//       .then((res) => setPCatgList(res.data))
//       .catch((err) => alert(err));
//   }, []);

  
//   useEffect(() => {
//     if (venderid) {
//       axios
//         .get(`http://localhost:9191/product/showproductbyvender/${venderid}`)
//         .then((res) => setPList(res.data))
//         .catch((err) => alert(err));
//     }
//   }, [venderid]);

  
//   const handleFileChange = (e) => {
//     const file = e.target.files[0];
//     if (file) {
//       setImage({ preview: URL.createObjectURL(file), data: file });
//       setPPicName(file.name);
//     }
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     if (!image.data) {
//       alert("Please select a file first.");
//       return;
//     }

//     const formData = new FormData();
//     formData.append("file", image.data);

//     try {
//       const response = await fetch("http://localhost:9191/product/saveproductimage", {
//         method: "POST",
//         body: formData,
//       });

//       if (response.ok) {
//         alert("File Uploaded Successfully");
//       } else {
//         alert("File Upload Failed");
//       }
//     } catch (err) {
//       alert("Error uploading file: " + err.message);
//     }
//   };

//   const handleSaveButton = () => {
//     const obj = {
//       pid,
//       pname,
//       pprice,
//       oprice,
//       ppicname,
//       pcatgid,
//       vid: venderid,    
//       status: "Active",
//     };

//     axios
//       .post("http://localhost:9191/product/saveproduct/", obj)
//       .then(() => {
//         alert("Product Saved");
        
//         return axios.get(`http://localhost:9191/product/showproductbyvender/${venderid}`);
//       })
//       .then((res) => setPList(res.data))
//       .catch((err) => alert(err));
//   };

//   const handleNewButton = () => {
//     axios
//       .get("http://localhost:9191/product/getmaxpid")
//       .then((res) => {
//         setPId(res.data.length + 1);
//         setPName("");
//         setPPrice("");
//         setOPrice("");
//         setPPicName("");
//         setPCatgId("");
//         setImage({ preview: "", data: "" });
//       })
//       .catch((err) => alert(err));
//   };
//   const handleShowButton = () => {
//     axios
//       .get(`http://localhost:9191/product/showproductbyvender/${venderid}`)
//       .then((res) => setPList(res.data))
//       .catch((err) => alert(err));
//   };


//   return (
//     <div>
//       <center>
//         <div style={{ display: "flex", justifyContent: "space-between", width: "80%" }}>
//           <p>Vendor Id: {venderid}</p>
          
//         </div>



//         <p style={{ backgroundColor: "green", color: "white" }}>Product Form</p>

//         {/* --- PRODUCT FORM TABLE --- */}
//         <div className="jumbotron" style={{ marginLeft: 20, marginRight: 20, borderRadius: 5 }}>
//           <table>
//             <tbody>
//               <tr>
//                 <td>Product Id</td>
//                 <td>{pid}</td>
//               </tr>
//               <tr>
//                 <td>Product Name</td>
//                 <td>
//                   <input type="text" value={pname} onChange={(e) => setPName(e.target.value)} />
//                 </td>
//               </tr>
//               <tr>
//                 <td>Price</td>
//                 <td>
//                   <input type="number" value={pprice} onChange={(e) => setPPrice(e.target.value)} />
//                 </td>
//               </tr>
//               <tr>
//                 <td>Offer Price</td>
//                 <td>
//                   <input type="number" value={oprice} onChange={(e) => setOPrice(e.target.value)} />
//                 </td>
//               </tr>
//               <tr>
//                 <td>Select Photo</td>
//                 <td>
//                   <input type="file" onChange={handleFileChange} />
//                   {image.preview && <img src={image.preview} width="100" height="100" alt="Preview" />}
//                 </td>
//               </tr>
//               <tr>
//                 <td>Upload Product Photo</td>
//                 <td>
//                   <button type="button" onClick={handleSubmit}>Upload</button>
//                 </td>
//               </tr>
//               <tr>
//                 <td>Category</td>
//                 <td>
//                   <select value={pcatgid} onChange={(e) => setPCatgId(e.target.value)}>
//                     <option value="">-- Select Category --</option>
//                     {pcatglist.map((item) => (
//                       <option key={item.pcatgid} value={item.pcatgid}>
//                         {item.pcatgname}
//                       </option>
//                     ))}
//                   </select>
//                 </td>
//               </tr>
//               <tr>
//                 <td><button type="button" onClick={handleNewButton}>New</button></td>
//                 <td><button type="button" onClick={handleSaveButton}>Save</button></td>
//                 <td><button type="button" onClick={handleShowButton}>Show</button></td>
//               </tr>
//             </tbody>
//           </table>
//         </div>

//         {/* --- PRODUCT LIST TABLE --- */}
//         <p style={{ backgroundColor: "green", color: "white" }}>Product List</p>

//         <div className="jumbotron" style={{ marginLeft: 20, marginRight: 20, borderRadius: 5 }}>
//           <table border="1">
//             <thead>
//               <tr>
//                 <th>SNO</th>
//                 <th>Product Id</th>
//                 <th>Product Name</th>
//                 <th>Price</th>
//                 <th>Offer Price</th>
//                 <th>Category Name</th>
//                 <th>Photo</th>
//               </tr>
//             </thead>
//             <tbody>
//               {plist.map((item, index) => (
//                 <tr key={item.pid}>
//                   <td>{index + 1}</td>
//                   <td>{item.pid}</td>
//                   <td>{item.pname}</td>
//                   <td>{item.pprice}</td>
//                   <td>{item.oprice}</td>
//                   <td>{pcatglist.find((c) => c.pcatgid === item.pcatgid)?.pcatgname || "N/A"}</td>
//                   <td>
//                     <img
//                       src={`http://localhost:9191/product/getproductimage/${item.ppicname}`}
//                       alt={item.pname}
//                       height="100"
//                       width="100"
//                     />
//                   </td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>
//       </center>
//     </div>
//   );
// }

// export default Product;

//second change
// import React, { useEffect, useState } from "react";
// import axios from "axios";

// function Product({ data }) {
//   const venderid = data;

//   const [pid, setPId] = useState();
//   const [pname, setPName] = useState("");
//   const [pprice, setPPrice] = useState("");
//   const [oprice, setOPrice] = useState("");
//   const [ppicname, setPPicName] = useState("");
//   const [pcatgid, setPCatgId] = useState("");
//   const [pcatglist, setPCatgList] = useState([]);
//   const [image, setImage] = useState({ preview: "", data: "" });
//   const [plist, setPList] = useState([]);

//   // --- Fetch categories & next product id ---
//   useEffect(() => {
//     axios
//       .get("http://localhost:9191/product/getmaxpid")
//       .then((res) => setPId(res.data.length + 1))
//       .catch((err) => alert(err));

//     axios
//       .get("http://localhost:9191/productcatg/showproductcatg")
//       .then((res) => setPCatgList(res.data))
//       .catch((err) => alert(err));
//   }, []);

//   // --- Fetch vendor products ---
//   const fetchProducts = () => {
//     if (venderid) {
//       axios
//         .get(`http://localhost:9191/product/showproductbyvender/${venderid}`)
//         .then((res) => setPList(res.data))
//         .catch((err) => alert(err));
//     }
//   };

//   useEffect(() => {
//     fetchProducts();
//   }, [venderid]);

//   // --- Image selection ---
//   const handleFileChange = (e) => {
//     const file = e.target.files[0];
//     if (file) {
//       setImage({ preview: URL.createObjectURL(file), data: file });
//       setPPicName(file.name);
//     }
//   };

//   // --- Upload image ---
//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     if (!image.data) {
//       alert("Please select a file first.");
//       return;
//     }

//     const formData = new FormData();
//     formData.append("file", image.data);

//     try {
//       const response = await fetch("http://localhost:9191/product/saveproductimage", {
//         method: "POST",
//         body: formData,
//       });

//       if (response.ok) {
//         alert("File Uploaded Successfully");
//       } else {
//         alert("File Upload Failed");
//       }
//     } catch (err) {
//       alert("Error uploading file: " + err.message);
//     }
//   };

//   // --- Save Product ---
//   const handleSaveButton = () => {
//     const obj = {
//       pid,
//       pname,
//       pprice,
//       oprice,
//       ppicname,
//       pcatgid,
//       vid: venderid,
//       status: "Active",
//     };

//     axios
//       .post("http://localhost:9191/product/saveproduct/", obj)
//       .then(() => {
//         alert("Product Saved");
//         fetchProducts(); // refresh list
//         handleNewButton(); // clear form
//       })
//       .catch((err) => alert(err));
//   };

//   // --- Reset form ---
//   const handleNewButton = () => {
//     axios
//       .get("http://localhost:9191/product/getmaxpid")
//       .then((res) => {
//         setPId(res.data.length + 1);
//         setPName("");
//         setPPrice("");
//         setOPrice("");
//         setPPicName("");
//         setPCatgId("");
//         setImage({ preview: "", data: "" });
//       })
//       .catch((err) => alert(err));
//   };

//   return (
//     <div style={{ padding: "20px" }}>
//       <h2 style={{ textAlign: "center", marginBottom: "15px" }}>Manage Products</h2>

//       {/* --- PRODUCT FORM --- */}
//       <div
//         style={{
//           background: "#f9f9f9",
//           padding: "15px",
//           borderRadius: "8px",
//           maxWidth: "600px",
//           margin: "auto",
//           boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
//         }}
//       >
//         <h4 style={{ marginBottom: "10px" }}>Add / Edit Product</h4>
//         <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
//           <label>Product ID: <b>{pid}</b></label>

//           <input
//             type="text"
//             placeholder="Product Name"
//             value={pname}
//             onChange={(e) => setPName(e.target.value)}
//           />

//           <input
//             type="number"
//             placeholder="Price"
//             value={pprice}
//             onChange={(e) => setPPrice(e.target.value)}
//           />

//           <input
//             type="number"
//             placeholder="Offer Price"
//             value={oprice}
//             onChange={(e) => setOPrice(e.target.value)}
//           />

//           <select value={pcatgid} onChange={(e) => setPCatgId(e.target.value)}>
//             <option value="">-- Select Category --</option>
//             {pcatglist.map((item) => (
//               <option key={item.pcatgid} value={item.pcatgid}>
//                 {item.pcatgname}
//               </option>
//             ))}
//           </select>

//           <input type="file" onChange={handleFileChange} />
//           {image.preview && (
//             <img
//               src={image.preview}
//               width="100"
//               height="100"
//               alt="Preview"
//               style={{ borderRadius: "8px", marginTop: "5px" }}
//             />
//           )}

//           <button onClick={handleSubmit}>Upload Image</button>
//           <div style={{ display: "flex", gap: "10px" }}>
//             <button onClick={handleNewButton}>New</button>
//             <button onClick={handleSaveButton}>Save</button>
//           </div>
//         </div>
//       </div>

//       {/* --- PRODUCT LIST --- */}
//       <h3 style={{ marginTop: "30px" }}>Product List</h3>

//       {/* Responsive Table / Cards */}
//       <div style={{ overflowX: "auto" }}>
//         <table style={{ width: "100%", borderCollapse: "collapse", minWidth: "600px" }}>
//           <thead style={{ background: "#007bff", color: "white" }}>
//             <tr>
//               <th>SNO</th>
//               <th>Product Id</th>
//               <th>Product Name</th>
//               <th>Price</th>
//               <th>Offer Price</th>
//               <th>Category</th>
//               <th>Photo</th>
//             </tr>
//           </thead>
//           <tbody>
//             {plist.map((item, index) => (
//               <tr key={item.pid} style={{ textAlign: "center" }}>
//                 <td>{index + 1}</td>
//                 <td>{item.pid}</td>
//                 <td>{item.pname}</td>
//                 <td>{item.pprice}</td>
//                 <td>{item.oprice}</td>
//                 <td>{pcatglist.find((c) => c.pcatgid === item.pcatgid)?.pcatgname || "N/A"}</td>
//                 <td>
//                   <img
//                     src={`http://localhost:9191/product/getproductimage/${item.ppicname}`}
//                     alt={item.pname}
//                     height="80"
//                     width="80"
//                     style={{ borderRadius: "6px" }}
//                   />
//                 </td>
//               </tr>
//             ))}
//           </tbody>
//         </table>
//       </div>

//       {/* --- Card layout for small screens --- */}
//       <div className="product-cards" style={{ display: "none" }}>
//         {plist.map((item, index) => (
//           <div key={item.pid} style={{ border: "1px solid #ccc", padding: "10px", borderRadius: "8px", marginBottom: "10px" }}>
//             <h4>{item.pname}</h4>
//             <p>Price: {item.pprice}</p>
//             <p>Offer: {item.oprice}</p>
//             <p>Category: {pcatglist.find((c) => c.pcatgid === item.pcatgid)?.pcatgname || "N/A"}</p>
//             <img
//               src={`http://localhost:9191/product/getproductimage/${item.ppicname}`}
//               alt={item.pname}
//               height="100"
//               width="100"
//               style={{ borderRadius: "6px" }}
//             />
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// }

// export default Product;

//third change

// import React, { useEffect, useState } from "react";
// import axios from "axios";

// function Product({ data }) {
//   const venderid = data;

//   const [pid, setPId] = useState();
//   const [pname, setPName] = useState("");
//   const [pprice, setPPrice] = useState("");
//   const [oprice, setOPrice] = useState("");
//   const [ppicname, setPPicName] = useState("");
//   const [pcatgid, setPCatgId] = useState("");
//   const [pcatglist, setPCatgList] = useState([]);
//   const [image, setImage] = useState({ preview: "", data: "" });
//   const [plist, setPList] = useState([]);
//   const [isEditing, setIsEditing] = useState(false);

//   // --- Fetch categories & next product id ---
//   useEffect(() => {
//     getNewPid();
//     axios
//       .get("http://localhost:9191/productcatg/showproductcatg")
//       .then((res) => setPCatgList(res.data))
//       .catch((err) => alert(err));
//   }, []);

//   // --- Fetch vendor products ---
//   const fetchProducts = () => {
//     if (venderid) {
//       axios
//         .get(`http://localhost:9191/product/showproductbyvender/${venderid}`)
//         .then((res) => setPList(res.data))
//         .catch((err) => alert(err));
//     }
//   };

//   useEffect(() => {
//     fetchProducts();
//   }, [venderid]);

//   // --- Get new product id ---
//   const getNewPid = () => {
//     axios
//       .get("http://localhost:9191/product/getmaxpid")
//       .then((res) => setPId(res.data.length + 1))
//       .catch((err) => alert(err));
//   };

//   // --- Image selection ---
//   const handleFileChange = (e) => {
//     const file = e.target.files[0];
//     if (file) {
//       setImage({ preview: URL.createObjectURL(file), data: file });
//       setPPicName(file.name);
//     }
//   };

//   // --- Upload image ---
//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     if (!image.data) {
//       alert("Please select a file first.");
//       return;
//     }

//     const formData = new FormData();
//     formData.append("file", image.data);

//     try {
//       const response = await fetch("http://localhost:9191/product/saveproductimage", {
//         method: "POST",
//         body: formData,
//       });

//       if (response.ok) {
//         alert("File Uploaded Successfully");
//       } else {
//         alert("File Upload Failed");
//       }
//     } catch (err) {
//       alert("Error uploading file: " + err.message);
//     }
//   };

//   // --- Save Product (New or Update) ---
//   const handleSaveButton = () => {
//     const obj = {
//       pid,
//       pname,
//       pprice,
//       oprice,
//       ppicname,
//       pcatgid,
//       vid: venderid,
//       status: "Active",
//     };

//     const url = isEditing
//       ? "http://localhost:9191/product/updateproduct" // 👈 update API
//       : "http://localhost:9191/product/saveproduct/";

//     axios
//       .post(url, obj)
//       .then(() => {
//         alert(isEditing ? "Product Updated" : "Product Saved");
//         fetchProducts();
//         handleNewButton(); // reset form
//       })
//       .catch((err) => alert(err));
//   };

//   // --- Reset form ---
//   const handleNewButton = () => {
//     getNewPid();
//     setPName("");
//     setPPrice("");
//     setOPrice("");
//     setPPicName("");
//     setPCatgId("");
//     setImage({ preview: "", data: "" });
//     setIsEditing(false);
//   };

//   // --- Edit product ---
//   const handleEdit = (item) => {
//   setPId(item.pid); // ✅ fixed
//   setPName(item.pname);
//   setPPrice(item.pprice);
//   setOPrice(item.oprice);
//   setPPicName(item.ppicname);
//   setPCatgId(item.pcatgid);
//   setImage({ preview: `http://localhost:9191/product/getproductimage/${item.ppicname}`, data: "" });
//   setIsEditing(true);

//   const obj = {
//       pid,
//       pname,
//       pprice,
//       oprice,
//       ppicname,
//       pcatgid,
//       vid: venderid,
//       status: "Active",
//     };
 
// };


//   // --- Delete product ---
//   const handleDelete = (id) => {
//     if (window.confirm("Are you sure you want to delete this product?")) {
//       axios
//         .delete(`http://localhost:9191/product/deleteproduct/${id}`)
//         .then(() => {
//           alert("Product Deleted");
//           fetchProducts();
//         })
//         .catch((err) => alert(err));
//     }
//   };

//   return (
//     <div style={{ padding: "20px" }}>
//       <h2 style={{ textAlign: "center", marginBottom: "15px" }}>Manage Products</h2>

//       {/* --- PRODUCT FORM --- */}
//       <div
//         style={{
//           background: "#f9f9f9",
//           padding: "15px",
//           borderRadius: "8px",
//           maxWidth: "600px",
//           margin: "auto",
//           boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
//         }}
//       >
//         <h4 style={{ marginBottom: "10px" }}>{isEditing ? "Edit Product" : "Add New Product"}</h4>
//         <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
//           <label>Product ID: <b>{pid}</b></label>

//           <input
//             type="text"
//             placeholder="Product Name"
//             value={pname}
//             onChange={(e) => setPName(e.target.value)}
//           />

//           <input
//             type="number"
//             placeholder="Price"
//             value={pprice}
//             onChange={(e) => setPPrice(e.target.value)}
//           />

//           <input
//             type="number"
//             placeholder="Offer Price"
//             value={oprice}
//             onChange={(e) => setOPrice(e.target.value)}
//           />

//           <select value={pcatgid} onChange={(e) => setPCatgId(e.target.value)}>
//             <option value="">-- Select Category --</option>
//             {pcatglist.map((item) => (
//               <option key={item.pcatgid} value={item.pcatgid}>
//                 {item.pcatgname}
//               </option>
//             ))}
//           </select>

//           <input type="file" onChange={handleFileChange} />
//           {image.preview && (
//             <img
//               src={image.preview}
//               width="100"
//               height="100"
//               alt="Preview"
//               style={{ borderRadius: "8px", marginTop: "5px" }}
//             />
//           )}

//           <button onClick={handleSubmit}>Upload Image</button>
//           <div style={{ display: "flex", gap: "10px" }}>
//             <button onClick={handleNewButton}>New</button>
//             <button onClick={handleSaveButton}>{isEditing ? "Update" : "Save"}</button>
//           </div>
//         </div>
//       </div>

//       {/* --- PRODUCT LIST --- */}
//       <h3 style={{ marginTop: "30px" }}>Product List</h3>

//       <div style={{ overflowX: "auto" }}>
//         <table style={{ width: "100%", borderCollapse: "collapse", minWidth: "700px" }}>
//           <thead style={{ background: "#007bff", color: "white" }}>
//             <tr>
//               <th>SNO</th>
//               <th>Product Id</th>
//               <th>Product Name</th>
//               <th>Price</th>
//               <th>Offer Price</th>
//               <th>Category</th>
//               <th>Photo</th>
//               <th>Actions</th>
//             </tr>
//           </thead>
//           <tbody>
//             {plist.map((item, index) => (
//               <tr key={item.pid} style={{ textAlign: "center" }}>
//                 <td>{index + 1}</td>
//                 <td>{item.pid}</td>
//                 <td>{item.pname}</td>
//                 <td>{item.pprice}</td>
//                 <td>{item.oprice}</td>
//                 <td>{pcatglist.find((c) => c.pcatgid === item.pcatgid)?.pcatgname || "N/A"}</td>
//                 <td>
//                   <img
//                     src={`http://localhost:9191/product/getproductimage/${item.ppicname}`}
//                     alt={item.pname}
//                     height="60"
//                     width="60"
//                     style={{ borderRadius: "6px" }}
//                   />
//                 </td>
//                 <td>
//                   <button onClick={() => handleEdit(item)} style={{ marginRight: "5px" }}>
//                     Edit
//                   </button>
//                   <button onClick={() => handleDelete(item.pid)} style={{ background: "red", color: "white" }}>
//                     Delete
//                   </button>
//                 </td>
//               </tr>
//             ))}
//           </tbody>
//         </table>
//       </div>
//     </div>
//   );
// }

// export default Product;
