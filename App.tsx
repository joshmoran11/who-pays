
import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './views/Home';
import Sweepstakes from './views/Sweepstakes';
import Store from './views/Store';
import Settings from './views/Settings';
import { UserState, Product, EligiblePurchase, ThemeMode, Transaction } from './types';
import { getIsoDateUtc, getUtcDayString, isConsecutiveDay } from './utils/time';
import { CartProvider, CartItem } from './state/CartContext';

const App: React.FC = () => {
  const [themeMode, setThemeMode] = useState<ThemeMode>('dark');
  
  const computeAction = (originalAmount: number) => {
    const actionCost = Math.ceil(originalAmount);
    return {
      actionCost,
      baseTickets: actionCost,
      tokensAwarded: actionCost * 2, 
      bonusTicketsAwarded: actionCost * 2,
      icon: '',
      createdAtUtc: getIsoDateUtc()
    };
  };

  const [user, setUser] = useState<UserState>(() => {
    const now = getIsoDateUtc();
    return {
      balance: 1000.00,
      unlockedTokens: 250, // Added some starting unlocked tokens for testing
      lockedTokens: 0,
      ticketsEntered: 0,
      lockedForMerchTickets: 0,
      regularTickets: 0,
      sweepstakesOnlyTickets: 0,
      dailyStreak: 5,
      isVip: true,
      dailyClaimed: false,
      eligiblePurchases: [
        { id: 'e1', merchant: 'Uber', amount: 24.50, ...computeAction(24.50), icon: 'fa-car', createdAtUtc: now },
        { id: 'e2', merchant: 'Target', amount: 15.50, ...computeAction(15.50), icon: 'fa-bullseye', createdAtUtc: now },
        { id: 'e3', merchant: 'Starbucks', amount: 8.20, ...computeAction(8.20), icon: 'fa-mug-hot', createdAtUtc: now },
      ],
      transactions: []
    };
  });

  const handleDeposit = (amount: number) => {
    setUser(prev => ({
      ...prev,
      balance: prev.balance + amount,
      transactions: [{ id: `dep-${Date.now()}`, merchant: 'Cash Deposit', amount, ticketsEarned: 0, createdAtUtc: getIsoDateUtc(), type: 'deposit', icon: 'fa-arrow-down' }, ...prev.transactions] as Transaction[]
    }));
  };

  const handleWithdraw = (amount: number) => {
    setUser(prev => {
      if (prev.balance < amount) return prev;
      return {
        ...prev,
        balance: prev.balance - amount,
        transactions: [{ id: `wit-${Date.now()}`, merchant: 'Cash Withdrawal', amount: -amount, ticketsEarned: 0, createdAtUtc: getIsoDateUtc(), type: 'withdrawal', icon: 'fa-arrow-up' }, ...prev.transactions] as Transaction[]
      };
    });
  };

  const handleDailyClaim = () => {
    const today = getUtcDayString();
    if (user.lastClaimDateUtc === today) return;
    setUser(prev => {
      let newStreak = prev.dailyStreak + 1;
      if (prev.lastClaimDateUtc && !isConsecutiveDay(prev.lastClaimDateUtc, today)) newStreak = 1;
      return {
        ...prev,
        sweepstakesOnlyTickets: prev.sweepstakesOnlyTickets + 1,
        ticketsEntered: prev.ticketsEntered + 1,
        dailyStreak: newStreak,
        dailyClaimed: true,
        lastClaimDateUtc: today,
        transactions: [{ id: `amo-${Date.now()}`, merchant: 'Daily Free Entry', amount: 0, ticketsEarned: 1, createdAtUtc: getIsoDateUtc(), type: 'reward', icon: 'fa-gift' }, ...prev.transactions] as Transaction[]
      };
    });
  };

  const handleConfirmTicketBuy = (purchase: EligiblePurchase, outcome: 'tokens' | 'tickets') => {
    setUser(prev => {
      const { actionCost, baseTickets, amount: originalAmount } = purchase;
      const bonusAmount = actionCost * 2;
      const newBalance = prev.balance - actionCost;
      if (newBalance < 0) return prev;

      let finalRegularTickets = prev.regularTickets + baseTickets;
      let finalLockedTokens = prev.lockedTokens;
      
      if (outcome === 'tickets') finalRegularTickets += bonusAmount;
      else finalLockedTokens += bonusAmount;

      const totalTicketsEarned = outcome === 'tickets' ? baseTickets + bonusAmount : baseTickets;

      return {
        ...prev,
        balance: newBalance,
        regularTickets: finalRegularTickets,
        ticketsEntered: prev.ticketsEntered + totalTicketsEarned,
        lockedTokens: finalLockedTokens,
        eligiblePurchases: prev.eligiblePurchases.filter(p => p.id !== purchase.id),
        transactions: [{
          id: `buy-${Date.now()}`,
          merchant: `${purchase.merchant} Action`,
          amount: -actionCost,
          originalAmount,
          actionCost,
          ticketsEarned: totalTicketsEarned,
          createdAtUtc: getIsoDateUtc(),
          type: 'ticket-buy',
          icon: 'fa-bolt',
          outcomeType: outcome === 'tokens' ? 'TOKENS' : 'BONUS_TICKETS',
          bonusTokensMinted: outcome === 'tokens' ? bonusAmount : 0,
          bonusTicketsMinted: outcome === 'tickets' ? bonusAmount : 0
        }, ...prev.transactions] as Transaction[]
      };
    });
  };

  const handleStackTickets = (amount: number) => {
    setUser(prev => {
      if (amount > prev.regularTickets) return prev;
      return { ...prev, regularTickets: prev.regularTickets - amount, lockedForMerchTickets: prev.lockedForMerchTickets + amount, ticketsEntered: prev.ticketsEntered - amount };
    });
  };

  const handleCheckout = (cartItems: CartItem[]) => {
    setUser(prev => {
      let nextBalance = prev.balance;
      let nextLockedForMerchTickets = prev.lockedForMerchTickets;
      let nextTicketsEntered = prev.ticketsEntered;
      let nextRegularTickets = prev.regularTickets;
      let nextUnlockedTokens = prev.unlockedTokens;
      
      const newTransactions: any[] = [];

      const totalCash = cartItems.filter(i => i.paymentMethod === 'cash').reduce((sum, x) => sum + (x.priceUsd * x.qty), 0);
      const totalTokens = cartItems.filter(i => i.paymentMethod === 'tokens').reduce((sum, x) => sum + (x.costValue * x.qty), 0);
      const totalTickets = cartItems.filter(i => i.paymentMethod === 'tickets').reduce((sum, x) => sum + (x.costValue * x.qty), 0);
      const totalTicketsEarned = cartItems.reduce((sum, x) => sum + (x.tickets * x.qty), 0);

      // Final Eligibility Check based on refined business rules
      if (nextBalance < totalCash) return prev;
      if (nextUnlockedTokens < totalTokens) return prev; // Strictly check Unlocked Tokens
      if (nextLockedForMerchTickets < totalTickets) return prev;

      // Handle USD Payment
      if (totalCash > 0) {
        nextBalance -= totalCash;
        newTransactions.push({ 
          id: `chk-cash-${Date.now()}`, 
          merchant: 'Store Checkout (Cash)', 
          amount: -totalCash, 
          ticketsEarned: totalTicketsEarned, 
          createdAtUtc: getIsoDateUtc(), 
          type: 'purchase', 
          icon: 'fa-shopping-cart' 
        });
      }
      
      // Handle Token Payment (Strictly Unlocked Tokens)
      if (totalTokens > 0) {
        nextUnlockedTokens -= totalTokens;
        newTransactions.push({ 
          id: `chk-tokens-${Date.now()}`, 
          merchant: 'Merch Redemption (Tokens)', 
          amount: -totalTokens, 
          ticketsEarned: 0, 
          createdAtUtc: getIsoDateUtc(), 
          type: 'purchase', 
          icon: 'fa-coins',
          metadata: {
            dollars: totalTokens
          }
        });
      }

      // Handle Ticket Payment
      if (totalTickets > 0) {
        nextLockedForMerchTickets -= totalTickets;
        newTransactions.push({ 
          id: `chk-tickets-${Date.now()}`, 
          merchant: 'Merch Redemption (Tickets)', 
          amount: -totalTickets, 
          ticketsEarned: 0, 
          createdAtUtc: getIsoDateUtc(), 
          type: 'purchase', 
          icon: 'fa-ticket-alt',
          metadata: {
            dollars: totalTickets / 12
          }
        });
      }
      
      // Update Bonus Entries from Cash purchases
      nextRegularTickets += totalTicketsEarned;
      nextTicketsEntered += totalTicketsEarned;

      return {
        ...prev,
        balance: nextBalance,
        unlockedTokens: nextUnlockedTokens,
        lockedForMerchTickets: nextLockedForMerchTickets,
        regularTickets: nextRegularTickets,
        ticketsEntered: nextTicketsEntered,
        transactions: [...newTransactions, ...prev.transactions]
      };
    });
  };

  const handleBuyVip = (tierName: string, price: number) => {
    setUser(prev => {
      if (prev.balance < price) return prev;
      return {
        ...prev,
        balance: prev.balance - price,
        isVip: true,
        transactions: [{ id: `vip-${Date.now()}`, merchant: `${tierName} VIP Plan`, amount: -price, ticketsEarned: 0, createdAtUtc: getIsoDateUtc(), type: 'purchase', icon: 'fa-crown' }, ...prev.transactions] as Transaction[]
      };
    });
  };

  useEffect(() => {
    const interval = setInterval(() => {
      if (user.lastClaimDateUtc !== getUtcDayString()) setUser(prev => ({ ...prev, dailyClaimed: false }));
    }, 60000);
    return () => clearInterval(interval);
  }, [user.lastClaimDateUtc]);

  return (
    <CartProvider>
      <Router>
        <Layout themeMode={themeMode} user={user} onCheckout={handleCheckout}>
          <Routes>
            <Route path="/" element={<Home user={user} onConfirmTicketBuy={handleConfirmTicketBuy} onDeposit={handleDeposit} onWithdraw={handleWithdraw} />} />
            <Route path="/sweepstakes" element={<Sweepstakes user={user} onDailyClaim={handleDailyClaim} onStackTickets={handleStackTickets} />} />
            <Route path="/store" element={<Store user={user} onBuyVip={handleBuyVip} />} />
            <Route path="/settings" element={<Settings user={user} themeMode={themeMode} onThemeChange={setThemeMode} />} />
          </Routes>
        </Layout>
      </Router>
    </CartProvider>
  );
};

export default App;
