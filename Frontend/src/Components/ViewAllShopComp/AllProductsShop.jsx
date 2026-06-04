import { useEffect, useState, useContext } from "react";
import Navbar from "../DashboardComp.jsx/Header/Navbar";
import { IoIosArrowForward } from "react-icons/io";
import { HiOutlineAdjustments } from "react-icons/hi";
import Products from "../DashboardComp.jsx/TopSelling/Products";
import { MyContext } from "../../Context/MyContext.jsx";
import ErrorBoundary from "../../ErrorBoundary.jsx";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ToastContainer, toast, Bounce } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import apiClient from "../../lib/apiClient";

const AllProductsShop = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { CartFunction } = useContext(MyContext);

  const [products, setProducts] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  // Filter & Search states synced with searchParams
  const search = searchParams.get("search") || "";
  const type = searchParams.get("type") || "all";
  const sort = searchParams.get("sort") || "newest";
  const page = parseInt(searchParams.get("page") || "1");
  const minPrice = searchParams.get("minPrice") || "";
  const maxPrice = searchParams.get("maxPrice") || "";

  const [tempMinPrice, setTempMinPrice] = useState(minPrice);
  const [tempMaxPrice, setTempMaxPrice] = useState(maxPrice);
  const [showFilterModal, setShowFilterModal] = useState(false);

  const productsData = async () => {
    setIsLoading(true);
    try {
      const response = await apiClient.get("/products", {
        params: {
          search,
          type,
          sort,
          page,
          minPrice,
          maxPrice,
          limit: 6
        }
      });
      // Handle potential legacy un-paginated array fallback
      if (Array.isArray(response.data)) {
        setProducts(response.data);
        setTotalPages(1);
        setTotalProducts(response.data.length);
      } else {
        setProducts(response.data.products || []);
        setTotalPages(response.data.pages || 1);
        setTotalProducts(response.data.total || 0);
      }
    } catch (error) {
      toast.error("Error fetching products");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    productsData();
  }, [search, type, sort, page, minPrice, maxPrice]);

  const updateParam = (key, value) => {
    const newParams = new URLSearchParams(searchParams);
    if (value) {
      newParams.set(key, value);
    } else {
      newParams.delete(key);
    }
    newParams.set("page", "1"); // Reset to page 1 on filter change
    setSearchParams(newParams);
  };

  const handlePriceApply = (e) => {
    e.preventDefault();
    const newParams = new URLSearchParams(searchParams);
    if (tempMinPrice) newParams.set("minPrice", tempMinPrice);
    else newParams.delete("minPrice");
    if (tempMaxPrice) newParams.set("maxPrice", tempMaxPrice);
    else newParams.delete("maxPrice");
    newParams.set("page", "1");
    setSearchParams(newParams);
  };

  const handlePageChange = (newPage) => {
    const newParams = new URLSearchParams(searchParams);
    newParams.set("page", newPage.toString());
    setSearchParams(newParams);
  };

  return (
    <div className="bg-white min-h-screen">
      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick={false}
        theme="colored"
        transition={Bounce}
      />

      <ErrorBoundary>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
          <Navbar />
          
          {/* Breadcrumb */}
          <div className="py-4 text-sm text-gray-500 flex items-center gap-1">
            <span className="hover:text-black cursor-pointer" onClick={() => navigate("/")}>Home</span>
            <IoIosArrowForward />
            <span className="text-black font-semibold">Shop All</span>
          </div>

          <div className="flex flex-col md:flex-row gap-8">
            {/* Sidebar Filters (Desktop Only) */}
            <aside className="hidden md:block w-64 flex-shrink-0">
              <div className="border border-gray-200 rounded-2xl p-6 sticky top-24 space-y-6">
                <div className="flex justify-between items-center border-b pb-4">
                  <h3 className="text-lg font-bold text-black">Filters</h3>
                  <HiOutlineAdjustments className="text-gray-400 text-xl" />
                </div>

                {/* Categories */}
                <div>
                  <h4 className="font-semibold text-black mb-3">Categories</h4>
                  <div className="flex flex-col gap-2">
                    {["all", "t-shirts", "shirts", "jeans", "shorts"].map((cat) => (
                      <button
                        key={cat}
                        onClick={() => updateParam("type", cat === "all" ? "" : cat)}
                        className={`text-left text-sm py-1 capitalize transition ${
                          (type === cat || (cat === "all" && type === "all"))
                            ? "text-black font-bold"
                            : "text-gray-500 hover:text-black"
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Price Filter */}
                <div className="border-t pt-4">
                  <h4 className="font-semibold text-black mb-3">Price Range</h4>
                  <form onSubmit={handlePriceApply} className="space-y-3">
                    <div className="flex gap-2">
                      <input
                        type="number"
                        placeholder="Min"
                        value={tempMinPrice}
                        onChange={(e) => setTempMinPrice(e.target.value)}
                        className="w-full border rounded-lg p-2 text-sm text-black focus:outline-black"
                      />
                      <input
                        type="number"
                        placeholder="Max"
                        value={tempMaxPrice}
                        onChange={(e) => setTempMaxPrice(e.target.value)}
                        className="w-full border rounded-lg p-2 text-sm text-black focus:outline-black"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full bg-black text-white py-2 rounded-lg text-xs font-semibold hover:bg-gray-800 transition"
                    >
                      Apply Price
                    </button>
                  </form>
                </div>
              </div>
            </aside>

            {/* Product Grid & Controls */}
            <div className="flex-1">
              {/* Header Controls */}
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-2xl font-black text-black">
                    {search ? `Search Results for "${search}"` : "Shop Catalog"}
                  </h2>
                  <p className="text-xs text-gray-500 mt-1">
                    Showing {products.length} of {totalProducts} Products
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  {/* Filter Toggle for Mobile */}
                  <button
                    onClick={() => setShowFilterModal(true)}
                    className="md:hidden flex items-center gap-1 border rounded-lg px-3 py-2 text-sm hover:bg-gray-50 text-black border-gray-200"
                  >
                    <HiOutlineAdjustments /> Filters
                  </button>

                  {/* Sorting */}
                  <select
                    value={sort}
                    onChange={(e) => updateParam("sort", e.target.value)}
                    className="border border-gray-200 rounded-lg px-3 py-2 text-sm text-black focus:outline-black bg-white"
                  >
                    <option value="newest">Sort: Newest</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                    <option value="popular">Popularity</option>
                  </select>
                </div>
              </div>

              {/* Product Cards Grid */}
              {isLoading ? (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                  {[1, 2, 3, 4, 5, 6].map((i) => (
                    <div key={i} className="animate-pulse flex flex-col gap-3">
                      <div className="bg-gray-200 aspect-[3/4] w-full rounded-2xl"></div>
                      <div className="h-4 bg-gray-200 rounded w-3/4 self-center"></div>
                      <div className="h-4 bg-gray-200 rounded w-1/4 self-center"></div>
                    </div>
                  ))}
                </div>
              ) : products.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                  {products.map((product) => (
                    <Products
                      key={product._id}
                      img={product.Image}
                      name={product.ProductName}
                      price={`$${product.Price.toFixed(2)}`}
                      functionForCart={() => CartFunction(product._id)}
                      onClick={() => navigate(`/product/${product._id}`)}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-20 border border-dashed rounded-2xl">
                  <p className="text-lg text-gray-500 font-medium">No products found matching your criteria.</p>
                  <button
                    onClick={() => setSearchParams({})}
                    className="mt-4 bg-black text-white px-6 py-2 rounded-full text-sm font-semibold hover:bg-gray-800 transition"
                  >
                    Reset All Filters
                  </button>
                </div>
              )}

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="flex justify-center items-center gap-2 mt-12 border-t pt-6">
                  <button
                    disabled={page === 1}
                    onClick={() => handlePageChange(page - 1)}
                    className="px-4 py-2 border rounded-lg text-sm font-semibold text-black disabled:opacity-40 hover:bg-gray-50 transition"
                  >
                    Previous
                  </button>
                  {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => (
                    <button
                      key={pageNum}
                      onClick={() => handlePageChange(pageNum)}
                      className={`w-10 h-10 rounded-lg text-sm font-semibold transition ${
                        page === pageNum
                          ? "bg-black text-white"
                          : "border hover:bg-gray-50 text-black"
                      }`}
                    >
                      {pageNum}
                    </button>
                  ))}
                  <button
                    disabled={page === totalPages}
                    onClick={() => handlePageChange(page + 1)}
                    className="px-4 py-2 border rounded-lg text-sm font-semibold text-black disabled:opacity-40 hover:bg-gray-50 transition"
                  >
                    Next
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Filter Modal */}
        {showFilterModal && (
          <div className="fixed inset-0 z-50 bg-black bg-opacity-40 flex justify-end">
            <div className="bg-white w-80 h-full p-6 flex flex-col justify-between overflow-y-auto animate-slide-in">
              <div className="space-y-6">
                <div className="flex justify-between items-center border-b pb-4">
                  <h3 className="text-lg font-bold text-black">Filters</h3>
                  <button onClick={() => setShowFilterModal(false)} className="text-black text-xl font-bold">✕</button>
                </div>

                {/* Categories */}
                <div>
                  <h4 className="font-semibold text-black mb-3">Categories</h4>
                  <div className="flex flex-col gap-2">
                    {["all", "t-shirts", "shirts", "jeans", "shorts"].map((cat) => (
                      <button
                        key={cat}
                        onClick={() => {
                          updateParam("type", cat === "all" ? "" : cat);
                          setShowFilterModal(false);
                        }}
                        className={`text-left text-sm py-1 capitalize transition ${
                          type === cat ? "text-black font-bold" : "text-gray-500 hover:text-black"
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Price Filter */}
                <div className="border-t pt-4">
                  <h4 className="font-semibold text-black mb-3">Price Range</h4>
                  <form
                    onSubmit={(e) => {
                      handlePriceApply(e);
                      setShowFilterModal(false);
                    }}
                    className="space-y-3"
                  >
                    <div className="flex gap-2">
                      <input
                        type="number"
                        placeholder="Min"
                        value={tempMinPrice}
                        onChange={(e) => setTempMinPrice(e.target.value)}
                        className="w-full border rounded-lg p-2 text-sm text-black focus:outline-black bg-white"
                      />
                      <input
                        type="number"
                        placeholder="Max"
                        value={tempMaxPrice}
                        onChange={(e) => setTempMaxPrice(e.target.value)}
                        className="w-full border rounded-lg p-2 text-sm text-black focus:outline-black bg-white"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full bg-black text-white py-2 rounded-lg text-xs font-semibold hover:bg-gray-800 transition"
                    >
                      Apply Price
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        )}
      </ErrorBoundary>
    </div>
  );
};

export default AllProductsShop;
