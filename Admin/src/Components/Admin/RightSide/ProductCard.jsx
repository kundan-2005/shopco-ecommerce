import React from 'react';
import { MdDelete, MdEdit } from "react-icons/md";

const ProductCard = (props) => {
  return (
    <div className='border border-gray-100 flex flex-col justify-between rounded-2xl p-4 bg-white shadow-sm hover:shadow transition'>
      <div>
        <figure className='aspect-square rounded-xl overflow-hidden bg-gray-50 flex justify-center items-center p-3 mb-3'>
          <img
            src={props.image}
            alt={props.name}
            onError={(e) => {
              e.target.src = "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=600&q=80";
            }}
            className='max-h-full object-contain'
          />
        </figure>
        <div>
          <h3 className='font-bold text-sm text-black line-clamp-1 mb-1'>{props.name}</h3>
          <p className="text-xs text-gray-400 capitalize mb-2">{props.brand} • {props.category}</p>
          <h3 className='text-black font-extrabold text-base mb-4'>${props.price}</h3>
        </div>
      </div>
      
      <div className='flex gap-2 border-t pt-3'>
        <button
          onClick={props.onEditClick}
          className='flex-1 flex justify-center items-center gap-1 py-1.5 border rounded-lg text-xs font-bold hover:bg-gray-50 transition'
        >
          <MdEdit /> Edit
        </button>
        <button
          onClick={props.onDeleteClick}
          className='flex-1 flex justify-center items-center gap-1 py-1.5 border border-red-100 text-red-500 hover:bg-red-50 rounded-lg text-xs font-bold transition'
        >
          <MdDelete /> Delete
        </button>
      </div>
    </div>
  );
};

export default ProductCard;
