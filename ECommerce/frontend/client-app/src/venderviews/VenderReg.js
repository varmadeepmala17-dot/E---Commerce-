import React,{useEffect, useState} from "react";
import axios from "axios";
import "./VenderReg.css";  

function VenderReg() {
  const [vuserid, setVUserId] = useState("");
  const [vuserpass, setVUserPass] = useState("");
  const [vendername, setVenderName] = useState("");
  const [vaddress, setVAddress] = useState("");
  const [vcontact, setVContact] = useState("");
  const [vemail, setVEmail] = useState("");
  const [vpicname, setVPicName] = useState("");
  const [vid, setVId] = useState("");
  const [image, setImage] = useState({ preview: "", data: "" });
  const [status, setStatus] = useState("");
  const [errors, setErrors] = useState({});

  useEffect(() => {
    axios
      .get("http://localhost:9191/vender/getvendercount/")
      .then((res) => setVId(res.data.length + 1))
      .catch((err) => alert(err));
  }, []);

  const validateForm = () => {
    let temp = {};
    let valid = true;

    if (!vuserid || vuserid.length < 4) {
      temp.vuserid = "User ID must be at least 4 characters";
      valid = false;
    }
    if (!vuserpass || vuserpass.length < 6) {
      temp.vuserpass = "Password must be at least 6 characters";
      valid = false;
    }
    if (!vendername.match(/^[A-Za-z ]+$/)) {
      temp.vendername = "Vendor name must contain only letters";
      valid = false;
    }
    if (!vaddress) {
      temp.vaddress = "Address is required";
      valid = false;
    }
    if (!/^\d{10}$/.test(vcontact)) {
      temp.vcontact = "Contact must be 10 digits";
      valid = false;
    }
    if (!/\S+@\S+\.\S+/.test(vemail)) {
      temp.vemail = "Enter a valid email address";
      valid = false;
    }
    if (!vpicname) {
      temp.vpicname = "Please upload a profile photo";
      valid = false;
    }

    setErrors(temp);
    return valid;
  };

  const handleRegisterButton = () => {
    if (!validateForm()) return;

    var obj = {
      VUserId: vuserid,
      VUserPass: vuserpass,
      VenderName: vendername,
      VAddress: vaddress,
      VContact: vcontact,
      VEmail: vemail,
      VPicName: vpicname,
      Vid: vid,
      Status: "Inactive",
    };

    axios
      .post("http://localhost:9191/vender/register/", obj)
      .then((res) => alert(res.data))
      .catch((err) => alert(err));
  };

  const handleSubmit = async (evt) => {
    evt.preventDefault();
    let formData = new FormData();
    formData.append("file", image.data);
    const response = await fetch(
      "http://localhost:9191/vender/savevenderimage",
      {
        method: "POST",
        body: formData,
      }
    );
    if (response.ok) {
      setStatus("File Uploaded Successfully");
    } else {
      setStatus("Failed to Upload File");
    }
  };

  const handleFileChange = (evt) => {
    const img = {
      preview: URL.createObjectURL(evt.target.files[0]),
      data: evt.target.files[0],
    };
    setImage(img);
    setVPicName(evt.target.files[0].name);
  };



  return (
    <div className="venderreg-container">
      <div className="venderreg-form">
        <h2>Vendor Registration</h2>
        <p className="status">{status}</p>

        <div className="form-group">
          <label>Vendor ID</label>
          <span className="readonly">{vid}</span>
        </div>

        <div className="form-group">
          <label>User Id</label>
          <input type="text" onChange={(e) => setVUserId(e.target.value)} />
          <span className="error">{errors.vuserid}</span>
        </div>

        <div className="form-group">
          <label>Password</label>
          <input type="password" onChange={(e) => setVUserPass(e.target.value)} />
          <span className="error">{errors.vuserpass}</span>
        </div>

        <div className="form-group">
          <label>Vendor Name</label>
          <input type="text" onChange={(e) => setVenderName(e.target.value)} />
          <span className="error">{errors.vendername}</span>
        </div>

        <div className="form-group">
          <label>Address</label>
          <input type="text" onChange={(e) => setVAddress(e.target.value)} />
          <span className="error">{errors.vaddress}</span>
        </div>

        <div className="form-group">
          <label>Contact</label>
          <input type="number" onChange={(e) => setVContact(e.target.value)} />
          <span className="error">{errors.vcontact}</span>
        </div>

        <div className="form-group">
          <label>Email</label>
          <input type="email" onChange={(e) => setVEmail(e.target.value)} />
          <span className="error">{errors.vemail}</span>
        </div>

        <div className="form-group">
          <label>Upload Photo</label>
          <input type="file" onChange={handleFileChange} />
          {image.preview && <img src={image.preview} alt="preview" className="preview" />}
          <span className="error">{errors.vpicname}</span>
          <button onClick={handleSubmit} className="btn btn-danger mt-2">Upload</button>
        </div>

        <div className="form-actions">
          <button onClick={handleRegisterButton} className="btn btn-primary">Register</button>
      
        </div>
      </div>
    </div>
  );
}
export default VenderReg;
