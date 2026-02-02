
import React, { useState, useEffect } from 'react';
import { UserState } from '../types';
import { getCountdown } from '../utils/time';
import { SWEEPSTAKES, sweepstakesPrizeLabel } from '../constants';
import { HoldToConfirmButton } from '../components/HoldToConfirmButton';
import { Modal } from '../components/Modal';

const StackTicketsModal: React.FC<{
  user: UserState,
  onClose: () => void,
  onConfirm: (amount: number) => void
}> = ({ user, onClose, onConfirm }) => {
  const [amount, setAmount] = useState<string>('');
  const maxStackable = user.regularTickets;
  const numAmount = parseInt(amount);
  const canConfirm = !isNaN(numAmount) && numAmount > 0 && numAmount <= maxStackable;

  return (
    <Modal isOpen={true} onClose={onClose}>
      <div className="p-8 space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-black text-white tracking-tight uppercase italic">Stack for Merch</h2>
          <button onClick={onClose} className="h-8 w-8 rounded-full bg-slate-800 flex items-center justify-center border border-slate-700">
            <i className="fas fa-times text-slate-400"></i>
          </button>
        </div>

        <div className="space-y-4">
          <div className="bg-slate-800/50 p-4 rounded-2xl border border-slate-700">
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Available to Stack</p>
            <div className="flex justify-between items-center">
              <span className="text-2xl font-black text-white">{maxStackable.toLocaleString()}</span>
              <span className="text-[8px] font-black text-slate-600 uppercase">Tickets Only</span>
            </div>
          </div>

          <div className="bg-slate-800/30 p-4 rounded-2xl border border-slate-700/50">
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Total Next Drawing</p>
            <div className="flex justify-between items-center">
              <span className="text-xl font-black text-indigo-400">{user.ticketsEntered.toLocaleString()}</span>
              <span className="text-[8px] font-black text-slate-600 uppercase">Includes Sweepstakes-Only</span>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.1em] ml-1">Tickets to Lock</label>
          <input 
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0"
            className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-4 px-6 text-xl font-black text-white placeholder:text-slate-800 focus:outline-none focus:border-indigo-600 transition-all"
            autoFocus
          />
        </div>

        <p className="text-[9px] text-slate-500 text-center leading-relaxed italic">
          Tickets locked for merchandise are permanently removed from sweepstakes eligibility. 
        </p>

        <div className="pt-2">
          <HoldToConfirmButton 
            label="HOLD TO CONFIRM STACK ⚡"
            onConfirm={() => {
              onConfirm(numAmount);
              onClose();
            }}
            disabled={!canConfirm}
          />
        </div>
      </div>
    </Modal>
  );
};

