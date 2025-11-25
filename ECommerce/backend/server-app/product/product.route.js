const express = require('express');
const productRoute = express.Router();
const mongoose = require('mongoose');
const Product = require('./product.model');
const multer = require('multer');
const path = require('path');

// --- SAVE PRODUCT ---
productRoute.route('/saveproduct').post((req, res) => {
  const product = new Product(req.body);
  product.save()
    .then(() => res.send('Product added successfully'))
    .catch(err => res.status(400).send(err));
});
//show product by category
//get product by category
productRoute.route
('/showproductbycatgid/:pcatgid').get(function (req, res) {
     Product.find({"pcatgid":req.params.pcatgid})
    .then(product => {
      console.log(product);
      res.send(product);
      res.end();
    })
    .catch(err => {
    res.send(err);
    });
});


// --- GET ALL PRODUCTS ---
productRoute.route('/showproduct').get((req, res) => {
  Product.find()
    .then(products => res.send(products))
    .catch(err => res.status(400).send("Data not found"));
});

// --- GET PRODUCT BY VENDOR ---
productRoute.route('/showproductbyvender/:vid').get((req, res) => {
  Product.find({ vid: req.params.vid })
    .then(products => res.send(products))
    .catch(err => res.status(400).send("Data not found"));
});

// --- GET PRODUCT COUNT / MAX PID ---
productRoute.route('/getmaxpid').get((req, res) => {
  Product.find()
    .then(products => res.send(products))
    .catch(err => res.status(400).send("Something went wrong"));
});

// --- SAVE PRODUCT IMAGE ---
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, __dirname + "/productimages/"),
  filename: (req, file, cb) => cb(null, file.originalname),
});
const upload = multer({ storage });
productRoute.post('/saveproductimage', upload.single('file'), (req, res) => {
  res.send("Upload Success");
});

// --- GET PRODUCT IMAGE ---
productRoute.route('/getproductimage/:picname').get((req, res) => {
  res.sendFile(__dirname + "/productimages/" + req.params.picname);
});

// --- SOFT DELETE / UPDATE STATUS ---
productRoute.route('/updateproductstatus/:pid/:status').put((req, res) => {
  Product.updateOne({ pid: req.params.pid }, { status: req.params.status })
    .then(() => res.send('Product status updated successfully'))
    .catch(err => res.status(400).send(err));
});

// --- UPDATE PRODUCT DETAILS ---
productRoute.route('/updateproduct/:pid').put((req, res) => {
  Product.updateOne({ pid: req.params.pid }, { $set: req.body })
    .then(() => res.send('Product updated successfully'))
    .catch(err => res.status(400).send(err));
});

//get product all
productRoute.route
('/showproductstatus/:pid').get(function (req, res) {
     Product.findOne({"pid":req.params.pid})
    .then(product => {
      console.log(product);
      res.send(product);
      res.end();
    })
    .catch(err => {
    res.status(400).send
    ("Data not found something went wrong");
    });
}); 
module.exports = productRoute;

