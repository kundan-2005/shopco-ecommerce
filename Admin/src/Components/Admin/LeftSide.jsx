import React from 'react';
import { FaTruck, FaShoppingCart, FaUsers } from "react-icons/fa";

const LeftSide = ({ activeTab, setActiveTab }) => {
  const tabs = [
    { id: 'products', name: 'Products', icon: <FaTruck className='text-[18px]' /> },
    { id: 'orders', name: 'Orders', icon: <FaShoppingCart className='text-[18px]' /> },
    { id: 'users', name: 'Users', icon: <FaUsers className='text-[18px]' /> }
  ];

  return (
    <aside className="col-span-12 md:col-span-2">
      <div className="flex md:flex-col gap-2 md:gap-4 border-b md:border-b-0 md:border-r pb-4 md:pb-0 md:pr-4">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-bold tracking-tight transition text-left w-full ${
              activeTab === tab.id
                ? "bg-black text-white"
                : "text-gray-400 hover:text-black hover:bg-gray-50"
            }`}
          >
            {tab.icon}
            <span>{tab.name}</span>
          </button>
        ))}
      </div>
    </aside>
  );
};

export default LeftSide;
