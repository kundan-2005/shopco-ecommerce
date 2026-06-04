import React, { useEffect, useState } from "react";
import ModalForm from "./ModalForm";
import moment from "moment";
import { useNavigate } from "react-router-dom";
import apiClient from "../lib/apiClient";
import { toast } from "react-toastify";

const ProfilePage = () => {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchProfileAndOrders = async () => {
    setIsLoading(true);
    try {
      if (!localStorage.getItem("token")) {
        navigate("/login");
        return;
      }
      
      // 1. Get user profile
      const userRes = await apiClient.get('/auth/me');
      setUser(userRes.data);

      // 2. Get user orders
      const ordersRes = await apiClient.get('/order');
      setOrders(ordersRes.data);
    } catch (error) {
      console.error("Error loading profile", error);
      toast.error("Failed to load profile details");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProfileAndOrders();
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Delivered': return 'text-green-600 bg-green-50 px-2 py-0.5 rounded-full font-bold';
      case 'Shipped': return 'text-blue-600 bg-blue-55 px-2 py-0.5 rounded-full font-bold';
      case 'Processing': return 'text-yellow-600 bg-yellow-50 px-2 py-0.5 rounded-full font-bold';
      case 'Cancelled': return 'text-red-600 bg-red-50 px-2 py-0.5 rounded-full font-bold';
      default: return 'text-gray-600 bg-gray-50 px-2 py-0.5 rounded-full font-bold';
    }
  };

  return (
    <div className="p-6 md:p-10 max-w-5xl mx-auto bg-white rounded-3xl border border-gray-100 shadow-sm sm:mb-20 mt-10">
      <h1 className="text-3xl font-black text-black py-4 border-b">My Account</h1>
      
      {isLoading ? (
        <div className="text-center py-20 text-gray-500 font-semibold">Loading profile data...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 pt-8">
          
          {/* 🧾 Order History */}
          <div className="md:col-span-2 space-y-6">
            <h2 className="text-xl font-bold text-black">Order History ({orders.length})</h2>
            
            {orders.length > 0 ? (
              <div className="overflow-x-auto border border-gray-100 rounded-2xl">
                <table className="min-w-full text-xs sm:text-sm text-center border-collapse">
                  <thead className="bg-gray-50 border-b">
                    <tr>
                      <th className="py-3 px-4 text-gray-500 font-semibold">ORDER</th>
                      <th className="py-3 px-4 text-gray-500 font-semibold">DATE</th>
                      <th className="py-3 px-4 text-gray-500 font-semibold">PAYMENT</th>
                      <th className="py-3 px-4 text-gray-500 font-semibold">STATUS</th>
                      <th className="py-3 px-4 text-gray-500 font-semibold">TOTAL</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {orders.map((order) => (
                      <tr key={order._id} className="hover:bg-gray-50 transition">
                        <td className="py-3 px-4 font-bold text-black">#{order.OrderNumber}</td>
                        <td className="py-3 px-4 text-gray-600">{moment(order.createdAt).format('LL')}</td>
                        <td className="py-3 px-4 text-gray-600">{order.PaymentMethod}</td>
                        <td className="py-3 px-4">
                          <span className={getStatusColor(order.status)}>
                            {order.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-extrabold text-black">${order.TotalPrice.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-gray-500 text-sm border border-dashed rounded-2xl p-10 text-center">
                You haven't placed any orders yet.
              </p>
            )}
          </div>

          {/* 👤 Account Details */}
          <div className="space-y-6 md:border-l md:pl-8">
            <h2 className="text-xl font-bold text-black">Account Details</h2>
            {user ? (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <h3 className="font-extrabold text-lg text-black">{user.Username}</h3>
                  <ModalForm />
                </div>
                <div className="space-y-1 text-sm text-gray-600">
                  <p className="font-medium">{user.email}</p>
                  <p className="text-xs text-gray-400 mt-1">(Email addresses cannot be changed)</p>
                  <p className="inline-block mt-3 px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider rounded bg-gray-150 text-gray-700">
                    Role: {user.role}
                  </p>
                </div>

                <div className="pt-6 border-t">
                  <button
                    onClick={() => {
                      localStorage.clear();
                      toast.info("Logged out successfully");
                      setTimeout(() => navigate('/login'), 1000);
                    }}
                    className="w-full bg-red-500 hover:bg-red-600 text-white font-bold py-2.5 rounded-xl transition shadow-sm text-sm"
                  >
                    Logout
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-gray-500 text-sm">No profile data found.</p>
            )}
          </div>
        </div>
      )}

      {/* ⬆️ Scroll Button */}
      <button
        onClick={scrollToTop}
        className="fixed bottom-6 right-6 w-12 h-12 bg-black text-white hover:bg-gray-800 rounded-full shadow-lg flex items-center justify-center text-xl transition"
      >
        ↑
      </button>
    </div>
  );
};

export default ProfilePage;
