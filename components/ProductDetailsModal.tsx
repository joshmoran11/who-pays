
import React, { useState, useEffect } from "react";
import { Product, UserState } from "../types";
import { useCart, PaymentMethod } from "../state/CartContext";
import { Modal } from "./Modal";
import { calculateMerchCosts, validatePaymentEligibility } from "../utils/merch";

export function ProductDetailsModal({
  visible,
  onClose,
  product,
  user
}: {
  visible: boolean;
  onClose: () => void;
  product: Product | null;
  user: UserState;
}) {
  const { addItem } = useCart();
  const [activeImage, setActiveImage] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');

  useEffect(() => {
    if (product) {
      setActiveImage(product.image);
      setPaymentMethod('cash');
    }
  }, [product]);

  if (!product) return null;

  const costs = calculateMerchCosts(product.priceUsd);

  const getCostDisplay = () => {
    if (paymentMethod === 'cash') return `$${product.priceUsd.toFixed(2)}`;
    if (paymentMethod === 'tokens') return `${costs.tokenCost} TOKENS`;
    if (paymentMethod === 'tickets') return `${costs.ticketCost.toLocaleString()} TICKETS`;
    return '';
  };

  const getCostValue = () => {
    if (paymentMethod === 'cash') return product.priceUsd;
    if (paymentMethod === 'tokens') return costs.tokenCost;
    if (paymentMethod === 'tickets') return costs.ticketCost;
    return 0;
  };

  const currentCostValue = getCostValue();
  
  // Logic adjustment: Tokens redemption strictly uses unlocked tokens.
  const userBalanceForMethod = paymentMethod === 'tickets' 
    ? user.lockedForMerchTickets 
    : (paymentMethod === 'tokens' ? user.unlockedTokens : user.balance);

  const eligibility = validatePaymentEligibility(product, paymentMethod, userBalanceForMethod, currentCostValue);

  return (
    <Modal isOpen={visible} onClose={onClose}>
        {/* Sticky Header */}
        <div className="px-8 py-6 flex justify-between items-center bg-slate-900 border-b border-slate-800/50 shrink-0">
          <div>
            <h2 className="text-xl font-black text-white italic uppercase tracking-tight truncate max-w-[200px]">
              {product.title}
            </h2>
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
              {product.category}
            </p>
          </div>
          <button
            onClick={onClose}
            className="h-10 w-10 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 border border-slate-700 active:scale-90 transition-all"
          >
            <i className="fas fa-times"></i>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto no-scrollbar bg-slate-900">
          {/* Hero Image Section */}
          <div className="relative h-64 bg-slate-950 shrink-0">
            <img
              src={activeImage || product.image}
              className="w-full h-full object-contain opacity-90 p-4"
              alt={product.title}
            />
            {paymentMethod === 'cash' && (
              <div className="absolute top-4 right-4 flex flex-col items-end space-y-2">
                <div className="bg-indigo-600 text-white text-[10px] font-black px-3 py-1.5 rounded-xl border border-indigo-400/30 shadow-xl">
                  +{product.tickets.toLocaleString()} TICKETS
                </div>
                <div className="bg-white text-slate-900 text-[10px] font-black px-3 py-1.5 rounded-xl shadow-xl">
                  {product.multiplier}X MULTIPLIER
                </div>
              </div>
            )}
          </div>

          <div className="p-8 space-y-6">
            {/* Payment Method Selector (Only for Merch) */}
            {product.category === 'merch' && (
              <div className="space-y-3">
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Select Payment Method</p>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'cash', label: 'Cash', icon: 'fa-dollar-sign' },
                    { id: 'tokens', label: 'Tokens', icon: 'fa-coins' },
                    { id: 'tickets', label: 'Tickets', icon: 'fa-ticket-alt' }
                  ].map((m) => (
                    <button
                      key={m.id}
                      onClick={() => setPaymentMethod(m.id as PaymentMethod)}
                      className={`flex flex-col items-center justify-center py-3 rounded-xl border transition-all ${
                        paymentMethod === m.id 
                          ? 'bg-indigo-600 border-indigo-500 text-white' 
                          : 'bg-slate-950/40 border-slate-800 text-slate-500'
                      }`}
                    >
                      <i className={`fas ${m.icon} text-xs mb-1`}></i>
                      <span className="text-[8px] font-black uppercase tracking-widest">{m.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-end justify-between border-b border-slate-800 pb-6">
              <div>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">
                  {paymentMethod === 'cash' ? 'Store Price' : 'Redemption Cost'}
                </p>
                <span className="text-2xl font-black text-indigo-400 tracking-tighter uppercase">
                  {getCostDisplay()}
                </span>
              </div>
              {paymentMethod === 'cash' && (
                <div className="text-right">
                  <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">
                    Bonus Entries
                  </p>
                  <p className="text-lg font-black text-white">
                    +{product.tickets.toLocaleString()}
                  </p>
                </div>
              )}
            </div>

            <div className="space-y-4">
              {!eligibility.eligible && (
                <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-xl flex items-center space-x-3">
                  <i className="fas fa-exclamation-triangle text-red-500 text-xs"></i>
                  <p className="text-[10px] font-black text-red-400 uppercase tracking-widest leading-relaxed">
                    {eligibility.error}
                  </p>
                </div>
              )}
              
              <p className="text-slate-300 text-sm font-bold leading-relaxed">
                {product.description}
              </p>

              {!!product.bullets?.length && (
                <div className="space-y-3 bg-slate-800/20 p-5 rounded-2xl border border-slate-800/50">
                  {product.bullets.map((b, i) => (
                    <div
                      key={i}
                      className="flex items-center space-x-3 text-[10px] font-black text-slate-400 uppercase tracking-widest"
                    >
                      <div className="h-1.5 w-1.5 bg-indigo-500 rounded-full shadow-[0_0_8px_rgba(99,102,241,0.5)]"></div>
                      <span>{b}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer CTA */}
        <div className="px-8 py-6 bg-slate-900 border-t border-slate-800 shrink-0">
          <button
            disabled={!eligibility.eligible}
            onClick={() => {
              addItem({
                id: product.id,
                title: product.title,
                priceUsd: product.priceUsd,
                tickets: paymentMethod === 'cash' ? product.tickets : 0,
                multiplier: `${product.multiplier}x`,
                image: product.image,
                paymentMethod: paymentMethod,
                costValue: currentCostValue
              });
              onClose();
            }}
            className={`w-full py-5 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl transition-all flex items-center justify-center space-x-3 ${
              !eligibility.eligible 
                ? 'bg-slate-800 text-slate-600 cursor-not-allowed border border-slate-700' 
                : 'bg-indigo-600 text-white shadow-indigo-600/30 active:scale-95 hover:bg-indigo-500'
            }`}
          >
            <i className="fas fa-shopping-cart"></i>
            <span>Add to Cart</span>
          </button>
        </div>
    </Modal>
  );
}
