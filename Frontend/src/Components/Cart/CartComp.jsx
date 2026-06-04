import React, { useState, useEffect } from "react";
import { Button } from "../Button.jsx";
import { Link } from "react-router-dom";
import { MdDelete } from "react-icons/md";
import apiClient from "../../lib/apiClient";
import { toast } from "react-toastify";

const CartComp = () => {
  const [filteredItems, setfilteredItems] = useState([]);
  const [totalPriceCart, setTotalPriceCart] = useState(0);
  const [isLoading, setisLoading] = useState(true);

  const cartItems = async () => {
    setisLoading(true);
    try {
      if (!localStorage.getItem("token")) {
        setfilteredItems([]);
        return;
      }
      
      const gettingProducts = await apiClient.get("/products");
      const gettingCart = await apiClient.get("/cart");
      
      // CartRouter now returns [cart] wrapped in array for backward compatibility
      const userChecking = gettingCart.data[0];

      if (userChecking && userChecking.products) {
        const filterProducts = gettingProducts.data
          .filter((product) =>
            userChecking.products.some((cartItem) => cartItem.id === product._id)
          )
          .map((product) => {
            const cartItem = userChecking.products.find(
              (item) => item.id === product._id
            );
            return {
              ...product,
              quantity: cartItem?.quantity || 1,
            };
          });
        setfilteredItems(filterProducts);
      }
    } catch (e) {
      console.error(e);
      toast.error("Error loading cart items");
    } finally {
      setisLoading(false);
    }
  };

  const deleteItem = async (productId) => {
    try {
      await apiClient.put(`/cart/removeProduct`, {
        productId: productId,
      });
      const updatedItems = filteredItems.filter(item => item._id !== productId);
      setfilteredItems(updatedItems);
      toast.info("Item removed from cart");
    } catch (e) {
      console.error(e);
      toast.error("Error removing item");
    }
  };

  const updateQuantity = async (productId, newQuantity) => {
    if (newQuantity < 1) return;
    try {
      await apiClient.put(`/cart`, {
        productId: {
          id: productId,
          quantity: newQuantity
        }
      });
      const updatedItems = filteredItems.map(item => {
        if (item._id === productId) {
          return { ...item, quantity: newQuantity };
        }
        return item;
      });
      setfilteredItems(updatedItems);
    } catch (e) {
      console.error(e);
      toast.error("Error updating quantity");
    }
  };

  useEffect(() => {
    cartItems();
  }, []);

  useEffect(() => {
    const total = filteredItems.reduce((acc, item) => acc + item.Price * item.quantity, 0);
    setTotalPriceCart(total);

    const updatePriceOnBackend = async () => {
      try {
        if (!localStorage.getItem("token") || filteredItems.length === 0) return;
        await apiClient.put(`/cart/priceUpdate`, {
          totalPrice: total,
        });
        localStorage.setItem("totalPrice", total.toFixed(2));
        localStorage.setItem("products", JSON.stringify(filteredItems));
      } catch (e) {
        console.error("Error syncing total price", e);
      }
    };
    updatePriceOnBackend();
  }, [filteredItems]);

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-4xl mx-auto bg-white rounded-3xl shadow-sm border border-gray-100 p-6 md:p-8">
        <h2 className="text-3xl font-black text-black mb-6 border-b pb-4">Your Shopping Cart</h2>
        
        {isLoading ? (
          <div className="text-center py-20 text-gray-500 font-semibold">
            Loading your cart, please wait...
          </div>
        ) : filteredItems.length > 0 ? (
          <div className="space-y-6">
            {filteredItems.map((item) => (
              <div
                key={item._id}
                className="flex flex-col sm:flex-row items-center gap-6 border-b pb-6 last:border-0"
              >
                <img
                  src={item.Image}
                  alt={item.ProductName}
                  onError={(e) => {
                    e.target.src = "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=600&q=80";
                  }}
                  className="w-24 h-28 object-contain bg-gray-50 p-2 rounded-2xl"
                />
                
                <div className="flex-1 w-full text-center sm:text-left">
                  <div className="flex flex-col sm:flex-row justify-between items-center sm:items-start gap-2">
                    <div>
                      <h3 className="text-lg font-bold text-black">{item.ProductName}</h3>
                      <p className="text-xs text-gray-400 capitalize mb-2">{item.Brand || "Brand"}</p>
                    </div>
                    
                    <button 
                      onClick={() => deleteItem(item._id)}
                      className="text-red-500 hover:text-red-700 text-2xl p-1 bg-red-50 rounded-xl hover:scale-105 transition"
                    >
                      <MdDelete />
                    </button>
                  </div>

                  <p className="text-gray-600 text-sm font-semibold mb-3">
                    ${item.Price.toFixed(2)} each
                  </p>

                  {/* Quantity Controls */}
                  <div className="flex justify-center sm:justify-start items-center gap-3">
                    <button
                      onClick={() => updateQuantity(item._id, item.quantity - 1)}
                      disabled={item.quantity <= 1}
                      className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center font-bold text-gray-600 hover:bg-gray-100 disabled:opacity-30 disabled:hover:bg-transparent transition"
                    >
                      -
                    </button>
                    <span className="w-8 text-center text-sm font-bold text-black">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item._id, item.quantity + 1)}
                      className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center font-bold text-gray-600 hover:bg-gray-100 transition"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="text-center sm:text-right">
                  <p className="text-xs text-gray-400">Total Price</p>
                  <p className="text-xl font-extrabold text-black">
                    ${(item.Price * item.quantity).toFixed(2)}
                  </p>
                </div>
              </div>
            ))}

            {/* Total Price */}
            <div className="flex justify-between items-center pt-6 mt-6 border-t border-gray-200">
              <span className="text-lg font-semibold text-gray-500">Subtotal:</span>
              <span className="text-3xl font-black text-black">${totalPriceCart.toFixed(2)}</span>
            </div>

            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-8">
              <Link to="/shopAll" className="text-sm font-bold text-black underline hover:text-gray-700">
                ← Continue Shopping
              </Link>
              <Link to="/checkout" className="w-full sm:w-auto">
                <Button className="w-full sm:px-8 sm:py-4 rounded-full text-base font-bold bg-black text-white hover:bg-gray-800 transition shadow">
                  Proceed to Checkout
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="text-center py-20">
            <p className="text-lg text-gray-500 font-medium">Your shopping cart is empty.</p>
            <Link
              to="/shopAll"
              className="mt-4 inline-block bg-black text-white px-6 py-2.5 rounded-full text-sm font-semibold hover:bg-gray-800 transition"
            >
              Start Shopping
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartComp;
