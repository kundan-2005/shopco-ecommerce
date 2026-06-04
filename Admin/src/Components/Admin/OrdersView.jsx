import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import moment from 'moment';

const OrdersView = () => {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchOrders = async () => {
    setIsLoading(true);
    try {
      const res = await axios.get('http://localhost:3000/order/admin/orders');
      setOrders(res.data);
    } catch (e) {
      console.error(e);
      Swal.fire({ icon: 'error', text: 'Failed to load orders list.' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await axios.put(`http://localhost:3000/order/admin/orders/${orderId}/status`, {
        status: newStatus
      });
      Swal.fire({
        icon: 'success',
        title: 'Status Updated',
        text: `Order status changed to ${newStatus} successfully!`,
        timer: 1500
      });
      fetchOrders();
    } catch (e) {
      console.error(e);
      Swal.fire({ icon: 'error', text: 'Failed to update order status.' });
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Delivered': return 'text-green-600 bg-green-50 px-2 py-0.5 rounded-full font-bold';
      case 'Shipped': return 'text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full font-bold';
      case 'Processing': return 'text-yellow-600 bg-yellow-50 px-2 py-0.5 rounded-full font-bold';
      case 'Cancelled': return 'text-red-600 bg-red-50 px-2 py-0.5 rounded-full font-bold';
      default: return 'text-gray-600 bg-gray-50 px-2 py-0.5 rounded-full font-bold';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center border-b pb-4">
        <h2 className="text-2xl font-black text-black">Manage Orders</h2>
        <span className="text-xs font-bold text-gray-500">{orders.length} Total Orders</span>
      </div>

      {isLoading ? (
        <div className="text-center py-20 text-gray-500 font-semibold">Loading orders...</div>
      ) : orders.length > 0 ? (
        <div className="overflow-x-auto border border-gray-200 rounded-2xl bg-white shadow-sm">
          <table className="min-w-full text-xs sm:text-sm text-center border-collapse">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="py-3.5 px-4 text-gray-500 font-semibold">ORDER NUMBER</th>
                <th className="py-3.5 px-4 text-gray-500 font-semibold">CUSTOMER</th>
                <th className="py-3.5 px-4 text-gray-500 font-semibold">DATE</th>
                <th className="py-3.5 px-4 text-gray-500 font-semibold">TOTAL PRICE</th>
                <th className="py-3.5 px-4 text-gray-500 font-semibold">CURRENT STATUS</th>
                <th className="py-3.5 px-4 text-gray-500 font-semibold">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {orders.map((ord) => (
                <tr key={ord._id} className="hover:bg-gray-50 transition">
                  <td className="py-3.5 px-4 font-bold text-black">#{ord.OrderNumber}</td>
                  <td className="py-3.5 px-4 text-left">
                    <p className="font-bold text-black">{ord.Name}</p>
                    <p className="text-xs text-gray-400">{ord.Email}</p>
                    <p className="text-xs text-gray-400 truncate max-w-xs">{ord.Address}</p>
                  </td>
                  <td className="py-3.5 px-4 text-gray-600">
                    {moment(ord.createdAt).format('lll')}
                  </td>
                  <td className="py-3.5 px-4 font-extrabold text-black">
                    ${ord.TotalPrice.toFixed(2)}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className={getStatusColor(ord.status)}>
                      {ord.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <select
                      value={ord.status}
                      onChange={(e) => handleStatusChange(ord._id, e.target.value)}
                      className="border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs text-black focus:outline-black bg-white cursor-pointer"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Processing">Processing</option>
                      <option value="Shipped">Shipped</option>
                      <option value="Delivered">Delivered</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="text-center py-20 border border-dashed rounded-2xl">
          <p className="text-gray-500 font-medium">No orders found on the system.</p>
        </div>
      )}
    </div>
  );
};

export default OrdersView;
