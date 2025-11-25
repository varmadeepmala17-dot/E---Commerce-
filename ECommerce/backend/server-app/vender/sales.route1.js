// routes/saleRoutes.js
const express = require("express");
const Sale = require("./sales.model.js");
const router = express.Router();
const Product = require('../product/product.model.js');

// Add Sale
router.post("/add", async (req, res) => {
  console.log("sales fun called")
  try {
    const { venderId, productId, quantity, totalPrice,billid,date } = req.body;
    const sale = new Sale({ venderId, productId, quantity, totalPrice,billid,date });
    /*
    billid:nextBillId,
        date:currentDate,
    */
    await sale.save();
    res.json(sale);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get Sales per Vendor
// router.get("/vender/:venderId", async (req, res) => {
//   console.log("Sales Vender Id"+req.params.venderId )
//   try {
//     const sales = await Sale.find({ venderId: req.params.venderId })
//       .populate("productId", "pname pprice oprice")
//       .sort({ date: -1 });
//       console.log("Sales for "+req.params.venderId+" "+sales)
//     res.json(sales);
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// });

router.get("/vender/:venderId", async (req, res) => {
  console.log("Sales Vender Id"+req.params.venderId )
  try {
    const sales = await Sale.find({ venderId: req.params.venderId }).sort({ date: -1 });
//console.log("Sales Vender "+sales);
    const productIds = sales.map(s => s.productId);
    const products = await Product.find({ pid: { $in: productIds } });
   //console.log("Products="+products)
    const salesWithProducts = sales.map(sale => {
      const product = products.find(p => p.pid === sale.productId);
      return {
        ...sale._doc,
        product: product ? { pname: product.pname, oprice: product.oprice, pprice: product.pprice } : null
      };
    });
    //console.log("product with vender="+salesWithProducts)
    res.json(salesWithProducts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


module.exports = router;

// const express = require("express");
// const router = express.Router();
// const Sale = require("./sales.model.js");

// // ✅ Add a new sale
// router.post("/add", async (req, res) => {
//   try {
//     //const sale = new Sales(req.body);
//     //await sale.save();
//     const { venderId, productId, quantity, totalPrice } = req.body;
//      const sale = new Sale({ venderId, productId, quantity, totalPrice });
//     await sale.save();
//     res.json(sale);
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// });

// // ✅ Get sales for a vendor (with product populated)
// router.get("/vender/:venderId", async (req, res) => {
//   try {
//     const sales = await Sales.find({ venderId: req.params.venderId })
//       .populate("productId", "ProductName price") // only bring name & price
//       .sort({ date: -1 });
//     res.json(sales);
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// });

// // ✅ Get all sales (admin usage)
// router.get("/all", async (req, res) => {
//   try {
//     const sales = await Sales.find()
//       .populate("venderId", "VenderName VEmail")
//       .populate("productId", "ProductName price")
//       .sort({ date: -1 });
//     res.json(sales);
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// });

// module.exports = router;
