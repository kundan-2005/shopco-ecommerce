import express from "express";
import Cart from '../Models/cart.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

// Get cart of currently authenticated user
router.get('/', verifyToken, async (req, res) => {
  try {
    let userCart = await Cart.findOne({ userId: req.user.id });
    // If no cart exists, create a default empty cart
    if (!userCart) {
      userCart = await Cart.create({
        userId: req.user.id,
        products: [],
        totalPrice: 0
      });
    }
    // Return array of carts to match legacy frontend `.find()` filter or return single cart wrapped in array
    res.json([userCart]);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// Add / Update item quantity in cart
router.put('/', verifyToken, async (req, res) => {
  try {
    const { productId } = req.body; // { id, quantity }
    const userId = req.user.id;

    if (!productId || !productId.id) {
      return res.status(400).json({ error: 'Product detail required' });
    }

    let userCart = await Cart.findOne({ userId });
    if (!userCart) {
      userCart = await Cart.create({
        userId,
        products: [productId],
        totalPrice: 0
      });
    } else {
      const existingProductIndex = userCart.products.findIndex(p => p.id === productId.id);
      if (existingProductIndex > -1) {
        userCart.products[existingProductIndex].quantity = productId.quantity;
      } else {
        userCart.products.push(productId);
      }
      userCart.markModified('products');
      await userCart.save();
    }

    res.status(200).json(userCart);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Something went wrong 💔' });
  }
});

// Update cart total price
router.put('/priceUpdate', verifyToken, async (req, res) => {
  try {
    const { totalPrice } = req.body;
    const userId = req.user.id;

    const updatedCart = await Cart.findOneAndUpdate(
      { userId },
      { totalPrice: Number(totalPrice) },
      { new: true }
    );
    res.status(200).json({ message: updatedCart });
  } catch (e) {
    res.status(500).json({ error: "something went wrong" });
  }
});

// Remove product from cart
router.put('/removeProduct', verifyToken, async (req, res) => {
  try {
    const { productId } = req.body;
    const userId = req.user.id;

    const updatedCart = await Cart.findOneAndUpdate(
      { userId },
      {
        $pull: {
          products: { id: productId }
        }
      },
      { new: true }
    );

    if (!updatedCart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    res.status(200).json(updatedCart);
  } catch (e) {
    res.status(500).json({ error: "something went wrong" });
  }
});

// Delete cart (e.g. after checkout)
router.delete('/:userId', verifyToken, async (req, res) => {
  try {
    // Delete by req.user.id to ensure token security
    const cartProducts = await Cart.findOneAndDelete({ userId: req.user.id });
    if (!cartProducts) {
      return res.status(404).json({ message: "Cart not found for this user." });
    }
    res.json("Deleted Successfully");
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

export default router;