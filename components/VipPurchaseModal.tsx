
import React from "react";
import { HoldToConfirmButton } from "./HoldToConfirmButton";
import { Modal } from "./Modal";

export function VipPurchaseModal({
  visible,
  tierName,
  price,
  onClose,
  onConfirm,
}: {
  visible: boolean;
  tierName: string;
  price: string;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <Modal isOpen={visible} onClose={onClose}>
      <div className="bg-slate-900 p-8 space-y-8 flex flex-col">
        <div className="flex justify-between items-center">
          <div>
            <p className="text-indigo-400 text-[10px] font-black uppercase tracking-[0.3em] italic mb-1">MEMBERSHIP CONFIRMATION</p>
            <h2 className="text-3xl font-black text-white italic uppercase tracking-tighter leading-none">{tierName}</h2>
          </div>
          <button 
            onClick={onClose} 
            className="h-10 w-10 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 border border-slate-700 active:scale-90 transition-all"
          >
            <i className="fas fa-times"></i>
          </button>
        </div>
        
        <div className="bg-slate-800/50 p-6 rounded-[2rem] text-center border border-slate-700/50 relative overflow-hidden group">
          <div className="absolute top-0 right-0 -m-4 h-24 w-24 bg-indigo-600/10 rounded-full blur-2xl group-hover:bg-indigo-600/20 transition-all"></div>
          <p className="text-4xl font-black text-white tracking-tighter drop-shadow-sm">
            {price}
          </p>
          <p className="text-[10px] font-black text-indigo-400/80 uppercase tracking-widest mt-2">CANCEL ANYTIME</p>
        </div>

        <div className="space-y-4">
          <div className="flex items-start space-x-3 bg-slate-950/50 p-4 rounded-2xl border border-slate-800/80 border-dashed">
            <i className="fas fa-info-circle text-slate-600 mt-0.5"></i>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider leading-relaxed">
              Subscriptions renew on the first of every month so you never miss a giveaway! Bonus tickets are credited instantly.
            </p>
          </div>

          <div className="pt-2">
            <HoldToConfirmButton 
              label="Hold to confirm purchase ⚡" 
              onConfirm={() => {
                onConfirm();
                onClose();
              }} 
            />
          </div>

          <button 
            onClick={onClose} 
            className="w-full py-4 text-slate-500 hover:text-slate-300 font-black text-[10px] uppercase tracking-widest transition-colors"
          >
            Go Back
          </button>
        </div>
      </div>
    </Modal>
  );
}
