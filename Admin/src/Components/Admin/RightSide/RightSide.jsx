import React, { useState, useEffect } from 'react';
import { FiSearch, FiPlus } from 'react-icons/fi';
import ProductCard from './ProductCard';
import axios from "axios";
import Swal from 'sweetalert2';
import Modal from '../Modal';

const RightSide = () => {
  const [productApi, setProductApi] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Modal form states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingId, setEditingId] = useState(null);

  // Form Fields
  const [productName, setProductName] = useState('');
  const [price, setPrice] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [additionalImages, setAdditionalImages] = useState('');
  const [category, setCategory] = useState('t-shirts');
  const [description, setDescription] = useState('');
  const [brand, setBrand] = useState('');
  const [keywords, setKeywords] = useState('');
  const [stockStatus, setStockStatus] = useState('10');
  const [specifications, setSpecifications] = useState('');

  // Image Uploading to Cloudinary
  const [isUploading, setIsUploading] = useState(false);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsUploading(true);
    let cloudName = "dmpwebopc";
    let unsignedUploadPreset = "ugiqcl22";
    let url = `https://api.cloudinary.com/v1_1/${cloudName}/upload`;
    
    let fd = new FormData();
    fd.append("file", file);
    fd.append("upload_preset", unsignedUploadPreset);

    fetch(url, {
      method: "POST",
      body: fd,
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.secure_url) {
          setImageUrl(data.secure_url);
          toast.success("Image uploaded successfully! 📸");
        } else {
          Swal.fire({ icon: 'error', text: 'Cloudinary upload failed' });
        }
      })
      .catch((err) => {
        console.error(err);
        Swal.fire({ icon: 'error', text: 'Error uploading image' });
      })
      .finally(() => {
        setIsUploading(false);
      });
  };

  const gettingProducts = async () => {
    setIsLoading(true);
    try {
      let response = await axios.get("http://localhost:3000/products");
      setProductApi(response.data);
    } catch (e) {
      console.log(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    gettingProducts();
  }, []);

  const openAddModal = () => {
    setIsEditMode(false);
    setEditingId(null);
    setProductName('');
    setPrice('');
    setImageUrl('');
    setAdditionalImages('');
    setCategory('t-shirts');
    setDescription('');
    setBrand('');
    setKeywords('');
    setStockStatus('10');
    setSpecifications('');
    setIsModalOpen(true);
  };

  const openEditModal = (prod) => {
    setIsEditMode(true);
    setEditingId(prod._id);
    setProductName(prod.ProductName);
    setPrice(prod.Price.toString());
    setImageUrl(prod.Image);
    setAdditionalImages(prod.Images ? prod.Images.join(', ') : '');
    setCategory(prod.type || 't-shirts');
    setDescription(prod.Description || '');
    setBrand(prod.Brand || '');
    setKeywords(prod.Keywords ? prod.Keywords.join(', ') : '');
    setStockStatus(prod.StockStatus !== undefined ? prod.StockStatus.toString() : '10');
    
    // Parse specs object back to key-value string format for easy editing
    let specStr = '';
    if (prod.Specifications) {
      const specsObj = prod.Specifications instanceof Map 
        ? Object.fromEntries(prod.Specifications) 
        : prod.Specifications;
      specStr = Object.entries(specsObj).map(([k, v]) => `${k}: ${v}`).join('\n');
    }
    setSpecifications(specStr);
    setIsModalOpen(true);
  };

  const handleDelete = (id) => {
    Swal.fire({
      title: 'Are you sure?',
      text: "You won't be able to revert this product deletion!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#000000',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, delete it!'
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await axios.delete(`http://localhost:3000/products/${id}`);
          Swal.fire('Deleted!', 'Product has been deleted.', 'success');
          gettingProducts();
        } catch (e) {
          Swal.fire('Failed!', 'Error deleting product.', 'error');
        }
      }
    });
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!productName || !price || !imageUrl) {
      Swal.fire({ icon: 'warning', text: 'Name, Price, and Main Image are required.' });
      return;
    }

    // Format specifications
    let specsObj = {};
    if (specifications.trim()) {
      specifications.split('\n').forEach(line => {
        const parts = line.split(':');
        if (parts.length >= 2) {
          specsObj[parts[0].trim()] = parts[1].trim();
        }
      });
    }

    const postData = {
      productName,
      Price: Number(price),
      Image: imageUrl,
      Images: additionalImages.split(',').map(img => img.trim()).filter(Boolean),
      type: category,
      Description: description,
      Brand: brand,
      Keywords: keywords.split(',').map(k => k.trim()).filter(Boolean),
      StockStatus: Number(stockStatus),
      Specifications: specsObj
    };

    try {
      if (isEditMode) {
        await axios.put(`http://localhost:3000/products/${editingId}`, postData);
        Swal.fire({ icon: 'success', title: 'Product updated successfully!', timer: 1500 });
      } else {
        await axios.post("http://localhost:3000/products", postData);
        Swal.fire({ icon: 'success', title: 'Product added successfully!', timer: 1500 });
      }
      setIsModalOpen(false);
      gettingProducts();
    } catch (err) {
      console.error(err);
      Swal.fire({
        icon: 'error',
        title: 'Operation Failed',
        text: err.response?.data?.message || 'Something went wrong saving the product.'
      });
    }
  };

  const filteredProducts = productApi.filter(p =>
    p.ProductName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (p.Brand && p.Brand.toLowerCase().includes(searchQuery.toLowerCase())) ||
    p.type.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Search and Add Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="flex items-center bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 w-full max-w-md shadow-sm">
          <FiSearch className="text-gray-400 text-xl mr-2" />
          <input
            type="text"
            placeholder="Search products by name, brand, or category..."
            className="outline-none w-full text-gray-700 placeholder-gray-400 bg-transparent text-sm"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <button
          onClick={openAddModal}
          className="w-full sm:w-auto bg-black text-white hover:bg-gray-800 font-bold px-6 py-2.5 rounded-xl transition flex items-center justify-center gap-2 text-sm shadow-sm"
        >
          <FiPlus className="text-lg" /> Add Product
        </button>
      </div>

      {/* Products list heading */}
      <div className="flex justify-between items-center border-b pb-4">
        <h2 className="text-2xl font-black text-black">Manage Products</h2>
        <span className="text-xs font-bold text-gray-500">{filteredProducts.length} Products Found</span>
      </div>

      {/* Grid List */}
      {isLoading ? (
        <div className="text-center py-20 text-gray-500 font-semibold">Loading products...</div>
      ) : filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product._id}
              id={product._id}
              image={product.Image}
              name={product.ProductName}
              price={product.Price.toFixed(2)}
              brand={product.Brand || "Brand"}
              category={product.type}
              onEditClick={() => openEditModal(product)}
              onDeleteClick={() => handleDelete(product._id)}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 border border-dashed rounded-2xl">
          <p className="text-gray-500 font-medium">No products found.</p>
        </div>
      )}

      {/* Add / Edit Product Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={isEditMode ? "Edit Product Details" : "Add New Product"}
      >
        <form onSubmit={handleFormSubmit} className="space-y-4 max-h-[80vh] overflow-y-auto pr-1">
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Product Name *</label>
            <input
              type="text"
              placeholder="e.g. Vintage Denim Shirt"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              className="w-full border border-gray-200 p-2.5 rounded-xl focus:outline-none focus:ring-1 focus:ring-black bg-white text-black text-sm"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Price ($) *</label>
              <input
                type="number"
                step="0.01"
                placeholder="29.99"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full border border-gray-200 p-2.5 rounded-xl focus:outline-none focus:ring-1 focus:ring-black bg-white text-black text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Stock Quantity</label>
              <input
                type="number"
                value={stockStatus}
                onChange={(e) => setStockStatus(e.target.value)}
                className="w-full border border-gray-200 p-2.5 rounded-xl focus:outline-none focus:ring-1 focus:ring-black bg-white text-black text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full border border-gray-200 p-2.5 rounded-xl focus:outline-none focus:ring-1 focus:ring-black bg-white text-black text-sm"
              >
                <option value="t-shirts">T-shirts</option>
                <option value="shirts">Shirts</option>
                <option value="jeans">Jeans</option>
                <option value="shorts">Shorts</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Brand Name</label>
              <input
                type="text"
                placeholder="e.g. Nike"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="w-full border border-gray-200 p-2.5 rounded-xl focus:outline-none focus:ring-1 focus:ring-black bg-white text-black text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Main Image URL *</label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="https://example.com/image.jpg"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="w-full border border-gray-200 p-2.5 rounded-xl focus:outline-none focus:ring-1 focus:ring-black bg-white text-black text-sm"
                required
              />
              <label className="bg-gray-100 hover:bg-gray-200 border text-black font-bold px-4 py-2.5 rounded-xl cursor-pointer text-xs flex items-center shrink-0">
                {isUploading ? "Uploading..." : "Upload File"}
                <input type="file" onChange={handleImageUpload} className="hidden" accept="image/*" disabled={isUploading} />
              </label>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Additional Image URLs (comma-separated)</label>
            <input
              type="text"
              placeholder="url1.jpg, url2.jpg"
              value={additionalImages}
              onChange={(e) => setAdditionalImages(e.target.value)}
              className="w-full border border-gray-200 p-2.5 rounded-xl focus:outline-none focus:ring-1 focus:ring-black bg-white text-black text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Keywords (comma-separated for search optimization)</label>
            <input
              type="text"
              placeholder="denim, blue, summer, cotton"
              value={keywords}
              onChange={(e) => setKeywords(e.target.value)}
              className="w-full border border-gray-200 p-2.5 rounded-xl focus:outline-none focus:ring-1 focus:ring-black bg-white text-black text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Product Description</label>
            <textarea
              rows="3"
              placeholder="Brief description of the product..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full border border-gray-200 p-2.5 rounded-xl focus:outline-none focus:ring-1 focus:ring-black bg-white text-black text-sm resize-none"
            ></textarea>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Specifications (Format - Key: Value, one per line)</label>
            <textarea
              rows="3"
              placeholder="Material: 100% Cotton&#10;Color: Navy Blue&#10;Fit: Regular Fit"
              value={specifications}
              onChange={(e) => setSpecifications(e.target.value)}
              className="w-full border border-gray-200 p-2.5 rounded-xl focus:outline-none focus:ring-1 focus:ring-black bg-white text-black text-sm resize-none"
            ></textarea>
          </div>

          <button
            type="submit"
            className="w-full bg-black text-white hover:bg-gray-800 font-bold py-3 rounded-xl transition shadow text-sm mt-4"
          >
            {isEditMode ? "Save Changes" : "Create Product"}
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default RightSide;
