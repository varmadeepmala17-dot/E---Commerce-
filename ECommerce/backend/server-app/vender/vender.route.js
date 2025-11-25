const express=require("express");
const venderRoute=express.Router();
const bodyparser=require("body-parser");
const Vender=require("./vender.model");
var fs=require("fs");
const multer = require('multer'); 
const path=require('path');
const nodemailer = require("nodemailer");

// =========================
// Forgot Password (OTP)
// =========================
let otpStore = {}; // temporary storage

// Send OTP
venderRoute.post("/send-otp", async (req, res) => {
  try {
    const { VUserId } = req.body;
    const vendor = await Vender.findOne({ VUserId });

    if (!vendor) {
      return res.status(404).json({ success: false, message: "Vendor not found" });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    otpStore[VUserId] = otp;

    // configure mail
    let transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
       user: "bsmernwala@gmail.com",
                pass: "necc umnw wnpi bmzy", // Use app password
      }
    });

    await transporter.sendMail({
     from: "bsmernwala@gmail.com",
      to: vendor.VEmail,
      subject: "Vendor Password Reset OTP",
      text: `Your OTP is ${otp}`
    });

    res.json({ success: true, message: "OTP sent to registered email" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Error sending OTP" });
  }
});

// Reset Password
venderRoute.post("/reset-password", async (req, res) => {
  try {
    const { VUserId, otp, newPassword } = req.body;

    if (!otpStore[VUserId] || otpStore[VUserId] !== otp) {
      return res.status(400).json({ success: false, message: "Invalid OTP" });
    }

    await Vender.updateOne({ VUserId }, { $set: { VUserPass: newPassword } });
    delete otpStore[VUserId];

    res.json({ success: true, message: "Password reset successful" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Error resetting password" });
  }
});

// =========================
// Vendor Edit Profile (with optional image)
// =========================

// Multer storage for profile images
const st1 = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, __dirname + "/venderimages/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname)); // unique filename
  }
});
const upload1 = multer({ storage: st1 });

// Update Vendor Profile
venderRoute.put("/update/:VUserId", upload1.single("file"), async (req, res) => {
  try {
    const VUserId = req.params.VUserId;
    const vendor = await Vender.findOne({ VUserId });

    if (!vendor) {
      return res.status(404).json({ success: false, message: "Vendor not found" });
    }

    // If no new image, keep old one
    const updatedData = {
      VenderName: req.body.VenderName || vendor.VenderName,
      VAddress: req.body.VAddress || vendor.VAddress,
      VContact: req.body.VContact || vendor.VContact,
      VEmail: req.body.VEmail || vendor.VEmail,
      VPicName: req.file ? req.file.filename : vendor.VPicName,
    };

    await Vender.updateOne({ VUserId }, { $set: updatedData });

    res.json({ success: true, message: "Profile updated successfully", updatedData });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Error updating profile" });
  }
});


//vender registration code
venderRoute.route("/register").post((req,res)=>{
    var vender=new Vender(req.body);
    vender.save().then(vender=>{      
        if(vender!=null)
        {
         res.send("Registration Successfull");
        }
        else{
            res.send("Registration Failed");
        }
    }).catch(err=>{
        res.status(400).send("Registration Failed");
    });
})
    
//login 
 venderRoute.route("/login").post((req,res)=>{
    var id=req.body.vuid;
    var pass=req.body.vupass;
    console.log("userid="+id+"password="+pass);
     Vender.findOne({$and:[{"VUserId":id},{"VUserPass":pass}]}).then(vender=>{
         res.send(vender);
         res.end();
     }).catch(err=>{
         res.send("something went wrong");
         res.end();
     })
 })
 //get image
 venderRoute.route
('/getimage/:vpicname').
get((req, res)=> {                
        res.sendFile(__dirname+"/venderimages/"+req.params.vpicname);       
});

//image save 
const st = multer.diskStorage({
    destination: (req, file, cb) => {
      //cb(null, '/home/administrator/Desktop/REACT@1PM/Project/backend/server-app/vender/venderimages/') 
    cb(null, __dirname+'/venderimages/') 
    
      
    },
    filename: (req, file, cb) => {
      cb(null, file.originalname)
    },
  })  
  const upload = multer({ storage: st });  
  
  venderRoute.post('/savevenderimage', upload.single('file'), (req, res) =>{
    res.json({})
  })  

//get vender for count
venderRoute.route("/getvendercount").get((req,res)=>{
   Vender.find().then(vender=>{
       res.send(vender);
       res.end();
   }).catch(err=>{
       res.send("something went wrong");
       res.end();
   })
})
//enable disable vender by admin
venderRoute.route
('/vendermanage/:vid/:status').put((req, res)=> {
       Vender.updateOne({"Vid":req.params.vid},{"Status":req.params.status}).then(vender => {
        res.send('Vender Status Updated successfully');
        res.end();        
      })
      .catch((err) => { 
        res.send(err);
        res.end();
      });      
    });
module.exports=venderRoute;
