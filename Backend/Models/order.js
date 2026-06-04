import mongoose from "mongoose";

const OrderSchema = new mongoose.Schema({
  OrderNumber: { type: String, required: true, unique: true },
  Name: { type: String, required: true },
  PaymentMethod: { type: String, default: "Cash on Delivery" },
  Email: { type: String, required: true },
  Address: { type: String, required: true },
  TotalPrice: { type: Number, required: true },
  Products: { type: Array, required: true },
  userId: { type: String, required: true },
  Date: { type: Date, default: Date.now },
  RegisteredEmail: { type: String },
  status: {
    type: String,
    enum: ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'],
    default: 'Pending'
  }
}, { timestamps: true });

const Order = mongoose.model('dbOrder', OrderSchema);
export default Order;