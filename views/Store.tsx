
import React, { useState } from 'react';
import { STORE_PRODUCTS, VIP_TIERS } from '../constants';
import { Product, UserState } from '../types';
import { useCart } from '../state/CartContext';
import { StoreProductCard } from '../components/StoreProductCard';
import { ProductDetailsModal } from '../components/ProductDetailsModal';
import { VipPurchaseModal } from '../components/VipPurchaseModal';

const Store: React.FC<{ user: UserState, onBuyVip: (tierName: string, price: number) => void }> = ({ user, onBuyVip }) => {
  const [category, setCategory] = useState<'all' | 'merch' | 'bundle' | 'vip'>('all');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedVIP, setSelectedVIP] = useState<typeof VIP_TIERS[0] | null>(null);
  const { addItem } = useCart();

  const filtered = category === 'all' ? STORE_PRODUCTS : STORE_PRODUCTS.filter(p => p.category === category);

  const handleAddToCart = (p: Product) => {
    // Add default payment method and cost value for quick-add from store cards
    addItem({
      id: p.id,
      title: p.title,
      priceUsd: p.priceUsd,
      tickets: p.tickets,
      multiplier: `${p.multiplier}x`,
      image: p.image,
      paymentMethod: 'cash',
      costValue: p.priceUsd
    });
  };

  return (
    <div className="px-6 space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tighter italic">WP STORE</h1>
          <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">Gear up & get tickets.</p>
        </div>
        <div className="text-right pb-1">
          <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">Locked Stacks</p>
          <div className="flex items-center space-x-2 justify-end">
            <span className="text-2xl font-black text-indigo-400">{user.lockedForMerchTickets.toLocaleString()}</span>
            <i className="fas fa-ticket-alt text-indigo-500/50 text-xs"></i>
          </div>
        </div>
      </div>

      <div className="flex space-x-2 overflow-x-auto no-scrollbar py-2">
        {[
          { id: 'all', label: 'All' },
          { id: 'merch', label: 'Merch' },
          { id: 'bundle', label: 'Quick Entry' },
          { id: 'vip', label: 'VIP Membership' }
        ].map((cat) => (
          <button
            key={cat.id}
            onClick={() => setCategory(cat.id as any)}
            className={`px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all border whitespace-nowrap ${
              category === cat.id 
                ? 'bg-white text-slate-900 border-white shadow-lg shadow-white/10' 
                : 'bg-slate-900/50 text-slate-500 border-slate-800 hover:border-slate-700'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {category === 'vip' ? (
        <div className="space-y-6 pb-8">
          {VIP_TIERS.map((tier) => (
            <div key={tier.id} className="bg-slate-900 border border-slate-800 rounded-[2.5rem] p-8 text-white relative overflow-hidden shadow-2xl group transition-all hover:border-indigo-500/30">
              <div className="absolute top-0 right-0 -m-8 h-32 w-32 bg-indigo-600/10 rounded-full blur-[40px]"></div>
              <div className="relative z-10 flex flex-col space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="bg-indigo-600/20 text-indigo-400 text-[8px] font-black uppercase px-2.5 py-1 rounded-lg border border-indigo-500/20 tracking-widest mb-2 inline-block">VIP Tier</span>
                    <h3 className="text-3xl font-black italic">{tier.name}</h3>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-black text-indigo-400">${tier.price}<span className="text-[10px] text-slate-500 lowercase font-bold tracking-normal">/mo</span></p>
                  </div>
                </div>
                
                <ul className="space-y-2 py-4">
                  {tier.benefits.map((benefit, i) => (
                    <li key={i} className="flex items-start space-x-3 text-[11px] font-bold text-slate-300">
                      <i className="fas fa-check-circle text-indigo-500 mt-0.5"></i>
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>

                <button onClick={() => setSelectedVIP(tier)} className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-indigo-600/20 transition-all active:scale-95 group-hover:bg-indigo-500">
                  Select {tier.name} Plan
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 pb-4">
          {filtered.map((p) => (
            <StoreProductCard 
              key={p.id} 
              product={p} 
              onOpen={() => setSelectedProduct(p)} 
              onAdd={() => handleAddToCart(p)} 
            />
          ))}
        </div>
      )}

      <ProductDetailsModal 
        visible={!!selectedProduct} 
        onClose={() => setSelectedProduct(null)} 
        product={selectedProduct} 
        user={user}
      />
      
      <VipPurchaseModal 
        visible={!!selectedVIP}
        tierName={selectedVIP?.name || ''}
        price={`$${selectedVIP?.price || 0}/mo`}
        onClose={() => setSelectedVIP(null)}
        onConfirm={() => selectedVIP && onBuyVip(selectedVIP.name, selectedVIP.price)}
      />
    </div>
  );
};

export default Store;
