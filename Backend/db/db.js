import 'dotenv/config';
import mongoose from 'mongoose';
import chalk from "chalk";
import Ecommerce from '../Models/product.js';

const url = process.env.MONGODB_URL || "mongodb://localhost:27017/shopco-ecommerceweb";

const seedProducts = [
  {
    ProductName: "Classic Fit Denim Shirt",
    Price: 45.99,
    Image: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=600&q=80",
    Images: [
      "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1626497764746-6dc36546b388?auto=format&fit=crop&w=600&q=80"
    ],
    type: "shirts",
    Description: "A durable denim shirt featuring a classic collar, front button closure, and single chest pocket. Perfect for casual layering or wearing on its own.",
    Brand: "Levis",
    Keywords: ["denim", "blue", "jeans", "rugged", "cotton"],
    StockStatus: 15,
    Rating: 4.5,
    NumReviews: 2,
    Reviews: [
      { user: "john.doe@example.com", rating: 5, comment: "Excellent fit and heavy-duty fabric. Highly recommend!" },
      { user: "sam.smith@example.com", rating: 4, comment: "Nice quality, but runs slightly large in the shoulders." }
    ],
    Specifications: {
      Material: "100% Cotton Denim",
      Color: "Indigo Blue",
      Fit: "Classic Regular Fit",
      Sleeve: "Long Sleeve"
    }
  },
  {
    ProductName: "Casual White Linen Shirt",
    Price: 39.99,
    Image: "https://images.unsplash.com/photo-1626497764746-6dc36546b388?auto=format&fit=crop&w=600&q=80",
    Images: [
      "https://images.unsplash.com/photo-1626497764746-6dc36546b388?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=600&q=80"
    ],
    type: "shirts",
    Description: "Stay cool and comfortable with this breathable white linen shirt. Ideal for beach getaways, summer evenings, and hot afternoons.",
    Brand: "Zara",
    Keywords: ["linen", "white", "lightweight", "breathable", "summer"],
    StockStatus: 12,
    Rating: 4.8,
    NumReviews: 3,
    Reviews: [
      { user: "robert.j@example.com", rating: 5, comment: "Super soft linen, perfect for summer." },
      { user: "alice.k@example.com", rating: 5, comment: "Great color and fit. Doesn't shrink in the wash." },
      { user: "mike.t@example.com", rating: 4, comment: "Wrinkles easily but that's expected for real linen." }
    ],
    Specifications: {
      Material: "100% Belgian Linen",
      Color: "Off-White",
      Fit: "Relaxed Fit",
      Sleeve: "Long Sleeve"
    }
  },
  {
    ProductName: "Slim Fit Black Jeans",
    Price: 59.99,
    Image: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=600&q=80",
    Images: [
      "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=600&q=80"
    ],
    type: "jeans",
    Description: "Modern slim-fit jeans with a hint of stretch for active comfort. Features classic 5-pocket styling and a clean black wash.",
    Brand: "Wrangler",
    Keywords: ["black", "denim", "stretch", "jeans", "slim"],
    StockStatus: 20,
    Rating: 4.3,
    NumReviews: 1,
    Reviews: [
      { user: "dylan.w@example.com", rating: 4, comment: "Great stretch. Fits tightly but comfortably." }
    ],
    Specifications: {
      Material: "98% Cotton, 2% Elastane",
      Color: "Midnight Black",
      Fit: "Slim Tapered Fit",
      Closure: "Button Fly"
    }
  },
  {
    ProductName: "Relaxed Cargo Shorts",
    Price: 34.99,
    Image: "https://images.unsplash.com/photo-1591195853828-11db59a44f6b?auto=format&fit=crop&w=600&q=80",
    Images: [
      "https://images.unsplash.com/photo-1591195853828-11db59a44f6b?auto=format&fit=crop&w=600&q=80"
    ],
    type: "shorts",
    Description: "Heavy-duty twill cargo shorts featuring multi-pocket utility. Built for hiking, outdoor work, or casual active weekends.",
    Brand: "Columbia",
    Keywords: ["cargo", "shorts", "khaki", "utility", "hiking"],
    StockStatus: 25,
    Rating: 4.4,
    NumReviews: 2,
    Reviews: [
      { user: "jake.a@example.com", rating: 5, comment: "Extremely durable. Pockets are spacious." },
      { user: "tom.r@example.com", rating: 4, comment: "A bit heavy, but quality is outstanding." }
    ],
    Specifications: {
      Material: "100% Cotton Twill",
      Color: "Desert Khaki",
      Fit: "Relaxed Fit",
      Inseam: "10 inches"
    }
  },
  {
    ProductName: "Graphic Summer T-Shirt",
    Price: 24.99,
    Image: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=600&q=80",
    Images: [
      "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=600&q=80"
    ],
    type: "t-shirts",
    Description: "Add a pop of color to your casual wear with this graphic print t-shirt, constructed from soft, moisture-wicking fabric.",
    Brand: "Nike",
    Keywords: ["graphic", "tshirt", "nike", "sporty", "print"],
    StockStatus: 30,
    Rating: 4.6,
    NumReviews: 1,
    Reviews: [
      { user: "run.fast@example.com", rating: 5, comment: "Soft print, looks very stylish." }
    ],
    Specifications: {
      Material: "60% Cotton, 40% Polyester",
      Color: "Heather Grey",
      Fit: "Athletic Cut",
      Print: "Screenprinted Graphic"
    }
  },
  {
    ProductName: "Premium Crewneck Tee",
    Price: 19.99,
    Image: "https://images.unsplash.com/photo-1581655353564-df123a1eb820?auto=format&fit=crop&w=600&q=80",
    Images: [
      "https://images.unsplash.com/photo-1581655353564-df123a1eb820?auto=format&fit=crop&w=600&q=80"
    ],
    type: "t-shirts",
    Description: "The ultimate basic crewneck t-shirt. Double-stitched seams and a lay-flat collar make this your go-to layering essential.",
    Brand: "Adidas",
    Keywords: ["crewneck", "tshirt", "navy", "minimal", "basic"],
    StockStatus: 40,
    Rating: 4.3,
    NumReviews: 2,
    Reviews: [
      { user: "dan.m@example.com", rating: 4, comment: "Solid basic tee. Holds up well in the wash." },
      { user: "lucy.v@example.com", rating: 5, comment: "Amazing fabric! Will buy in other colors." }
    ],
    Specifications: {
      Material: "100% Combed Ringspun Cotton",
      Color: "Navy Blue",
      Fit: "Standard Fit",
      Weight: "Medium-Weight"
    }
  },
  {
    ProductName: "Plaid Flannel Shirt",
    Price: 29.99,
    Image: "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=600&q=80",
    Images: [
      "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=600&q=80"
    ],
    type: "shirts",
    Description: "Comfortable and warm flannel cotton check shirt. Great for cool autumn days, with button cuffs and double flap chest pockets.",
    Brand: "H&M",
    Keywords: ["plaid", "flannel", "red", "winter", "checks"],
    StockStatus: 18,
    Rating: 4.7,
    NumReviews: 1,
    Reviews: [
      { user: "clint.e@example.com", rating: 5, comment: "Classic lumberjack shirt. Warm and soft." }
    ],
    Specifications: {
      Material: "100% Soft-Brushed Cotton",
      Color: "Red and Black Check",
      Fit: "Regular Fit",
      Pockets: "Two Button Flap Chest Pockets"
    }
  },
  {
    ProductName: "Distressed Blue Jeans",
    Price: 89.99,
    Image: "https://images.unsplash.com/photo-1582552938357-32b906df43c3?auto=format&fit=crop&w=600&q=80",
    Images: [
      "https://images.unsplash.com/photo-1582552938357-32b906df43c3?auto=format&fit=crop&w=600&q=80"
    ],
    type: "jeans",
    Description: "Premium Italian denim featuring artisan rip and repair distressing. A statement casual piece with heavy character.",
    Brand: "Diesel",
    Keywords: ["distressed", "ripped", "jeans", "diesel", "blue"],
    StockStatus: 8,
    Rating: 4.1,
    NumReviews: 1,
    Reviews: [
      { user: "marco.p@example.com", rating: 4, comment: "High quality distress work. Expensive but worth it." }
    ],
    Specifications: {
      Material: "100% Rigid Denim",
      Color: "Light Indigo Stone Wash",
      Fit: "Tapered Leg",
      Distressing: "Laser rip and repair details"
    }
  },
  {
    ProductName: "Chino Cotton Shorts",
    Price: 49.99,
    Image: "https://images.unsplash.com/photo-1565084888279-aca607ecce0c?auto=format&fit=crop&w=600&q=80",
    Images: [
      "https://images.unsplash.com/photo-1565084888279-aca607ecce0c?auto=format&fit=crop&w=600&q=80"
    ],
    type: "shorts",
    Description: "Smart-casual chino shorts crafted from premium gabardine cotton. Features clean lines, slanted side pockets, and rear welt pockets.",
    Brand: "Tommy Hilfiger",
    Keywords: ["chino", "shorts", "prep", "smart", "beige"],
    StockStatus: 14,
    Rating: 4.5,
    NumReviews: 2,
    Reviews: [
      { user: "george.c@example.com", rating: 5, comment: "Very comfortable and fits perfectly." },
      { user: "josh.b@example.com", rating: 4, comment: "Great style, slightly short inseam." }
    ],
    Specifications: {
      Material: "97% Cotton, 3% Spandex",
      Color: "Sand Beige",
      Fit: "Chino Slim Fit",
      Inseam: "8 inches"
    }
  },
  {
    ProductName: "Vintage Wash Band Tee",
    Price: 29.99,
    Image: "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=600&q=80",
    Images: [
      "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=600&q=80"
    ],
    type: "t-shirts",
    Description: "Retro acid-wash t-shirt with a vintage band graphic. Pigment-dyed fabric creates a unique, lived-in feel from day one.",
    Brand: "Urban Outfitters",
    Keywords: ["vintage", "band", "rock", "acidwash", "black"],
    StockStatus: 10,
    Rating: 4.9,
    NumReviews: 3,
    Reviews: [
      { user: "rocker@example.com", rating: 5, comment: "Awesome graphic and the wash is perfect." },
      { user: "music.lover@example.com", rating: 5, comment: "Very soft and nicely oversized." },
      { user: "sarah.l@example.com", rating: 4.8, comment: "Exactly what I wanted. Looks true vintage." }
    ],
    Specifications: {
      Material: "100% Open-End Cotton",
      Color: "Charcoal Acid Wash",
      Fit: "Relaxed Boxy Fit",
      Print: "Soft-hand waterbased ink"
    }
  }
];

const connectToDb = async () => {
  try {
    await mongoose.connect(url, { dbName: "shopco-ecommerceweb" });
    console.log(chalk.bgGreen.white('Connected to MongoDB'));

    // Automatically seed products if database is empty or contains legacy products
    const legacyProduct = await Ecommerce.findOne({ 
      $or: [
        { type: { $exists: false } }, 
        { type: null }, 
        { type: "undefined" },
        { Specifications: { $exists: false } }
      ] 
    });
    
    if (legacyProduct) {
      console.log(chalk.yellow("Legacy products detected. Re-seeding database for production readiness..."));
      await Ecommerce.deleteMany({});
    }

    const productCount = await Ecommerce.countDocuments();
    if (productCount === 0) {
      console.log(chalk.yellow("Products collection is empty. Seeding mock products..."));
      await Ecommerce.insertMany(seedProducts);
      console.log(chalk.green("Seeding complete! 10 premium products added."));
    }
  } catch (error) {
    console.error("Error in connecting to db", error);
  }
};

export default connectToDb;