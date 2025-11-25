import React, { useEffect, useState } from "react";
import axios from "axios";

function EditCustomerProfile({ user, onClose, onUpdate }) {
  const [formData, setFormData] = useState(null);
  const [stlist, setStList] = useState([]);
  const [ctlist, setCtList] = useState([]);
  const [newImage, setNewImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [errors, setErrors] = useState({});

  // Load existing customer + states
  useEffect(() => {
    axios
      .get(`http://localhost:9191/customer/getcustomerdetails/${user.Cid}`)
      .then((res) => {
        setFormData(res.data);
        if (res.data.StId) {
          axios
            .get(`http://localhost:9191/city/showcitybystate/${res.data.StId}`)
            .then((ctRes) => setCtList(ctRes.data));
        }
      })
      .catch((err) => console.error(err));

    axios
      .get("http://localhost:9191/state/show/")
      .then((res) => setStList(res.data))
      .catch((err) => console.error(err));
  }, [user.Cid]);

  if (!formData) return <div>Loading...</div>;

  // Handle field change
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // State change -> reload cities
  const handleStateChange = (e) => {
    const stid = e.target.value;
    setFormData({ ...formData, StId: stid, CtId: "" });
    axios
      .get(`http://localhost:9191/city/showcitybystate/${stid}`)
      .then((res) => setCtList(res.data))
      .catch((err) => console.error(err));
  };

  // Image selection
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setNewImage(file);
    setPreview(file ? URL.createObjectURL(file) : null);
  };

  // Validate form
  const validate = () => {
    const errs = {};
    if (!formData.CustomerName?.trim()) errs.CustomerName = "Full Name is required";
    if (!formData.StId) errs.StId = "State is required";
    if (!formData.CtId) errs.CtId = "City is required";
    if (!formData.CAddress?.trim()) errs.CAddress = "Address is required";
    // if (!formData.CContact?.match(/^[0-9]{10}$/))
    // if (!/^\d{10}$/.test(contactStr)) temp.CContact = "Contact must be exactly 10 digits";
    //   errs.CContact = "Contact must be 10 digits";
    if (!formData.CEmail?.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/))
      errs.CEmail = "Valid email is required";

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    try {
      const form = new FormData();
      form.append("CustomerName", formData.CustomerName);
      form.append("StId", formData.StId);
      form.append("CtId", formData.CtId);
      form.append("CAddress", formData.CAddress);
      form.append("CContact", formData.CContact);
      form.append("CEmail", formData.CEmail);

      if (newImage) {
        form.append("CPicName", newImage); // only if new image chosen
      }

      const res = await axios.put(
        `http://localhost:9191/customer/update/${user.Cid}`,
        form,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      alert(res.data.message);
      const updatedUser = res.data.customer;

      // Save updated info into storage
      const storage =
        localStorage.getItem("userSession") !== null
          ? localStorage
          : sessionStorage;
      storage.setItem("userSession", JSON.stringify(updatedUser));

      onUpdate(updatedUser); // refresh CustomerHome
      onClose();
    } catch (err) {
      console.error(err);
      alert("Error updating profile");
    }
  };

  return (
    <div style={{ marginTop: 20, padding: 15, border: "1px solid #ccc" }}>
      <h4>Edit Profile</h4>

      <input
        type="text"
        name="CustomerName"
        value={formData.CustomerName || ""}
        onChange={handleChange}
        placeholder="Full Name"
      />
      {errors.CustomerName && <p style={{ color: "red" }}>{errors.CustomerName}</p>}
      <br />

      <select name="StId" value={formData.StId || ""} onChange={handleStateChange}>
        <option value="">-- Select State --</option>
        {stlist.map((s) => (
          <option key={s.stid} value={s.stid}>
            {s.stname}
          </option>
        ))}
      </select>
      {errors.StId && <p style={{ color: "red" }}>{errors.StId}</p>}
      <br />

      <select
        name="CtId"
        value={formData.CtId || ""}
        onChange={(e) => setFormData({ ...formData, CtId: e.target.value })}
      >
        <option value="">-- Select City --</option>
        {ctlist.map((c) => (
          <option key={c.ctid} value={c.ctid}>
            {c.ctname}
          </option>
        ))}
      </select>
      {errors.CtId && <p style={{ color: "red" }}>{errors.CtId}</p>}
      <br />

      <input
        type="text"
        name="CAddress"
        value={formData.CAddress || ""}
        onChange={handleChange}
        placeholder="Address"
      />
      {errors.CAddress && <p style={{ color: "red" }}>{errors.CAddress}</p>}
      <br />

      <input
        type="text"
        name="CContact"
        value={formData.CContact || ""}
        onChange={handleChange}
        placeholder="Contact"
      />
      {errors.CContact && <p style={{ color: "red" }}>{errors.CContact}</p>}
      <br />

      <input
        type="email"
        name="CEmail"
        value={formData.CEmail || ""}
        onChange={handleChange}
        placeholder="Email"
      />
      {errors.CEmail && <p style={{ color: "red" }}>{errors.CEmail}</p>}
      <br />

      <p>Profile Image:</p>
      <img
        src={
          preview
            ? preview
            : `http://localhost:9191/customer/getimage/${formData.CPicName}`
        }
        height={80}
        width={80}
        style={{ borderRadius: "50%" }}
        alt="Customer"
      />
      <br />
      <input type="file" onChange={handleFileChange} />
      <br />

      <button onClick={handleSubmit} style={{ marginRight: 10 }}>
        Save
      </button>
      <button onClick={onClose}>Cancel</button>
    </div>
  );
}

export default EditCustomerProfile;
