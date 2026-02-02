
import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ThemeMode, UserState } from '../types';
import { useCart, PaymentMethod } from '../state/CartContext';
import { HoldToConfirmButton } from './HoldToConfirmButton';
import { Modal } from './Modal';

const CartModal: React.FC<{ isOpen: boolean, onClose: () => void, onCheckout: (items: any[]) => void, user: UserState }> = ({ isOpen, onClose, onCheckout, user }) => {
  const { items, removeItem, setQty, totalCash, totalTokens, totalTickets, clearCart } = useCart();
  
  const canCheckout = items.length > 0 && 
    user.balance >= totalCash && 
    (user.lockedTokens + user.unlockedTokens) >= totalTokens && 
    user.lockedForMerchTickets >= totalTickets;

  const totalEntries = items.reduce((acc, item) => acc + (item.tickets * item.qty), 0);

  const getCurrencyIcon = (m: PaymentMethod) => {
    if (m === 'cash') return 'fa-dollar-sign';
    if (m === 'tokens') return 'fa-coins';
    return 'fa-ticket-alt';
  };

  const getCurrencyColor = (m: PaymentMethod) => {
    if (m === 'cash') return 'text-white';
    if (m === 'tokens') return 'text-amber-400';
    return 'text-indigo-400';
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} position="center">
      <div className="p-6 flex flex-col bg-slate-900 h-full max-h-full">
        <div className="flex justify-between items-center mb-6 shrink-0">
          <div>
            <h2 className="text-xl font-black text-white italic uppercase tracking-tighter">Your Cart</h2>
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{items.length} Items</p>
          </div>
          <button onClick={onClose} className="h-10 w-10 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 border border-slate-700 active:scale-90 transition-all">
            <i className="fas fa-times"></i>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto no-scrollbar space-y-4 mb-6">
          {items.length === 0 ? (
            <div className="py-20 text-center space-y-3">
              <i className="fas fa-shopping-basket text-slate-800 text-4xl"></i>
              <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Cart is empty</p>
            </div>
          ) : (
            items.map((item) => (
              <div key={`${item.id}-${item.paymentMethod}`} className="bg-slate-950/50 p-4 rounded-2xl border border-slate-800 flex items-center space-x-4">
                <div className="h-14 w-14 bg-slate-800 rounded-xl overflow-hidden shrink-0">
                  <img src={item.image} className="w-full h-full object-cover opacity-80" alt="" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-black text-white truncate uppercase tracking-tight">{item.title}</h4>
                  <div className="flex items-center space-x-2">
                    <i className={`fas ${getCurrencyIcon(item.paymentMethod)} text-[8px] ${getCurrencyColor(item.paymentMethod)}`}></i>
                    <span className={`text-[10px] font-bold uppercase ${getCurrencyColor(item.paymentMethod)}`}>
                      {item.paymentMethod === 'tickets' ? `${item.costValue.toLocaleString()} TIX` : 
                       item.paymentMethod === 'tokens' ? `${item.costValue} TOKENS` : 
                       `$${item.costValue.toFixed(2)}`}
                    </span>
                  </div>
                  <div className="flex items-center space-x-3 mt-1">
                    <button onClick={() => setQty(item.id, item.paymentMethod, item.qty - 1)} className="text-slate-500 hover:text-white transition-colors"><i className="fas fa-minus text-[10px]"></i></button>
                    <span className="text-xs font-black text-white">{item.qty}</span>
                    <button onClick={() => setQty(item.id, item.paymentMethod, item.qty + 1)} className="text-slate-500 hover:text-white transition-colors"><i className="fas fa-plus text-[10px]"></i></button>
                  </div>
                </div>
                <div className="text-right flex flex-col items-end justify-between self-stretch">
                  <p className="text-sm font-black text-white">
                    {item.paymentMethod === 'cash' ? `$${(item.costValue * item.qty).toFixed(2)}` : `${(item.costValue * item.qty).toLocaleString()}`}
                  </p>
                  <button onClick={() => removeItem(item.id, item.paymentMethod)} className="text-red-900/50 hover:text-red-500 transition-colors mt-auto"><i className="fas fa-trash-alt text-[10px]"></i></button>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="space-y-4 shrink-0 pt-4 border-t border-slate-800/50">
            <div className="grid grid-cols-2 gap-4 bg-slate-950/30 p-4 rounded-2xl border border-slate-800/50">
              {totalCash > 0 && (
                <div>
                  <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest">USD Total</p>
                  <p className="text-sm font-black text-white">${totalCash.toFixed(2)}</p>
                </div>
              )}
              {totalTokens > 0 && (
                <div>
                  <p className="text-[8px] font-black text-amber-500 uppercase tracking-widest">Tokens Total</p>
                  <p className="text-sm font-black text-amber-400">{totalTokens.toLocaleString()}</p>
                </div>
              )}
              {totalTickets > 0 && (
                <div>
                  <p className="text-[8px] font-black text-indigo-400 uppercase tracking-widest">Tickets Total</p>
                  <p className="text-sm font-black text-indigo-400">{totalTickets.toLocaleString()}</p>
                </div>
              )}
              {totalEntries > 0 && (
                <div>
                  <p className="text-[8px] font-black text-emerald-500 uppercase tracking-widest">New Entries</p>
                  <p className="text-sm font-black text-emerald-400">+{totalEntries.toLocaleString()}</p>
                </div>
              )}
            </div>

            <HoldToConfirmButton 
              label={!canCheckout ? 'INSUFFICIENT FUNDS' : 'HOLD TO PAY ⚡'}
              onConfirm={() => {
                onCheckout([...items]);
                clearCart();
                onClose();
              }}
              disabled={!canCheckout}
            />
          </div>
        )}
      </div>
    </Modal>
  );
};

const Layout: React.FC<{ children: React.ReactNode, themeMode?: ThemeMode, user: any, onCheckout: (items: any[]) => void }> = ({ children, themeMode = 'dark', user, onCheckout }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { count } = useCart();
  const [isCartOpen, setIsCartOpen] = useState(false);

  const navItems = [
    { path: '/', label: 'Home', icon: 'fa-home' },
    { path: '/sweepstakes', label: 'Win', icon: 'fa-trophy' },
    { path: '/store', label: 'Store', icon: 'fa-shopping-bag' },
    { path: '/settings', label: 'More', icon: 'fa-bars' },
  ];

  const themeClass = themeMode === 'light' ? 'theme-light' : themeMode === 'vibrant' ? 'theme-vibrant' : 'theme-dark';

  return (
    <div className={`flex flex-col min-h-screen max-w-md mx-auto bg-[#0f172a] shadow-2xl border-x border-slate-800 relative overflow-hidden transition-colors duration-500 ${themeClass}`}>
      <style>{`
        .theme-light { background-color: #f8fafc !important; color: #0f172a !important; }
        .theme-light .bg-slate-900 { background-color: #ffffff !important; border-color: #e2e8f0 !important; }
        .theme-light .text-white { color: #0f172a !important; }
        .theme-light .text-slate-500 { color: #64748b !important; }
        .theme-vibrant { background-color: #1e1b4b !important; color: #e0e7ff !important; }
        .theme-vibrant .bg-indigo-600 { background-color: #ec4899 !important; }
        .theme-vibrant .text-indigo-400 { color: #f472b6 !important; }
      `}</style>
      
      <div className="flex-1 overflow-y-auto no-scrollbar pb-24 relative">
        <div className="px-6 pt-6 flex justify-between items-center">
          <button onClick={() => navigate('/settings')} className="h-10 w-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 active:scale-95 transition-all">
            <i className="fas fa-user-circle text-lg"></i>
          </button>
          <button onClick={() => setIsCartOpen(true)} className="h-10 w-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 active:scale-95 transition-all relative">
            <i className="fas fa-shopping-cart text-lg"></i>
            {count > 0 && (
              <span className="absolute -top-1 -right-1 h-5 w-5 bg-indigo-600 text-white text-[10px] font-black rounded-full flex items-center justify-center border-2 border-[#0f172a] animate-in zoom-in duration-300">
                {count}
              </span>
            )}
          </button>
        </div>

        <div className="pt-4">
          {children}
        </div>
      </div>

      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-[#0f172a]/80 backdrop-blur-xl border-t border-slate-800/50 px-6 py-4 flex justify-between items-center z-50">
        {navItems.map((item) => (
          <Link 
            key={item.path} 
            to={item.path} 
            className={`flex flex-col items-center space-y-1 transition-all ${location.pathname === item.path ? 'text-indigo-400 scale-110' : 'text-slate-500 hover:text-slate-400'}`}
          >
            <i className={`fas ${item.icon} text-lg`}></i>
            <span className="text-[10px] font-black uppercase tracking-widest">{item.label}</span>
          </Link>
        ))}
      </nav>

      <CartModal isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} onCheckout={onCheckout} user={user} />
    </div>
  );
};

export default Layout;
