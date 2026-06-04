import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema({
  user: { type: String, required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

const ecommerceSchema = new mongoose.Schema({
  ProductName: { type: String, required: true },
  Price: { type: Number, required: true },
  Image: { type: String, required: true },
  Images: { type: [String], default: [] },
  type: { type: String, required: true },
  Description: { type: String, default: "" },
  Brand: { type: String, default: "" },
  Keywords: { type: [String], default: [] },
  StockStatus: { type: Number, default: 10 },
  Rating: { type: Number, default: 0 },
  NumReviews: { type: Number, default: 0 },
  Reviews: [reviewSchema],
  Specifications: { type: Map, of: String, default: {} }
}, { timestamps: true });

const Ecommerce = mongoose.model('Ecommerce', ecommerceSchema);
export default Ecommerce;