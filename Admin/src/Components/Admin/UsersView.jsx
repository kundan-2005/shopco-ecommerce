import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import { FaTrash, FaUserShield, FaUser, FaSearch } from 'react-icons/fa';

const UsersView = () => {
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const res = await axios.get('http://localhost:3000/auth');
      setUsers(res.data);
    } catch (e) {
      console.error(e);
      Swal.fire({ icon: 'error', text: 'Failed to load users list.' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleDeleteUser = async (userId, userEmail, userRole) => {
    // Prevent self-deletion or deleting other admins (just to be safe)
    if (userRole === 'ADMIN') {
      Swal.fire({
        icon: 'error',
        title: 'Action Not Allowed',
        text: 'Admin accounts cannot be deleted from this panel.'
      });
      return;
    }

    const result = await Swal.fire({
      title: 'Are you sure?',
      text: `You are about to delete user: ${userEmail}. This action cannot be undone!`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#000000',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, delete user!'
    });

    if (result.isConfirmed) {
      try {
        await axios.delete(`http://localhost:3000/auth/${userId}`);
        Swal.fire({
          icon: 'success',
          title: 'Deleted!',
          text: 'User has been deleted.',
          timer: 1500
        });
        fetchUsers();
      } catch (e) {
        console.error(e);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: e.response?.data?.message || 'Failed to delete user.'
        });
      }
    }
  };

  // Filter users based on search term (username or email)
  const filteredUsers = users.filter((user) => {
    const term = searchTerm.toLowerCase();
    return (
      user.Username?.toLowerCase().includes(term) ||
      user.email?.toLowerCase().includes(term)
    );
  });

  // Calculate user stats
  const totalUsers = users.length;
  const adminCount = users.filter(u => u.role === 'ADMIN').length;
  const customerCount = totalUsers - adminCount;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center border-b pb-4 gap-4">
        <div>
          <h2 className="text-2xl font-black text-black">Manage Users</h2>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">User Registry & Access Control</p>
        </div>
        <div className="relative">
          <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search users..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="border border-gray-200 pl-10 pr-4 py-2 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-black w-full sm:w-64 bg-white text-black"
          />
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-gray-100 p-5 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="p-3 bg-gray-50 rounded-xl text-black">
            <FaUser className="text-xl" />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase">Total Users</p>
            <p className="text-2xl font-black text-black">{totalUsers}</p>
          </div>
        </div>
        <div className="bg-white border border-gray-100 p-5 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="p-3 bg-black text-white rounded-xl">
            <FaUserShield className="text-xl" />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase">Admins</p>
            <p className="text-2xl font-black text-black">{adminCount}</p>
          </div>
        </div>
        <div className="bg-white border border-gray-100 p-5 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="p-3 bg-gray-50 rounded-xl text-black">
            <FaUser className="text-xl text-gray-500" />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase">Customers</p>
            <p className="text-2xl font-black text-black">{customerCount}</p>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-20 text-gray-500 font-semibold">Loading users...</div>
      ) : filteredUsers.length > 0 ? (
        <div className="overflow-x-auto border border-gray-200 rounded-2xl bg-white shadow-sm">
          <table className="min-w-full text-xs sm:text-sm text-center border-collapse">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="py-3.5 px-4 text-gray-500 font-semibold">ROLE</th>
                <th className="py-3.5 px-4 text-gray-500 font-semibold">USERNAME</th>
                <th className="py-3.5 px-4 text-gray-500 font-semibold">EMAIL</th>
                <th className="py-3.5 px-4 text-gray-500 font-semibold">USER ID</th>
                <th className="py-3.5 px-4 text-gray-500 font-semibold">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredUsers.map((user) => (
                <tr key={user._id} className="hover:bg-gray-50 transition">
                  <td className="py-3.5 px-4">
                    {user.role === 'ADMIN' ? (
                      <span className="inline-flex items-center gap-1 text-black bg-gray-100 px-2.5 py-0.5 rounded-full font-extrabold uppercase text-[10px] tracking-wider">
                        <FaUserShield /> Admin
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-gray-500 bg-gray-50 px-2.5 py-0.5 rounded-full font-bold uppercase text-[10px] tracking-wider">
                        <FaUser /> Customer
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 font-bold text-black">{user.Username}</td>
                  <td className="py-3.5 px-4 text-gray-600 font-medium">{user.email}</td>
                  <td className="py-3.5 px-4 text-xs font-mono text-gray-400 select-all">{user._id}</td>
                  <td className="py-3.5 px-4">
                    {user.role === 'ADMIN' ? (
                      <span className="text-gray-400 text-xs font-bold italic">Protected</span>
                    ) : (
                      <button
                        onClick={() => handleDeleteUser(user._id, user.email, user.role)}
                        className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-xl transition"
                        title="Delete User"
                      >
                        <FaTrash />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="text-center py-20 border border-dashed rounded-2xl bg-white">
          <p className="text-gray-500 font-medium">No users matched your search criteria.</p>
        </div>
      )}
    </div>
  );
};

export default UsersView;
