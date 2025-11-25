//sales.model.js
const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const SalesSchema = new Schema({
  venderId: { type: Number, required: true },  // vid from Product
  productId: { type: Number, required: true }, // pid from Product
  quantity: { type: Number, required: true },
  totalPrice: { type: Number, required: true },
  billid:{ type: Number, required: true },
  date: { type: Date, default: Date.now }
},
{
  collection: "Sales"
});

module.exports = mongoose.model("Sales", SalesSchema);

