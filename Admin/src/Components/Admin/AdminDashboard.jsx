import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import "./admin.css";

import LeftSide from './LeftSide';
import RightSide from './RightSide/RightSide.jsx';
import OrdersView from './OrdersView';
import UsersView from './UsersView';

const AdminDashboard = () => {
  const [isAdmin, setIsAdmin] = useState(false);
  const [activeTab, setActiveTab] = useState('products');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Setup Axios request interceptor for all admin calls
  useEffect(() => {
    const interceptor = axios.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem("adminToken");
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );
    
    // Check if already logged in as Admin
    const token = localStorage.getItem("adminToken");
    const role = localStorage.getItem("adminRole");
    if (token && role === "ADMIN") {
      setIsAdmin(true);
    }

    return () => {
      axios.interceptors.request.eject(interceptor);
    };
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      Swal.fire({ icon: 'warning', text: 'Please fill in all fields' });
      return;
    }
    setIsLoggingIn(true);
    try {
      const response = await axios.post("http://localhost:3000/auth/login", { email, password });
      const { user, token } = response.data;
      if (user.role === 'ADMIN') {
        localStorage.setItem("adminToken", token);
        localStorage.setItem("adminRole", user.role);
        localStorage.setItem("adminUsername", user.Username);
        setIsAdmin(true);
        Swal.fire({ icon: 'success', title: 'Welcome Admin!', timer: 1500 });
      } else {
        Swal.fire({ icon: 'error', title: 'Access Denied', text: 'Admin privileges are required to access this panel.' });
      }
    } catch (err) {
      console.error(err);
      Swal.fire({
        icon: 'error',
        title: 'Authentication Failed',
        text: err.response?.data?.message || 'Invalid email or password.'
      });
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminRole");
    localStorage.removeItem("adminUsername");
    setIsAdmin(false);
  };

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-gray-150 flex items-center justify-center p-4">
        <div className="bg-white border rounded-3xl shadow-lg p-8 max-w-md w-full space-y-6">
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-black text-black tracking-tight">SHOP.CO</h1>
            <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">Admin Portal Control</p>
          </div>
          <form className="space-y-4" onSubmit={handleLogin}>
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1">Admin Email</label>
              <input
                type="email"
                placeholder="admin@shopco.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-gray-200 p-3 rounded-xl focus:outline-none focus:ring-1 focus:ring-black bg-white text-black"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1">Password</label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-gray-200 p-3 rounded-xl focus:outline-none focus:ring-1 focus:ring-black bg-white text-black"
                required
              />
            </div>
            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full bg-black text-white hover:bg-gray-800 disabled:opacity-50 py-3 rounded-xl font-bold transition shadow"
            >
              {isLoggingIn ? "Authenticating..." : "Login to Dashboard"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white min-h-screen">
      {/* Header bar */}
      <header className="border-b px-6 py-4 flex justify-between items-center max-w-7xl mx-auto">
        <div className="flex items-center gap-4">
          <h1 className="text-2xl font-black text-black">SHOP.CO</h1>
          <span className="bg-gray-150 text-gray-700 px-2.5 py-0.5 rounded text-xs font-bold uppercase tracking-wider">Admin</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm font-bold text-gray-600">Hello, {localStorage.getItem("adminUsername")}</span>
          <button
            onClick={handleLogout}
            className="text-xs border border-red-200 text-red-500 hover:bg-red-50 font-bold px-4 py-1.5 rounded-full transition"
          >
            Logout
          </button>
        </div>
      </header>

      {/* Main Grid */}
      <main className="grid grid-cols-1 md:grid-cols-12 gap-8 py-8 px-6 max-w-7xl mx-auto">
        <LeftSide activeTab={activeTab} setActiveTab={setActiveTab} />
        <div className="col-span-12 md:col-span-10">
          {activeTab === 'products' && <RightSide />}
          {activeTab === 'orders' && <OrdersView />}
          {activeTab === 'users' && <UsersView />}
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
