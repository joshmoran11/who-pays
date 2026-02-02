
import React, { useState, useEffect } from 'react';
import { UserState, EligiblePurchase } from '../types';
import { formatShortDate } from '../utils/time';
import { getLuckyAdvice } from '../services/gemini';
import { HoldToConfirmButton } from '../components/HoldToConfirmButton';
import { Modal } from '../components/Modal';

const AddCashModal: React.FC<{ 
  onClose: () => void, 
  onConfirm: (amount: number) => void 
}> = ({ onClose, onConfirm }) => {
  const [amount, setAmount] = useState('');
  const numAmount = parseFloat(amount) || 0;
  const isTooLow = amount !== '' && numAmount < 10;
  const canConfirm = numAmount >= 10;

  return (
    <Modal isOpen={true} onClose={onClose}>
      <div className="p-8 space-y-6 bg-slate-900">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-black text-white italic uppercase tracking-tight">Add Cash</h2>
          <button onClick={onClose} className="h-8 w-8 rounded-full bg-slate-800 flex items-center justify-center border border-slate-700 active:scale-90 transition-all">
            <i className="fas fa-times text-slate-400"></i>
          </button>
        </div>
        <div className="space-y-4">
          <div className="bg-slate-950 border border-slate-800 rounded-2xl py-6 px-8 flex flex-col items-center">
            <div className="flex items-center w-full">
              <span className="text-2xl font-black text-slate-500 mr-2">$</span>
              <input 
                type="number" 
                value={amount} 
                onChange={e => setAmount(e.target.value)} 
                placeholder="0.00" 
                className="bg-transparent text-3xl font-black text-white w-full focus:outline-none placeholder:text-slate-800 tracking-tighter"
                autoFocus
              />
            </div>
          </div>
          
          {isTooLow && (
            <p className="text-red-400 text-[10px] font-black uppercase tracking-widest text-center animate-pulse">
              Minimum deposit is $10.00
            </p>
          )}

          <div className="pt-2">
            <HoldToConfirmButton 
              label={!canConfirm ? 'ENTER AMOUNT' : 'HOLD TO CONFIRM ⚡'}
              onConfirm={() => {
                onConfirm(numAmount);
                onClose();
              }}
              disabled={!canConfirm}
            />
          </div>
        </div>
      </div>
    </Modal>
  );
};

const WithdrawModal: React.FC<{ 
  balance: number, 
  onClose: () => void, 
  onConfirm: (amount: number) => void 
}> = ({ balance, onClose, onConfirm }) => {
  const [amount, setAmount] = useState('');
  const numAmount = parseFloat(amount) || 0;
  const canWithdraw = numAmount > 0 && numAmount <= balance;

  return (
    <Modal isOpen={true} onClose={onClose}>
      <div className="p-8 space-y-6 bg-slate-900">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-black text-white italic uppercase tracking-tight">Withdraw</h2>
          <button onClick={onClose} className="h-8 w-8 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 border border-slate-700 active:scale-90 transition-all">
            <i className="fas fa-times text-slate-400"></i>
          </button>
        </div>
        <div className="space-y-4">
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest text-center">Available: ${balance.toFixed(2)}</p>
          <div className="bg-slate-950 border border-slate-800 rounded-2xl py-6 px-8 flex items-center">
            <span className="text-2xl font-black text-slate-500 mr-2">$</span>
            <input 
              type="number" 
              value={amount} 
              onChange={e => setAmount(e.target.value)} 
              placeholder="0.00" 
              className="bg-transparent text-3xl font-black text-white w-full focus:outline-none placeholder:text-slate-800 tracking-tighter"
              autoFocus
            />
          </div>

          <div className="pt-2">
            <HoldToConfirmButton 
              label={!canWithdraw ? 'INVALID AMOUNT' : 'HOLD TO WITHDRAW ⚡'}
              onConfirm={() => {
                onConfirm(numAmount);
                onClose();
              }}
              disabled={!canWithdraw}
              className="bg-slate-800"
            />
          </div>
        </div>
      </div>
    </Modal>
  );
};

