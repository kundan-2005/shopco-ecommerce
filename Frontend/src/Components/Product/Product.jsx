import Navbar from "../DashboardComp.jsx/Header/Navbar";
import { useContext, useEffect, useState } from "react";
import { MyContext } from "../../Context/MyContext.jsx";
import { useNavigate, useParams, Link } from "react-router-dom";
import { ToastContainer, toast, Bounce } from "react-toastify";
import { FaHeart, FaRegHeart, FaStar } from "react-icons/fa";
import "react-toastify/dist/ReactToastify.css";
import apiClient from "../../lib/apiClient";
import Swal from "sweetalert2";

const Product = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { CartFunction } = useContext(MyContext);

  const [productDetails, setProductDetails] = useState(null);
  const [activeImage, setActiveImage] = useState("");
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Review Form States
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  const fetchProductDetails = async () => {
    setIsLoading(true);
    try {
      // Fetch current product
      const response = await apiClient.get(`/products/${id}`);
      setProductDetails(response.data);
      setActiveImage(response.data.Image);

      // Fetch related products (same category)
      const allProductsRes = await apiClient.get('/products');
      const allProd = allProductsRes.data;
      const related = allProd
        .filter(p => p.type === response.data.type && p._id !== id)
        .slice(0, 4);
      setRelatedProducts(related);

      // Check if product is in user wishlist
      if (localStorage.getItem("token")) {
        const wishlistRes = await apiClient.get('/auth/wishlist');
        const inWishlist = wishlistRes.data.some(p => p._id === id);
        setIsWishlisted(inWishlist);
      }
    } catch (e) {
      console.error(e);
      toast.error("Error loading product details");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProductDetails();
  }, [id]);

  const toggleWishlist = async () => {
    if (!localStorage.getItem("token")) {
      Swal.fire({
        text: "Please login to add products to your wishlist",
        icon: "warning"
      });
      navigate("/login");
      return;
    }

    try {
      if (isWishlisted) {
        await apiClient.delete(`/auth/wishlist/${id}`);
        setIsWishlisted(false);
        toast.info("Removed from wishlist");
      } else {
        await apiClient.post(`/auth/wishlist/${id}`);
        setIsWishlisted(true);
        toast.success("Added to wishlist! 💖");
      }
    } catch (e) {
      toast.error("Failed to update wishlist");
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!localStorage.getItem("token")) {
      Swal.fire({
        text: "Please login to write a review",
        icon: "warning"
      });
      navigate("/login");
      return;
    }

    if (!reviewComment.trim()) {
      toast.warning("Please enter a review comment");
      return;
    }

    setIsSubmittingReview(true);
    try {
      const username = localStorage.getItem("username") || localStorage.getItem("userEmail");
      const res = await apiClient.post(`/products/${id}/reviews`, {
        rating: reviewRating,
        comment: reviewComment,
        user: username
      });
      setProductDetails(res.data.product);
      setReviewComment("");
      toast.success("Review posted successfully! ⭐");
    } catch (error) {
      toast.error("Failed to post review");
    } finally {
      setIsSubmittingReview(false);
    }
  };

  return (
    <div className="bg-white min-h-screen pb-16">
      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick={false}
        theme="colored"
        transition={Bounce}
      />
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {isLoading ? (
          <div className="flex justify-center items-center h-96">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-black"></div>
          </div>
        ) : productDetails ? (
          <div className="space-y-12">
            {/* Top Section: Images + Purchase details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Product Gallery */}
              <div className="flex flex-col gap-4">
                <div className="border border-gray-100 rounded-2xl overflow-hidden bg-gray-50 flex justify-center items-center p-6 aspect-[4/3] md:aspect-square">
                  <img
                    src={activeImage || productDetails.Image}
                    alt={productDetails.ProductName}
                    onError={(e) => {
                      e.target.src = "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=600&q=80";
                    }}
                    className="max-h-full object-contain mix-blend-multiply"
                  />
                </div>

                {/* Additional Images Thumbnails */}
                {productDetails.Images && productDetails.Images.length > 0 && (
                  <div className="flex gap-2 overflow-x-auto pb-2">
                    <button
                      onClick={() => setActiveImage(productDetails.Image)}
                      className={`w-20 h-20 border-2 rounded-xl p-1 bg-gray-50 flex justify-center items-center overflow-hidden transition ${
                        activeImage === productDetails.Image ? "border-black" : "border-gray-200"
                      }`}
                    >
                      <img src={productDetails.Image} className="max-h-full object-contain" />
                    </button>
                    {productDetails.Images.map((img, index) => (
                      <button
                        key={index}
                        onClick={() => setActiveImage(img)}
                        className={`w-20 h-20 border-2 rounded-xl p-1 bg-gray-50 flex justify-center items-center overflow-hidden transition ${
                          activeImage === img ? "border-black" : "border-gray-200"
                        }`}
                      >
                        <img src={img} className="max-h-full object-contain" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Details & Actions */}
              <div className="flex flex-col justify-between">
                <div>
                  <h1 className="text-3xl font-black text-black leading-tight mb-2">
                    {productDetails.ProductName}
                  </h1>
                  <p className="text-gray-500 font-semibold mb-4 capitalize">{productDetails.Brand} • {productDetails.type}</p>

                  {/* Pricing and Ratings */}
                  <div className="flex items-center gap-4 mb-6">
                    <span className="text-3xl font-bold text-black">${productDetails.Price.toFixed(2)}</span>
                    <div className="flex items-center gap-1 border-l pl-4 py-1">
                      <div className="flex text-yellow-400">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <FaStar key={i} className={i < Math.round(productDetails.Rating) ? "text-yellow-400" : "text-gray-200"} />
                        ))}
                      </div>
                      <span className="text-sm font-semibold text-black">{productDetails.Rating.toFixed(1)}</span>
                      <span className="text-xs text-gray-500">({productDetails.NumReviews} Reviews)</span>
                    </div>
                  </div>

                  {/* Stock Status */}
                  <div className="mb-6">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
                      productDetails.StockStatus > 0 ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"
                    }`}>
                      {productDetails.StockStatus > 0 ? `In Stock (${productDetails.StockStatus} available)` : "Out of Stock"}
                    </span>
                  </div>

                  {/* Product Description */}
                  <div className="space-y-2 mb-6">
                    <h3 className="font-bold text-black">Description</h3>
                    <p className="text-gray-600 text-sm leading-relaxed">
                      {productDetails.Description || "A stylish lifestyle clothing piece designed for daily modern comfort. Durable stitch, breathable fit."}
                    </p>
                  </div>

                  {/* Specifications */}
                  {productDetails.Specifications && Object.keys(productDetails.Specifications).length > 0 && (
                    <div className="mb-6">
                      <h3 className="font-bold text-black mb-2">Specifications</h3>
                      <div className="border border-gray-100 rounded-xl overflow-hidden text-sm">
                        {Object.entries(productDetails.Specifications).map(([key, value]) => (
                          <div key={key} className="grid grid-cols-3 border-b last:border-0">
                            <span className="bg-gray-50 text-gray-500 font-semibold p-2.5 capitalize">{key}</span>
                            <span className="col-span-2 text-gray-700 p-2.5">{value}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Purchase Actions */}
                <div className="flex gap-4 pt-6 border-t">
                  <button
                    onClick={() => CartFunction(productDetails._id)}
                    disabled={productDetails.StockStatus <= 0}
                    className="flex-1 bg-black text-white hover:bg-gray-800 disabled:bg-gray-300 disabled:cursor-not-allowed py-3.5 rounded-xl font-bold transition shadow-sm text-center"
                  >
                    Add to Cart
                  </button>
                  <button
                    onClick={toggleWishlist}
                    className="border border-gray-200 hover:border-black p-3.5 rounded-xl text-xl flex justify-center items-center transition"
                  >
                    {isWishlisted ? <FaHeart className="text-red-500" /> : <FaRegHeart className="text-gray-400 hover:text-red-500" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Bottom Section: Specifications, Reviews & Writing review */}
            <div className="border-t pt-12 grid grid-cols-1 lg:grid-cols-3 gap-12">
              {/* Reviews listing */}
              <div className="lg:col-span-2 space-y-6">
                <h3 className="text-2xl font-black text-black">Customer Reviews ({productDetails.NumReviews})</h3>
                {productDetails.Reviews && productDetails.Reviews.length > 0 ? (
                  <div className="space-y-4">
                    {productDetails.Reviews.map((rev) => (
                      <div key={rev._id} className="border border-gray-100 p-5 rounded-2xl space-y-2 bg-white shadow-sm">
                        <div className="flex justify-between items-center">
                          <span className="font-semibold text-black text-sm">{rev.user}</span>
                          <span className="text-xs text-gray-400">{new Date(rev.createdAt).toLocaleDateString()}</span>
                        </div>
                        <div className="flex text-yellow-400">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <FaStar key={i} className={i < rev.rating ? "text-yellow-400" : "text-gray-200"} />
                          ))}
                        </div>
                        <p className="text-gray-600 text-sm">{rev.comment}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm border border-dashed rounded-xl p-8 text-center">No reviews yet. Be the first to share your thoughts!</p>
                )}
              </div>

              {/* Review submit form */}
              <div className="border rounded-2xl p-6 bg-gray-50 self-start shadow-sm space-y-4">
                <h4 className="text-lg font-bold text-black">Write a Customer Review</h4>
                <form onSubmit={handleReviewSubmit} className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1">Rating</label>
                    <select
                      value={reviewRating}
                      onChange={(e) => setReviewRating(Number(e.target.value))}
                      className="w-full border rounded-lg p-2.5 text-sm bg-white text-black focus:outline-black"
                    >
                      <option value="5">5 Stars (Excellent)</option>
                      <option value="4">4 Stars (Good)</option>
                      <option value="3">3 Stars (Average)</option>
                      <option value="2">2 Stars (Poor)</option>
                      <option value="1">1 Star (Very Poor)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1">Comment</label>
                    <textarea
                      rows="4"
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder="Share your thoughts about this product..."
                      className="w-full border rounded-lg p-2.5 text-sm bg-white text-black focus:outline-black resize-none"
                    ></textarea>
                  </div>
                  <button
                    type="submit"
                    disabled={isSubmittingReview}
                    className="w-full bg-black text-white hover:bg-gray-800 disabled:opacity-50 py-2.5 rounded-lg text-xs font-bold transition shadow-sm"
                  >
                    {isSubmittingReview ? "Submitting..." : "Submit Review"}
                  </button>
                </form>
              </div>
            </div>

            {/* Related Products Carousel Section */}
            {relatedProducts.length > 0 && (
              <div className="border-t pt-12 space-y-6">
                <h3 className="text-2xl font-black text-black">You Might Also Like</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  {relatedProducts.map((p) => (
                    <div key={p._id} className="group border border-transparent hover:border-gray-100 rounded-2xl p-3 transition bg-white shadow-sm flex flex-col justify-between h-full">
                      <Link to={`/product/${p._id}`} className="block">
                        <div className="aspect-[3/4] rounded-xl overflow-hidden bg-gray-50 flex justify-center items-center p-3 mb-3">
                          <img
                            src={p.Image}
                            onError={(e) => {
                              e.target.src = "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=600&q=80";
                            }}
                            className="max-h-full object-contain transition duration-300 group-hover:scale-105"
                          />
                        </div>
                        <h4 className="font-bold text-sm text-black text-center line-clamp-1 mb-1">{p.ProductName}</h4>
                        <p className="text-xs text-gray-500 text-center font-medium mb-2 capitalize">{p.Brand}</p>
                      </Link>
                      <div>
                        <p className="text-sm font-semibold text-black text-center mb-3">${p.Price.toFixed(2)}</p>
                        <button
                          onClick={() => CartFunction(p._id)}
                          className="w-full bg-black hover:bg-gray-800 text-white py-2 rounded-xl text-xs font-bold transition"
                        >
                          Add to Cart
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-20">
            <p className="text-lg text-gray-500 font-medium">Product details could not be found.</p>
            <button
              onClick={() => navigate("/shopAll")}
              className="mt-4 bg-black text-white px-6 py-2 rounded-full text-sm font-semibold hover:bg-gray-800 transition"
            >
              Back to Catalog
            </button>
          </div>
        )}
      </main>
    </div>
  );
};

export default Product;