const Sweepstakes: React.FC<{ user: UserState, onDailyClaim: () => void, onStackTickets: (amount: number) => void }> = ({ user, onDailyClaim, onStackTickets }) => {
  const nextDrawingDate = SWEEPSTAKES.drawingDateUtc;
  const [timeLeft, setTimeLeft] = useState(() => getCountdown(nextDrawingDate));
  const [showStackModal, setShowStackModal] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(getCountdown(nextDrawingDate));
    }, 1000);
    return () => clearInterval(timer);
  }, [nextDrawingDate]);

  return (
    <div className="px-6 space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-black text-white tracking-tighter italic">WIN</h1>
        <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">Sweepstakes Dashboard</p>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-[2.5rem] p-8 text-white relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 left-0 w-full h-full opacity-20 pointer-events-none">
            <img src="https://picsum.photos/seed/jackpot/800/800" className="object-cover w-full h-full mix-blend-overlay" alt="" />
        </div>
        <div className="relative z-10 flex flex-col items-center text-center space-y-6">
          <div className="bg-indigo-600/20 border border-indigo-600/30 px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-[0.2em] text-indigo-400">Next Giveaway</div>
          <div>
            <h2 className="text-4xl font-black mb-2 text-indigo-400 tracking-tighter drop-shadow-[0_0_15px_rgba(129,140,248,0.3)] uppercase">{sweepstakesPrizeLabel()}</h2>
            <p className="text-slate-500 font-black uppercase tracking-widest text-[10px]">Drawing Date: February 1, 2026 00:00 UTC</p>
          </div>
          
          <div className="flex space-x-2">
            {timeLeft.totalMs > 0 ? (
              [
                { val: timeLeft.d, label: 'DAYS' },
                { val: timeLeft.h, label: 'HRS' },
                { val: timeLeft.m, label: 'MIN' },
                { val: timeLeft.s, label: 'SEC' }
              ].map((t, idx) => (
                <div key={idx} className="bg-slate-800/80 backdrop-blur-md rounded-2xl w-14 py-2 border border-slate-700 shadow-inner">
                  <p className="text-xl font-black tracking-tight">{t.val.toString().padStart(2, '0')}</p>
                  <p className="text-[7px] font-black text-slate-500 tracking-widest">{t.label}</p>
                </div>
              ))
            ) : (
              <div className="bg-slate-800/80 backdrop-blur-md rounded-2xl px-6 py-4 border border-indigo-500/50">
                <p className="text-sm font-black text-indigo-400 uppercase tracking-widest animate-pulse">Drawing in progress</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-500 ml-2">Entry Breakdown</h3>
        <button 
          onClick={() => setShowStackModal(true)}
          className="w-full bg-slate-900 border border-slate-800 rounded-[2.5rem] p-7 space-y-6 hover:bg-slate-800/80 transition-all text-left group"
        >
          <div className="space-y-4">
            <div className="flex justify-between items-center text-sm">
                <span className="text-slate-400 font-bold group-hover:text-slate-200">Regular Tickets</span>
                <span className="text-white font-black">{user.regularTickets.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
                <span className="text-slate-400 font-bold group-hover:text-slate-200">Sweepstakes-Only</span>
                <span className="text-white font-black">{user.sweepstakesOnlyTickets.toLocaleString()}</span>
            </div>
            <div className="h-[1px] bg-slate-800"></div>
            <div className="flex justify-between items-center">
                <div className="flex items-center space-x-2">
                  <span className="text-indigo-400 font-black text-xs uppercase tracking-[0.1em]">Total Entries</span>
                  <i className="fas fa-external-link-alt text-[8px] text-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity"></i>
                </div>
                <span className="text-2xl font-black text-indigo-400 tracking-tighter">{user.ticketsEntered.toLocaleString()}</span>
            </div>
          </div>
        </button>
      </div>

      <div className="space-y-4 pb-10">
        <h3 className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-500 ml-2">Daily Rewards</h3>
        <div className={`p-6 rounded-[2rem] border transition-all duration-300 relative overflow-hidden ${
          user.dailyClaimed 
            ? 'bg-slate-900/40 border-slate-800 opacity-60' 
            : 'bg-indigo-500/5 border-indigo-500/20'
        }`}>
          <div className="flex items-center justify-between relative z-10">
            <div className="flex items-center space-x-4 min-w-0">
              <div className={`h-12 w-12 rounded-2xl flex items-center justify-center text-xl border shrink-0 ${
                user.dailyClaimed ? 'bg-slate-800 border-slate-700 text-slate-600' : 'bg-indigo-500/10 border-indigo-500/30 text-indigo-400 shadow-[0_0_15px_rgba(99,102,241,0.1)]'
              }`}>
                <i className="fas fa-gift"></i>
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-black text-slate-200 text-sm uppercase tracking-wide truncate">Daily Free Entry</h3>
                <div className="flex items-center space-x-2">
                    <span className="bg-emerald-500/10 text-emerald-500 text-[8px] px-2 py-0.5 rounded-full font-black uppercase border border-emerald-500/20 whitespace-nowrap">
                        Streak: {user.dailyStreak} Days
                    </span>
                    <p className="text-[9px] font-bold text-slate-500 uppercase whitespace-nowrap">0:00 UTC</p>
                </div>
              </div>
            </div>
            <button 
              onClick={onDailyClaim}
              disabled={user.dailyClaimed}
              className={`px-6 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all shrink-0 ${
                user.dailyClaimed 
                  ? 'bg-slate-800 text-slate-600 cursor-not-allowed border border-slate-700' 
                  : 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
              }`}
            >
              {user.dailyClaimed ? 'Claimed' : 'Claim'}
            </button>
          </div>
        </div>
        <div className="px-4 text-center space-y-2">
          <p className="text-[8px] text-slate-600 font-bold uppercase tracking-[0.1em] leading-relaxed">
            NO PURCHASE NECESSARY TO ENTER OR WIN. PURCHASES DO NOT INCREASE YOUR CHANCES OF WINNING. 
            VOID WHERE PROHIBITED BY LAW. SEE OFFICIAL RULES FOR DETAILS.
          </p>
        </div>
      </div>

      {showStackModal && (
        <StackTicketsModal 
          user={user} 
          onClose={() => setShowStackModal(false)} 
          onConfirm={onStackTickets}
        />
      )}
    </div>
  );
};

export default Sweepstakes;
