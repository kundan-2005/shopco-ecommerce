import express from "express";
import Order from '../Models/order.js';
import { verifyToken, verifyAdmin } from '../middleware/auth.js';

const router = express.Router();

// Get order history of currently authenticated user
router.get('/', verifyToken, async (req, res) => {
  try {
    const orderList = await Order.find({ userId: req.user.id }).sort({ createdAt: -1 }); 
    res.json(orderList); 
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// Place a new order
router.post('/', verifyToken, async (req, res) => {
  try {
    const { userName, email, address, totalPrice, products } = req.body;

    if (!userName || !email || !address || !totalPrice || !products) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const orderDetail = await Order.create({
      OrderNumber: `ShopCo-${Date.now()}-${Math.floor(Math.random() * 10000)}`,     
      Name: userName,      
      PaymentMethod: "Cash on Delivery",      
      Email: email,      
      Address: address,  
      TotalPrice: Number(totalPrice),
      Products: products,
      userId: req.user.id,
      RegisteredEmail: req.user.email,
      status: 'Pending'
    });

    res.status(201).json(orderDetail);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// Admin: Get all orders in the system
router.get('/admin/orders', verifyAdmin, async (req, res) => {
  try {
    const allOrders = await Order.find().sort({ createdAt: -1 });
    res.json(allOrders);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// Admin: Update order status
router.put('/admin/orders/:id/status', verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid status value" });
    }

    const updatedOrder = await Order.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );

    if (!updatedOrder) {
      return res.status(404).json({ message: "Order not found" });
    }

    res.json(updatedOrder);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

export default router;