import React, { useEffect, useState } from "react";
import { FaEdit } from "react-icons/fa";
import { useForm } from "react-hook-form";
import { ToastContainer, toast, Bounce } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import apiClient from "../lib/apiClient";

const ModalForm = () => {
  const [user, setUser] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm();
  
  const toggleModal = () => setIsOpen(!isOpen);
  const closeModal = () => setIsOpen(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (localStorage.getItem("token")) {
          const response = await apiClient.get("/auth/me");
          setUser(response.data);
          setValue("username", response.data.Username);
        }
      } catch (err) {
        console.error("Error loading modal profile details", err);
      }
    };
    if (isOpen) {
      fetchData();
    }
  }, [isOpen, setValue]);

  const onSubmit = async (data) => {
    try {
      const response = await apiClient.put(`/auth/me`, {
        username: data.username,
        password: data.password || undefined // Only update password if user entered one
      });
      
      closeModal();
      toast.success("Account details updated! 💖");
      
      // Update saved username in localStorage
      localStorage.setItem("username", response.data.Username);

      setTimeout(() => {
        window.location.reload();
      }, 1000);
    } catch (e) {
      console.error(e);
      toast.error(e.response?.data?.message || "Failed to update profile");
    }
  };

  return (
    <div>
      {/* Modal Toggle Button */}
      <button onClick={toggleModal} type="button" className="text-gray-500 hover:text-black">
        <FaEdit className="text-[18px] transition" />
      </button>

      {/* Main Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-center items-center bg-black bg-opacity-40 backdrop-blur-sm">
          <div className="relative p-4 w-full max-w-md max-h-full">
            {/* Modal content */}
            <div className="relative rounded-2xl shadow-lg bg-white border border-gray-100 p-6 space-y-4">
              {/* Modal header */}
              <div className="flex items-center justify-between border-b pb-3">
                <h3 className="text-xl font-black text-black">
                  Edit Profile
                </h3>
                <button
                  onClick={closeModal}
                  type="button"
                  className="text-gray-400 hover:text-black text-lg font-bold"
                >
                  ✕
                </button>
              </div>

              {/* Modal body */}
              <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">
                    Your Name
                  </label>
                  <input
                    type="text"
                    id="username"
                    className="w-full border border-gray-200 p-3 rounded-xl focus:outline-none focus:ring-1 focus:ring-black bg-white text-black"
                    {...register("username", {
                      required: { value: true, message: "Name is required" },
                      minLength: { value: 3, message: "Min length is 3 characters" },
                    })}
                  />
                  {errors.username && (
                    <div className="text-red-700 text-xs mt-1">
                      {errors.username.message}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">
                    New Password (leave empty to keep current)
                  </label>
                  <div className="flex justify-between border border-gray-200 p-3 rounded-xl focus-within:ring-1 focus-within:ring-black bg-white">
                    <input
                      type={showPassword ? "text" : "password"}
                      id="password"
                      placeholder="••••••••"
                      {...register("password", {
                        minLength: {
                          value: 8,
                          message: "Password must be at least 8 characters",
                        },
                        pattern: {
                          value: /^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])/,
                          message:
                            "Include 1 uppercase, 1 number, and 1 special character",
                        },
                      })}
                      className="w-full outline-none bg-transparent text-sm text-black"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="text-gray-400 hover:text-black ml-2"
                    >
                      {showPassword ? "🙈" : "👁️"}
                    </button>
                  </div>

                  {errors.password && (
                    <div className="text-red-700 text-xs mt-1">
                      {errors.password.message}
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  className="w-full bg-black text-white hover:bg-gray-800 font-bold py-3 rounded-xl transition shadow"
                >
                  Save Changes
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ModalForm;
