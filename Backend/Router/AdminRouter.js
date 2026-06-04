import express from "express";
import product from '../Models/product.js';
import { verifyAdmin, verifyToken } from '../middleware/auth.js';

const router = express.Router();

// Get products (with optional filtering, sorting, search, and pagination)
router.get('/', async (req, res) => {
  try {
    const { search, type, minPrice, maxPrice, sort, page, limit } = req.query;

    // Backward compatibility: If no query params are provided, return all products as raw array
    if (!search && !type && !minPrice && !maxPrice && !sort && !page && !limit) {
      const products = await product.find();
      return res.json(products);
    }

    let query = {};

    // Search filter
    if (search) {
      query.$or = [
        { ProductName: { $regex: search, $options: 'i' } },
        { Brand: { $regex: search, $options: 'i' } },
        { Description: { $regex: search, $options: 'i' } },
        { Keywords: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    // Category filter
    if (type && type !== 'all') {
      query.type = type.toLowerCase();
    }

    // Price range filter
    if (minPrice || maxPrice) {
      query.Price = {};
      if (minPrice) query.Price.$gte = Number(minPrice);
      if (maxPrice) query.Price.$lte = Number(maxPrice);
    }

    // Sorting
    let sortOptions = {};
    if (sort === 'price-asc') {
      sortOptions.Price = 1;
    } else if (sort === 'price-desc') {
      sortOptions.Price = -1;
    } else if (sort === 'newest') {
      sortOptions.createdAt = -1;
    } else if (sort === 'popular') {
      sortOptions.Rating = -1;
    } else {
      sortOptions.createdAt = -1;
    }

    // Pagination
    const pageNum = Math.max(1, parseInt(page) || 1);
    const limitNum = Math.max(1, parseInt(limit) || 9);
    const skip = (pageNum - 1) * limitNum;

    const products = await product.find(query)
      .sort(sortOptions)
      .skip(skip)
      .limit(limitNum);

    const totalProducts = await product.countDocuments(query);

    res.json({
      products,
      page: pageNum,
      pages: Math.ceil(totalProducts / limitNum),
      total: totalProducts
    });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// Get single product details
router.get('/:id', async (req, res) => {
  try {
    const p = await product.findById(req.params.id);
    if (!p) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json(p);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Admin: Create product
router.post('/', verifyAdmin, async (req, res) => {
  try {
    const { productName, Price, Image, type, Description, Brand, Keywords, StockStatus, Specifications, Images } = req.body;
    
    // Parse keywords and specifications if they are strings/JSON
    const parsedKeywords = Array.isArray(Keywords) ? Keywords : (Keywords ? Keywords.split(',').map(k => k.trim()) : []);
    const parsedSpecs = typeof Specifications === 'string' ? JSON.parse(Specifications) : (Specifications || {});
    const parsedImages = Array.isArray(Images) ? Images : (Images ? Images.split(',').map(img => img.trim()) : []);

    const newProduct = await product.create({
      ProductName: productName,
      Price: Number(Price),
      Image: Image,
      Images: parsedImages,
      type: type,
      Description: Description || "",
      Brand: Brand || "",
      Keywords: parsedKeywords,
      StockStatus: Number(StockStatus) || 10,
      Specifications: parsedSpecs
    });

    res.status(201).json(newProduct);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// Admin: Edit product
router.put('/:id', verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { productName, Price, Image, type, Description, Brand, Keywords, StockStatus, Specifications, Images } = req.body;

    const parsedKeywords = Array.isArray(Keywords) ? Keywords : (Keywords ? Keywords.split(',').map(k => k.trim()) : undefined);
    const parsedSpecs = typeof Specifications === 'string' ? JSON.parse(Specifications) : Specifications;
    const parsedImages = Array.isArray(Images) ? Images : (Images ? Images.split(',').map(img => img.trim()) : undefined);

    const updateData = {};
    if (productName) updateData.ProductName = productName;
    if (Price !== undefined) updateData.Price = Number(Price);
    if (Image) updateData.Image = Image;
    if (Images !== undefined) updateData.Images = parsedImages;
    if (type) updateData.type = type;
    if (Description !== undefined) updateData.Description = Description;
    if (Brand !== undefined) updateData.Brand = Brand;
    if (Keywords !== undefined) updateData.Keywords = parsedKeywords;
    if (StockStatus !== undefined) updateData.StockStatus = Number(StockStatus);
    if (Specifications !== undefined) updateData.Specifications = parsedSpecs;

    const updatedProduct = await product.findByIdAndUpdate(id, updateData, { new: true });
    if (!updatedProduct) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json(updatedProduct);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// Admin: Delete product
router.delete('/:id', verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const deletedProduct = await product.findByIdAndDelete(id);
    if (!deletedProduct) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Write Product Review
router.post('/:id/reviews', verifyToken, async (req, res) => {
  try {
    const { rating, comment, user } = req.body;
    if (!rating || !comment) {
      return res.status(400).json({ message: 'Rating and comment are required' });
    }

    const p = await product.findById(req.params.id);
    if (!p) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const newReview = {
      user: user || req.user.email,
      rating: Number(rating),
      comment
    };

    p.Reviews.push(newReview);
    p.NumReviews = p.Reviews.length;
    p.Rating = p.Reviews.reduce((acc, item) => item.rating + acc, 0) / p.Reviews.length;

    await p.save();
    res.status(201).json({ message: 'Review added successfully', product: p });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;