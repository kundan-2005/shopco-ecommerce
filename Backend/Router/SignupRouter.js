import express from "express";
import Users from '../Models/signup.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { verifyToken, verifyAdmin } from '../middleware/auth.js';

const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || "myUniqueKey@123";

// Admin: Get all users
router.get('/', verifyAdmin, async (req, res) => {
  try {
    const users = await Users.find({}, '-Password'); 
    res.json(users); 
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// Signup Route (Register)
router.post('/', async (req, res) => {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // Check if user already exists
    const existingUser = await Users.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists with this email" });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Bootstrap first user as ADMIN
    const userCount = await Users.countDocuments();
    const role = userCount === 0 ? "ADMIN" : "USER";

    const newUser = await Users.create({
      Username: username,
      email: email.toLowerCase(),
      Password: hashedPassword,
      role: role
    });

    const token = jwt.sign(
      { id: newUser._id, email: newUser.email, role: newUser.role },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(201).json({
      user: {
        _id: newUser._id,
        Username: newUser.Username,
        email: newUser.email,
        role: newUser.role
      },
      token
    });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// Login Route
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await Users.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, user.Password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      user: {
        _id: user._id,
        Username: user.Username,
        email: user.email,
        role: user.role
      },
      token
    });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// Get Current User Profile
router.get('/me', verifyToken, async (req, res) => {
  try {
    const user = await Users.findById(req.user.id, '-Password');
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json(user);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// Update Profile
router.put('/me', verifyToken, async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await Users.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (username) user.Username = username;
    if (password) {
      const salt = await bcrypt.genSalt(10);
      user.Password = await bcrypt.hash(password, salt);
    }

    await user.save();
    res.json({
      _id: user._id,
      Username: user.Username,
      email: user.email,
      role: user.role
    });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// Get Wishlist
router.get('/wishlist', verifyToken, async (req, res) => {
  try {
    const user = await Users.findById(req.user.id).populate('wishlist');
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json(user.wishlist);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// Add to Wishlist
router.post('/wishlist/:productId', verifyToken, async (req, res) => {
  try {
    const { productId } = req.params;
    const user = await Users.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (!user.wishlist.includes(productId)) {
      user.wishlist.push(productId);
      await user.save();
    }
    res.json({ message: "Product added to wishlist successfully", wishlist: user.wishlist });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// Remove from Wishlist
router.delete('/wishlist/:productId', verifyToken, async (req, res) => {
  try {
    const { productId } = req.params;
    const user = await Users.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.wishlist = user.wishlist.filter(id => id.toString() !== productId);
    await user.save();
    res.json({ message: "Product removed from wishlist successfully", wishlist: user.wishlist });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// Admin: Delete user
router.delete('/:id', verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const deletedUser = await Users.findByIdAndDelete(id);
    if (!deletedUser) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;