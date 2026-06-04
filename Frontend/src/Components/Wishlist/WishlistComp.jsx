import React, { useEffect, useState, useContext } from "react";
import { MyContext } from "../../Context/MyContext.jsx";
import { Link, useNavigate } from "react-router-dom";
import { MdDelete } from "react-icons/md";
import { FaShoppingCart } from "react-icons/fa";
import apiClient from "../../lib/apiClient";
import { toast } from "react-toastify";

const WishlistComp = () => {
  const navigate = useNavigate();
  const { CartFunction } = useContext(MyContext);
  const [wishlistItems, setWishlistItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchWishlist = async () => {
    setIsLoading(true);
    try {
      if (!localStorage.getItem("token")) {
        navigate("/login");
        return;
      }
      const response = await apiClient.get("/auth/wishlist");
      setWishlistItems(response.data);
    } catch (e) {
      console.error(e);
      toast.error("Failed to load wishlist");
    } finally {
      setIsLoading(false);
    }
  };

  const removeFromWishlist = async (productId) => {
    try {
      await apiClient.delete(`/auth/wishlist/${productId}`);
      setWishlistItems(wishlistItems.filter(item => item._id !== productId));
      toast.info("Removed from wishlist");
    } catch (e) {
      console.error(e);
      toast.error("Failed to remove item");
    }
  };

  useEffect(() => {
    fetchWishlist();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-6xl mx-auto bg-white rounded-3xl shadow-sm border border-gray-100 p-6 md:p-8">
        <h2 className="text-3xl font-black text-black mb-6 border-b pb-4">My Wishlist</h2>

        {isLoading ? (
          <div className="text-center py-20 text-gray-500 font-semibold">
            Loading your wishlist, please wait...
          </div>
        ) : wishlistItems.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {wishlistItems.map((item) => (
              <div
                key={item._id}
                className="group border border-gray-100 rounded-2xl p-4 flex flex-col justify-between h-full bg-white shadow-sm hover:shadow transition"
              >
                <div>
                  <Link to={`/product/${item._id}`}>
                    <div className="aspect-[3/4] rounded-xl overflow-hidden bg-gray-50 flex justify-center items-center p-3 mb-3">
                      <img
                        src={item.Image}
                        alt={item.ProductName}
                        onError={(e) => {
                          e.target.src = "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=600&q=80";
                        }}
                        className="max-h-full object-contain transition duration-300 group-hover:scale-105"
                      />
                    </div>
                    <h3 className="font-bold text-sm text-black text-center line-clamp-1 mb-1">
                      {item.ProductName}
                    </h3>
                    <p className="text-xs text-gray-400 text-center capitalize mb-2">{item.Brand || "Brand"}</p>
                  </Link>
                  <p className="text-center text-sm font-extrabold text-black mb-3">
                    ${item.Price.toFixed(2)}
                  </p>
                </div>

                <div className="flex gap-2 border-t pt-3 mt-2">
                  <button
                    onClick={() => CartFunction(item._id)}
                    className="flex-1 bg-black text-white py-2 rounded-xl text-xs font-bold hover:bg-gray-800 transition flex items-center justify-center gap-1.5"
                  >
                    <FaShoppingCart /> Add to Cart
                  </button>
                  <button
                    onClick={() => removeFromWishlist(item._id)}
                    className="border border-red-200 hover:border-red-500 text-red-500 hover:text-red-700 p-2.5 rounded-xl transition"
                    title="Remove from wishlist"
                  >
                    <MdDelete />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <p className="text-lg text-gray-500 font-medium">Your wishlist is empty.</p>
            <Link
              to="/shopAll"
              className="mt-4 inline-block bg-black text-white px-6 py-2.5 rounded-full text-sm font-semibold hover:bg-gray-800 transition"
            >
              Explore Products
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default WishlistComp;
