import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import apiClient from "../../lib/apiClient";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";

const CheckoutComp = () => {
  const navigate = useNavigate();
  const [totalPrice, setTotalPrice] = useState(0);
  const [products, setProducts] = useState([]);
  const { register, handleSubmit, setValue, formState: { errors } } = useForm();

  useEffect(() => {
    const savedPrice = localStorage.getItem("totalPrice") || "0.00";
    const savedProducts = JSON.parse(localStorage.getItem("products") || "[]");
    setTotalPrice(Number(savedPrice));
    setProducts(savedProducts);

    if (savedProducts.length === 0) {
      toast.warning("Your cart is empty!");
      navigate("/cart");
      return;
    }

    // Auto-fill user details from /auth/me
    const fetchUserProfile = async () => {
      try {
        if (localStorage.getItem("token")) {
          const res = await apiClient.get('/auth/me');
          setValue("userName", res.data.Username);
          setValue("email", res.data.email);
        }
      } catch (err) {
        console.error("Error loading user profile", err);
      }
    };
    fetchUserProfile();
  }, [setValue, navigate]);

  const onSubmit = async (data) => {
    try {
      const response = await apiClient.post("/order", {
        userName: data.userName,
        email: data.email,
        address: data.address,
        totalPrice: totalPrice,
        products: products
      });

      Swal.fire({
        icon: 'success',
        title: 'Order Placed Successfully!',
        text: 'Thanks for shopping at SHOP.CO! 💖',
      }).then(() => {
        navigate("/profile"); // Navigate to profile to view order history
      });

      // Clear cart on backend
      await apiClient.delete('/cart/me');

      // Clear local storage
      localStorage.removeItem("products");
      localStorage.removeItem("totalPrice");
      localStorage.removeItem("productId");
    } catch (e) {
      console.error(e);
      toast.error(e.response?.data?.message || "Order placement failed. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-20 px-4">
      <div className="w-full max-w-lg bg-white shadow-sm border border-gray-100 rounded-3xl p-6 sm:p-8 space-y-6">
        <h2 className="text-3xl font-black text-center text-black">Checkout Form</h2>
        
        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Full Name</label>
            <input
              type="text"
              placeholder="Your Name"
              className="w-full border border-gray-200 p-3 rounded-xl focus:outline-none focus:ring-1 focus:ring-black bg-white text-black"
              {...register("userName", {
                required: { value: true, message: "Full Name is required" },
                minLength: { value: 3, message: "Min length is 3 characters" },
              })}
            />
            {errors.userName && <div className='text-red-700 text-xs mt-1'>{errors.userName.message}</div>}
          </div>
          
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Email Address</label>
            <input
              type="email"
              placeholder="name@company.com"
              className="w-full border border-gray-200 p-3 rounded-xl focus:outline-none focus:ring-1 focus:ring-black bg-white text-black"
              {...register("email", {
                required: { value: true, message: "Email is required" },
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: "Enter a valid email address"
                }
              })}
            />
            {errors.email && <div className='text-red-700 text-xs mt-1'>{errors.email.message}</div>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Shipping Address</label>
            <input
              type="text"
              placeholder="123 Shopping St, City, Country"
              className="w-full border border-gray-200 p-3 rounded-xl focus:outline-none focus:ring-1 focus:ring-black bg-white text-black"
              {...register("address", {
                required: { value: true, message: "Shipping Address is required" }
              })}
            />
            {errors.address && <div className='text-red-700 text-xs mt-1'>{errors.address.message}</div>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Payment Method</label>
            <select 
              className="w-full border border-gray-200 p-3 rounded-xl focus:outline-none focus:ring-1 focus:ring-black bg-white text-black"
              {...register("paymentMethod", {
                required: { value: true, message: "Please select a payment method" }
              })}
            >
              <option value="Cash on Delivery">Cash on Delivery (Default)</option>
            </select>
            {errors.paymentMethod && <div className='text-red-700 text-xs mt-1'>{errors.paymentMethod.message}</div>}
          </div>

          <div className="flex justify-between items-center pt-4 border-t border-gray-100">
            <span className="text-gray-500 font-semibold">Total Price:</span>
            <span className="text-2xl font-black text-black">${totalPrice.toFixed(2)}</span>
          </div>

          <button 
            type="submit" 
            className="w-full bg-black text-white hover:bg-gray-800 font-bold py-3.5 rounded-xl transition shadow"
          >
            Place Order 
          </button>
        </form>
      </div>
    </div>
  );
};

export default CheckoutComp;
