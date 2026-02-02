
import React from "react";
import { Product } from "../types";

export function StoreProductCard({
  product,
  onOpen,
  onAdd,
}: {
  product: Product;
  onOpen: () => void;
  onAdd: () => void;
}) {
  return (
    <div 
      onClick={onOpen}
      className="bg-slate-900/50 rounded-[2rem] border border-slate-800 p-4 shadow-sm group hover:border-indigo-600/30 transition-all backdrop-blur-sm relative cursor-pointer"
    >
      <div className="relative aspect-square rounded-2xl overflow-hidden mb-4 bg-slate-800 border border-slate-700/50">
        <img 
          src={product.image} 
          alt={product.title} 
          className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-700 opacity-80 group-hover:opacity-100" 
        />
        <div className="absolute top-2 right-2 bg-indigo-600 text-white text-[8px] font-black px-2 py-1 rounded-lg border border-indigo-400/30 backdrop-blur-md shadow-lg">
          +{product.tickets.toLocaleString()} TIX
        </div>
      </div>

      <div className="space-y-1 pr-8">
        <h4 className="font-black text-slate-200 text-xs uppercase tracking-wide truncate">{product.title}</h4>
        
        <div className="flex flex-col">
          <span className="text-indigo-400 font-black text-lg tracking-tighter">${product.priceUsd.toFixed(2)}</span>
          <div className="bg-slate-800/50 self-start px-2 py-0.5 rounded-md border border-slate-700/50 mt-1">
            <p className="text-[7px] font-black text-slate-500 uppercase tracking-widest leading-none">
              {product.multiplier}x Multiplier
            </p>
          </div>
        </div>

        <p className="text-[9px] text-slate-500 font-bold uppercase truncate mt-2">{product.description}</p>
      </div>

      <button 
        onClick={(e) => {
          e.stopPropagation();
          onAdd();
        }}
        className="absolute bottom-4 right-4 h-10 w-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-400 hover:bg-indigo-600 hover:text-white hover:border-indigo-500 transition-all active:scale-90"
      >
        <i className="fas fa-plus text-xs"></i>
      </button>
    </div>
  );
}
