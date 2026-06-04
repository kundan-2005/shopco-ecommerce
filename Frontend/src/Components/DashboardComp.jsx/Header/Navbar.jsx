import React, { useEffect, useState, useContext } from "react";
import { IoIosSearch } from "react-icons/io";
import { FaHeart } from "react-icons/fa";
import { Link, useNavigate, useLocation } from "react-router-dom";
import CartIcon from "./CartIcon";
import { MyContext } from "../../../Context/MyContext.jsx";
import DropdownMenu from "./Dropdown.jsx";
import apiClient from "../../../lib/apiClient";

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [cartIconItems, setCartIconItems] = useState([]);
  const { cartItems } = useContext(MyContext);
  const [showLogin, setShowLogin] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Sync search input with URL params
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    setSearchQuery(params.get("search") || "");
  }, [location.search]);

  const cart = async () => {
    try {
      if (!localStorage.getItem("token")) {
        setCartIconItems([]);
        return;
      }
      const response = await apiClient.get(`/cart`);
      // CartRouter now returns [cart] matching legacy structure
      setCartIconItems(response.data);
    } catch (e) {
      console.log("Error loading cart for navbar", e);
    }
  };

  useEffect(() => {
    cart();
    if (localStorage.getItem("token")) {
      setShowLogin(true);
    } else {
      setShowLogin(false);
    }
  }, []);

  useEffect(() => {
    cart();
  }, [cartItems]);

  const handleSearchSubmit = (e) => {
    if (e.key === "Enter") {
      navigate(`/shopAll?search=${encodeURIComponent(searchQuery)}`);
      setIsOpen(false);
    }
  };

  return (
    <nav className="border-b border-gray-100 bg-white">
      <div className="flex justify-between gap-5 items-center md:grid md:grid-cols-5 w-full py-4 px-4 max-w-7xl mx-auto">
        {/* Logo */}
        <Link to="/">
          <h1 className="text-[28px] sm:text-[32px] font-black tracking-tight w-40 text-black">SHOP.CO</h1>
        </Link>

        {/* Mobile Icons and Hamburger */}
        <div className="flex items-center gap-4 md:hidden">
          {showLogin && (
            <Link to="/wishlist" className="text-xl text-gray-700 hover:text-red-500 transition">
              <FaHeart />
            </Link>
          )}
          <CartIcon itemCount={cartIconItems[0]?.products?.length || 0} />
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="focus:outline-none text-black"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d={isOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"}
              />
            </svg>
          </button>
        </div>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center justify-between col-span-4">
          <div className="flex justify-center gap-8 font-medium text-gray-600">
            <Link to="/shopAll" className="hover:text-black transition">Shop</Link>
            <Link to="/shopAll?sort=newest" className="hover:text-black transition">New Arrivals</Link>
            <Link to="/shopAll?sort=popular" className="hover:text-black transition">Popular</Link>
          </div>

          {/* Search Bar */}
          <div className="flex border rounded-full w-80 items-center py-2 px-3 bg-gray-100 border-none">
            <IoIosSearch className="text-gray-500 text-xl mr-1" />
            <input
              type="text"
              placeholder="Search for products.."
              className="outline-none bg-transparent text-sm w-full placeholder-gray-500"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleSearchSubmit}
            />
          </div>

          {/* Cart, Wishlist, Profile */}
          <div className="flex items-center gap-5 font-bold">
            <Link to="/wishlist" className="text-xl text-gray-700 hover:text-red-500 transition">
              <FaHeart />
            </Link>
            <CartIcon itemCount={cartIconItems[0]?.products?.length || 0} />

            <div>
              {showLogin ? (
                <DropdownMenu />
              ) : (
                <button
                  className="font-semibold border px-4 py-1.5 rounded-full hover:cursor-pointer hover:text-white hover:bg-black transition text-[14px]"
                  onClick={() => navigate("/login")}
                >
                  Login
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="absolute top-16 left-0 w-full bg-white border-b shadow-lg py-6 md:hidden z-50">
          <div className="flex flex-col items-center gap-4 text-gray-700 font-medium">
            {/* Mobile Search */}
            <div className="flex border rounded-full w-11/12 mx-auto items-center py-2 px-3 bg-gray-100 border-none mb-2">
              <IoIosSearch className="text-gray-500 text-xl mr-1" />
              <input
                type="text"
                placeholder="Search products.."
                className="outline-none bg-transparent text-sm w-full placeholder-gray-500"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleSearchSubmit}
              />
            </div>
            
            <Link to="/" onClick={() => setIsOpen(false)} className="hover:text-black w-full text-center py-1">Home</Link>
            <Link to="/shopAll" onClick={() => setIsOpen(false)} className="hover:text-black w-full text-center py-1">Shop</Link>
            
            {showLogin ? (
              <Link to="/profile" onClick={() => setIsOpen(false)} className="hover:text-black w-full text-center py-1">Profile</Link>
            ) : (
              <Link to="/login" onClick={() => setIsOpen(false)} className="hover:text-black w-full text-center py-1">Login</Link>
            )}

            <div>
              {showLogin && (
                <button
                  className="mt-2 text-red-600 border border-red-200 px-6 py-1.5 rounded-full text-sm font-semibold hover:bg-red-50"
                  onClick={() => {
                    localStorage.removeItem("token");
                    localStorage.removeItem("role");
                    localStorage.removeItem("username");
                    localStorage.removeItem("userEmail");
                    setIsOpen(false);
                    setShowLogin(false);
                    navigate("/login");
                  }}
                >
                  Logout
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
