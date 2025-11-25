const express=require("express");
const customerRoute=express.Router();
const bodyparser=require("body-parser");
const Customer=require("./customer.model");
var fs=require("fs");
const multer = require('multer'); 
const nodemailer = require("nodemailer");
const path = require('path');
const crypto = require("crypto");

function sendGMail(mailto)
{
    console.log("mail:-"+mailto);     
   
      res.status(200).json({ response: "Mail Sent" });
  
      const transporter = nodemailer.createTransport({
        service: "gmail",
        port: 465,
        secure: true,
        auth: {
          user: "bsmernwala@gmail.com",
           pass: "necc umnw wnpi bmzy",
         
        },
      });
 // console.log(req.body.email);
      const mailOptions = {
        from: "bsmernwala@gmail.com",
        to: mailto,
        subject: "Registration Success",
        text: "Dear Customer, Your Registeration is Successfully done but it is in Under Admin Review after Admin Confirmation You Can Login",
      };
  
      transporter.sendMail(mailOptions, (error, info) => {
        if (error) {
          console.error("Error sending email: ", error);
        } else {
          console.log("Email sent: ", info.response);
        }
      });
  
      

}
//Customer registration code
customerRoute.route("/register").post((req,res)=>{
    var customer=new Customer(req.body);
    customer.save().then(customer=>{      
        if(customer!=null)
        {
        //sendGMail(req.body.CEmail);           
        res.send("Registration Successfull");   
        res.end();
        }
        else{
            res.send("Registration Failed");
            res.end();
        }
    }).catch(err=>{
        res.send(err);
        res.end();
    });
});    
//login 
customerRoute.route("/login").post((req,res)=>{
    var id=req.body.CUserId;
    var pass=req.body.CUserPass;   
     Customer.findOne({$and:[{"CUserId":id},{"CUserPass":pass}]}).then(customer=>{
         res.send(customer);
         res.end();
     }).catch(err=>{
         res.send("something went wrong");
         res.end();
     })
 })
 //get image
 customerRoute.route
('/getimage/:cpicname').
get((req, res)=> {                
        //res.sendFile("/home/administrator/Desktop/REACT@1PM/Project/backend/server-app/customer/customerimages/"+req.params.cpicname); 
res.sendFile(__dirname+"/customerimages/"+req.params.cpicname);
});
//image save 
const st = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, __dirname+'/customerimages/') 
    },
    filename: (req, file, cb) => {
      cb(null, file.originalname)
    },
  })  
  const upload = multer({ storage: st });    
  customerRoute.post('/savecustomerimage', upload.single('file'), (req, res) =>{
    res.json({})
  })  
//get customer for count
customerRoute.route("/getcustomercount").get((req,res)=>{
   Customer.find().then(customer=>{
       res.send(customer);
       res.end();
   }).catch(err=>{
       res.send("something went wrong");
       res.end();
   })
});
//get customer details by id
customerRoute.route("/getcustomerdetails/:cid").get((req,res)=>{
    var id=req.params.cid;    
     Customer.findOne({"Cid":id}).then(customer=>{
        console.log(customer);
         res.send(customer);
         res.end();
     }).catch(err=>{
         res.send("something went wrong");
         res.end();
     })
 })
//get customer List
customerRoute.route("/getcustomerlist").get((req,res)=>{
    var id=req.params.cid;    
     Customer.find().then(customer=>{
        console.log(customer);
         res.send(customer);
         res.end();
     }).catch(err=>{
         res.send("something went wrong");
         res.end();
     })
 });

 //enable disable vender by admin
 customerRoute.route
 ('/customermanage/:cid/:status').put((req, res)=> {
        Customer.updateOne({"Cid":req.params.cid},{"Status":req.params.status}).then(vender => {
         res.send('CUstomer Status Updated successfully');
         res.end();        
       })
       .catch((err) => { 
         res.send(err);
         res.end();
       });      
     });




// Send OTP for Forgot Password
customerRoute.post("/forgotpassword/send-otp", async (req, res) => {
    const { CUserId } = req.body;
    try {
        const customer = await Customer.findOne({ CUserId });
        if (!customer) return res.status(404).json({ message: "Customer not found." });

        // Generate 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

        customer.otp = otp;
        customer.otpExpiry = otpExpiry;
        await customer.save();

        // Send OTP via email
        const transporter = nodemailer.createTransport({
            service: "gmail",
            auth: {
                user: "bsmernwala@gmail.com",
                pass: "necc umnw wnpi bmzy", // Use app password
            },
        });

        const mailOptions = {
            from: "bsmernwala@gmail.com",
            to: customer.CEmail,
            subject: "OTP for Password Reset",
            text: `Dear ${customer.CustomerName}, your OTP for password reset is ${otp}. It will expire in 10 minutes.`,
        };

        transporter.sendMail(mailOptions, (error, info) => {
            if (error) {
                console.error("Error sending email:", error);
                return res.status(500).json({ message: "Failed to send OTP email." });
            } else {
                console.log("Email sent:", info.response);
                return res.json({ message: "OTP sent to your email." });
            }
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error." });
    }
});
customerRoute.post("/forgotpassword/verify-otp", async (req, res) => {
    
    const { CUserId, OTP, NewPassword } = req.body;
console.log("Send By Customer "+CUserId+" "+OTP+" "+NewPassword);
    try {
        const customer = await Customer.findOne({ CUserId });
        if (!customer) return res.status(404).json({ message: "Customer not found." });

        // OTP check
        if (!customer.otp || !customer.otpExpiry) {
            return res.status(400).json({ message: "No OTP found. Please request again." });
        }
        if (customer.otp !== OTP) {
            return res.status(400).json({ message: "Invalid OTP." });
        }
        if (customer.otpExpiry < new Date()) {
            return res.status(400).json({ message: "OTP expired. Please request again." });
        }

        // Update password
        customer.CUserPass = NewPassword; // Plain-text (same as your login)
        customer.otp = undefined;
        customer.otpExpiry = undefined;

        await customer.save();  // Important!

        res.json({ message: "Password reset successfully!" });
        console.log("message=upadted") ;
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error." });
    }
});




// Update customer profile
customerRoute.put("/update/:cid", upload.single("CPicName"), async (req, res) => {
  try {
    const { cid } = req.params;

    // Get existing customer
    const customer = await Customer.findOne({ Cid: cid });
    if (!customer) return res.status(404).json({ message: "Customer not found" });

    // Update fields
    customer.CustomerName = req.body.CustomerName;
    customer.CAddress = req.body.CAddress;
    customer.CContact = req.body.CContact;
    customer.CEmail = req.body.CEmail;
    customer.StId = req.body.StId;
    customer.CtId = req.body.CtId;
    // Only update image if new file uploaded
    if (req.file) {
      customer.CPicName = req.file.filename;
    } // else keep old CPicName

    const updatedCustomer = await customer.save();

    res.json({
      message: "Profile updated successfully",
      customer: updatedCustomer,
    });
    console.log("updated data="+customer);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});
module.exports=customerRoute;