const BuyTicketsModal: React.FC<{ 
  purchase: EligiblePurchase, 
  onClose: () => void, 
  onConfirm: (p: EligiblePurchase, outcome: 'tokens' | 'tickets') => void,
  userBalance: number 
}> = ({ purchase, onClose, onConfirm, userBalance }) => {
  const [isSuccess, setIsSuccess] = useState(false);
  const [outcome, setOutcome] = useState<'tokens' | 'tickets' | null>(null);
  const [paymentType, setPaymentType] = useState<'wallet' | 'tokens'>('wallet');

  const { actionCost, baseTickets } = purchase;
  const bonusAmount = actionCost * 2;
  const canAfford = userBalance >= actionCost;

  const handleHoldConfirm = () => {
    const roll = Math.floor(Math.random() * 100);
    const newOutcome = roll < 45 ? 'tokens' : 'tickets';
    setOutcome(newOutcome);
    setIsSuccess(true);
  };

  return (
    <Modal isOpen={true} onClose={onClose}>
      <div className="relative overflow-hidden h-full flex flex-col bg-slate-900">
        {/* Success Overlay View (Must also stay crisp) */}
        {isSuccess && outcome && (
          <div className="absolute inset-0 z-20 bg-slate-900 flex flex-col items-center justify-center p-8 space-y-6 animate-in fade-in duration-500">
            <div className="text-center space-y-2 mb-4">
              <p className="text-indigo-400 font-black text-[10px] uppercase tracking-[0.3em] italic">WHO PAYS REWARD</p>
              <h3 className="text-4xl font-black text-white tracking-tighter uppercase italic leading-none">
                {outcome === 'tokens' ? 'TOKEN DROP!' : 'JACKPOT!'}
              </h3>
            </div>

            <div className="w-full space-y-3">
              <div className="bg-slate-800/40 border border-slate-700/50 p-4 rounded-2xl flex items-center justify-between opacity-60">
                 <div className="flex items-center space-x-3">
                   <div className="h-8 w-8 bg-slate-700 rounded-lg flex items-center justify-center text-slate-400">
                     <i className="fas fa-bolt text-xs"></i>
                   </div>
                   <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Base Entry</span>
                 </div>
                 <span className="text-sm font-black text-slate-400">+{baseTickets} TIX</span>
              </div>

              <div className="bg-slate-800 border-2 border-indigo-500/50 p-6 rounded-2xl flex items-center justify-between animate-in zoom-in-90 duration-700 delay-300 shadow-[0_0_30px_rgba(99,102,241,0.2)]">
                <div className="flex items-center space-x-4">
                  <div className="h-14 w-14 bg-indigo-500/10 rounded-xl flex items-center justify-center text-indigo-400 border border-indigo-500/20 shadow-[0_0_15px_rgba(99,102,241,0.1)]">
                    <i className={`fas ${outcome === 'tokens' ? 'fa-coins' : 'fa-ticket-alt'} text-2xl`}></i>
                  </div>
                  <div>
                    <p className="text-2xl font-black text-white tracking-tighter leading-none">+{bonusAmount}</p>
                    <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mt-1">
                      {outcome === 'tokens' ? 'TOKENS (LOCKED)' : 'BONUS TICKETS'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <button 
              onClick={() => { onConfirm(purchase, outcome); onClose(); }}
              className="w-full mt-6 py-5 bg-white text-slate-900 rounded-2xl font-black text-[11px] uppercase tracking-widest transition-all active:scale-95 shadow-xl shadow-white/5"
            >
              DONE
            </button>
          </div>
        )}

        <div className={`p-8 text-center space-y-6 transition-opacity duration-300 ${isSuccess ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
          {/* Section 1: Title Row (icon + “WHO PAYS?” + close X) */}
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <div className="h-8 w-8 bg-indigo-600/10 border border-indigo-500/30 rounded-lg flex items-center justify-center text-indigo-400 shadow-sm">
                <i className={`fas ${purchase.icon} text-sm`}></i>
              </div>
              <h2 className="text-xl font-black text-white tracking-tighter italic uppercase leading-none">WHO PAYS?</h2>
            </div>
            <button onClick={onClose} className="h-8 w-8 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 border border-slate-700 active:scale-90 transition-all">
              <i className="fas fa-times"></i>
            </button>
          </div>

          <div className="space-y-4">
            {/* Section 2: “You’re buying” row */}
            <div className="bg-slate-800/50 p-5 rounded-2xl border border-slate-800 flex justify-between items-center text-left shadow-inner">
              <div className="min-w-0">
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-1">YOU'RE BUYING</p>
                <h4 className="text-2xl font-black text-white tracking-tight leading-none truncate">{baseTickets.toLocaleString()} TICKETS</h4>
              </div>
              <i className="fas fa-ticket-alt text-indigo-500/20 text-3xl ml-4 shrink-0"></i>
            </div>

            {/* Section 3: Total cost row */}
            <div className="flex justify-between items-center px-4 py-2 border-b border-slate-800/40">
              <span className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Total Cost</span>
              <span className="text-white font-black text-2xl tracking-tighter">${actionCost.toFixed(2)}</span>
            </div>

            {/* Section 4: Payment selection rows (USD Wallet / Tokens) */}
            <div className="space-y-2 pt-1">
              <button 
                onClick={() => setPaymentType('wallet')}
                className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all ${
                  paymentType === 'wallet' ? 'bg-indigo-600/10 border-indigo-500/50' : 'bg-slate-950/40 border-slate-800'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <i className={`fas fa-wallet text-xs ${paymentType === 'wallet' ? 'text-indigo-400' : 'text-slate-500'}`}></i>
                  <span className={`text-[10px] font-black uppercase tracking-widest ${paymentType === 'wallet' ? 'text-indigo-400' : 'text-slate-500'}`}>USD Wallet</span>
                </div>
                <div className={`h-4 w-4 rounded-full border-2 flex items-center justify-center transition-all ${paymentType === 'wallet' ? 'border-indigo-500 bg-indigo-500' : 'border-slate-800'}`}>
                  {paymentType === 'wallet' && <i className="fas fa-check text-[8px] text-white"></i>}
                </div>
              </button>

              <button 
                disabled 
                className="w-full flex items-center justify-between p-4 rounded-xl border bg-slate-950/20 border-slate-800/50 opacity-40 cursor-not-allowed group"
              >
                <div className="flex items-center space-x-3">
                  <i className="fas fa-coins text-slate-600 text-xs"></i>
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-600">WP Tokens</span>
                </div>
                <span className="text-[8px] font-black text-slate-700 uppercase italic">Coming Soon</span>
              </button>
            </div>
          </div>

          {/* Section 5: CTA area + disclaimer text */}
          <div className="pt-2 relative space-y-4">
            <HoldToConfirmButton 
              label={!canAfford ? 'INSUFFICIENT FUNDS' : 'HOLD TO CONFIRM ⚡'}
              onConfirm={handleHoldConfirm}
              disabled={!canAfford}
            />
            <p className="text-[9px] text-slate-600 font-bold uppercase tracking-widest italic text-center px-4 leading-relaxed">
              By confirming, you agree to the promotional sweepstakes rules. Tickets are optional digital goods. No purchase necessary for free entry.
            </p>
          </div>
        </div>
      </div>
    </Modal>
  );
};

const Home: React.FC<{ 
  user: UserState, 
  onConfirmTicketBuy: (p: EligiblePurchase, outcome: 'tokens' | 'tickets') => void,
  onDeposit: (amount: number) => void,
  onWithdraw: (amount: number) => void
}> = ({ user, onConfirmTicketBuy, onDeposit, onWithdraw }) => {
  const [selectedPurchase, setSelectedPurchase] = useState<EligiblePurchase | null>(null);
  const [activeTab, setActiveTab] = useState<'eligible' | 'history'>('eligible');
  const [showAddCash, setShowAddCash] = useState(false);
  const [showWithdraw, setShowWithdraw] = useState(false);
  const [advice, setAdvice] = useState<string | null>(null);

  useEffect(() => {
    const fetchAdvice = async () => {
      const tip = await getLuckyAdvice(user.balance, user.ticketsEntered, ['Uber', 'Target', 'Starbucks']);
      setAdvice(tip);
    };
    fetchAdvice();
  }, [user.balance, user.ticketsEntered]);

  return (
    <div className="px-6 space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="space-y-1">
        <h1 className="text-3xl font-black text-white tracking-tight italic uppercase">Dashboard</h1>
        <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">Spending Redefined</p>
      </div>

      {advice && (
        <div className="bg-indigo-600/10 border border-indigo-600/20 p-5 rounded-[2rem] flex items-start space-x-4 animate-in slide-in-from-top-4 duration-700 shadow-sm">
          <div className="h-10 w-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shrink-0 shadow-lg shadow-indigo-600/20">
            <i className="fas fa-magic"></i>
          </div>
          <div className="space-y-1">
            <p className="text-[9px] font-black text-indigo-400 uppercase tracking-widest">Lucky Tip</p>
            <p className="text-xs font-bold text-slate-200 leading-relaxed italic">{advice}</p>
          </div>
        </div>
      )}

      <div className="bg-slate-900 border border-slate-800 rounded-[2.5rem] p-8 text-white shadow-2xl relative overflow-hidden group">
        <div className="absolute top-0 right-0 -m-8 h-48 w-48 bg-indigo-600/10 rounded-full blur-[80px]"></div>
        <div className="relative z-10">
          <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-1">Wallet Balance</p>
          <h2 className="text-4xl font-black tracking-tighter mb-6">${user.balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}</h2>
          <div className="flex space-x-3">
            <button onClick={() => setShowAddCash(true)} className="flex-1 bg-indigo-600 hover:bg-indigo-500 px-5 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-indigo-600/20 transition-all active:scale-95">Add Cash</button>
            <button onClick={() => setShowWithdraw(true)} className="flex-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 px-5 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all active:scale-95">Withdraw</button>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-500 ml-2">Who Pays Tokens</h3>
        <div className="bg-slate-900/50 rounded-[2.5rem] border border-slate-800 overflow-hidden backdrop-blur-sm shadow-sm">
          <div className="flex items-center justify-between p-6 border-b border-slate-800/50">
            <div className="flex items-center space-x-4">
              <div className="h-10 w-10 bg-slate-800 rounded-xl border border-slate-700 flex items-center justify-center text-indigo-400 shadow-inner">
                <i className="fas fa-coins text-sm"></i>
              </div>
              <div><p className="font-extrabold text-slate-200 text-sm tracking-tight uppercase">Unlocked</p></div>
            </div>
            <div className="flex items-center space-x-4">
              <span className="font-black text-white text-lg tracking-tighter">{user.unlockedTokens.toLocaleString()}</span>
              <button className="bg-slate-800 text-slate-400 px-3 py-1.5 rounded-lg text-[8px] font-black uppercase border border-slate-700 active:scale-95 transition-all">Withdraw</button>
            </div>
          </div>
          <div className="flex items-center justify-between p-6">
            <div className="flex items-center space-x-4">
              <div className="h-10 w-10 bg-slate-800 rounded-xl border border-slate-700 flex items-center justify-center text-amber-500 shadow-inner">
                <i className="fas fa-lock text-sm"></i>
              </div>
              <div>
                <p className="font-extrabold text-slate-200 text-sm tracking-tight uppercase">Locked</p>
                <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest leading-none">In-App Store Credits</p>
              </div>
            </div>
            <div className="text-right">
              <span className="font-black text-white text-lg tracking-tighter">{user.lockedTokens.toLocaleString()}</span>
              <p className="text-[8px] text-slate-500 font-bold uppercase leading-none mt-1">Non-fundable</p>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between px-2">
          <h3 className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-500">Activity</h3>
          <div className="flex bg-slate-900 border border-slate-800 p-1 rounded-xl shadow-sm">
            <button onClick={() => setActiveTab('eligible')} className={`px-3 py-1.5 text-[8px] font-black uppercase tracking-widest rounded-lg transition-all ${activeTab === 'eligible' ? 'bg-slate-800 text-indigo-400' : 'text-slate-500 hover:text-slate-400'}`}>Eligible</button>
            <button onClick={() => setActiveTab('history')} className={`px-3 py-1.5 text-[8px] font-black uppercase tracking-widest rounded-lg transition-all ${activeTab === 'history' ? 'bg-slate-800 text-indigo-400' : 'text-slate-500 hover:text-slate-400'}`}>History</button>
          </div>
        </div>

        <div className="bg-slate-900/50 p-2 rounded-[2.5rem] border border-slate-800 shadow-sm backdrop-blur-sm">
          {activeTab === 'eligible' ? (
            <div className="space-y-3 p-2">
              {user.eligiblePurchases.length > 0 ? (
                user.eligiblePurchases.map((p) => (
                  <div key={p.id} className="bg-slate-900/50 p-5 rounded-[2rem] border border-slate-800/50 flex items-center justify-between group hover:border-slate-700 transition-all shadow-sm">
                    <div className="flex items-center space-x-4 min-w-0">
                      <div className="h-12 w-12 bg-slate-800 rounded-2xl flex items-center justify-center text-slate-400 group-hover:bg-slate-700 group-hover:text-indigo-400 transition-all border border-slate-700/50 shrink-0 shadow-inner">
                        <i className={`fas ${p.icon}`}></i>
                      </div>
                      <div className="flex flex-col min-w-0">
                        <p className="font-black text-slate-100 truncate tracking-tight">{p.merchant}</p>
                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest leading-tight">{formatShortDate(p.createdAtUtc)}</p>
                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest leading-tight">${p.amount.toFixed(2)} Purchase</p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end space-y-2 shrink-0">
                      <div className="text-right">
                        <p className="text-[10px] text-indigo-400 uppercase font-black whitespace-nowrap leading-none mb-1">+{p.baseTickets} TIX</p>
                        <p className="text-sm font-black text-white leading-none tracking-tighter">${p.actionCost.toFixed(2)}</p>
                      </div>
                      <button onClick={() => setSelectedPurchase(p)} className="bg-indigo-600/10 hover:bg-indigo-600 text-indigo-400 hover:text-white border border-indigo-600/30 px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all active:scale-95 whitespace-nowrap">Unlock</button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-12 text-center">
                  <i className="fas fa-sparkles text-slate-700 text-3xl mb-4 opacity-50"></i>
                  <p className="text-slate-500 font-bold text-[10px] uppercase tracking-widest">All caught up!</p>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-2 p-2">
              {user.transactions.length > 0 ? user.transactions.map((t) => (
                <div key={t.id} className="bg-slate-900/30 p-5 rounded-[2rem] border border-slate-800/50 flex items-center justify-between group shadow-sm">
                  <div className="flex items-center space-x-4 min-w-0">
                    <div className="h-10 w-10 bg-slate-800/50 rounded-xl flex items-center justify-center text-slate-500 border border-slate-800 shrink-0">
                      <i className={`fas ${t.icon} text-sm`}></i>
                    </div>
                    <div className="flex flex-col min-w-0">
                      <p className="font-bold text-slate-300 text-sm truncate tracking-tight">{t.merchant}</p>
                      <p className="text-[9px] text-slate-500 font-black uppercase tracking-widest leading-tight">{formatShortDate(t.createdAtUtc)}</p>
                    </div>
                  </div>
                  <div className="text-right flex flex-col items-end shrink-0">
                    {t.type === 'ticket-buy' && <p className="text-[10px] text-indigo-400 uppercase font-black whitespace-nowrap leading-none mb-1 tracking-widest">+{t.ticketsEarned} TIX</p>}
                    <p className={`font-black text-lg leading-none tracking-tighter ${t.amount < 0 ? 'text-red-400/80' : 'text-emerald-400/80'}`}>
                      {t.amount < 0 ? '-' : '+'}${Math.abs(t.amount).toFixed(2)}
                    </p>
                  </div>
                </div>
              )) : (
                <div className="p-12 text-center">
                  <p className="text-slate-500 font-bold text-[10px] uppercase tracking-widest">No history yet</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {showAddCash && <AddCashModal onClose={() => setShowAddCash(false)} onConfirm={onDeposit} />}
      {showWithdraw && <WithdrawModal balance={user.balance} onClose={() => setShowWithdraw(false)} onConfirm={onWithdraw} />}
      {selectedPurchase && <BuyTicketsModal purchase={selectedPurchase} userBalance={user.balance} onClose={() => setSelectedPurchase(null)} onConfirm={onConfirmTicketBuy} />}
    </div>
  );
};

export default Home;
