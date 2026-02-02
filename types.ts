
export type ThemeMode = 'light' | 'dark' | 'vibrant';

export interface Merchant {
  id: string;
  name: string;
  category: string;
  ticketRate: number;
  logo: string;
  color: string;
}

export interface Transaction {
  id: string;
  merchant: string;
  amount: number; 
  originalAmount?: number; 
  actionCost?: number; 
  ticketsEarned: number;
  createdAtUtc: string; 
  type: 'purchase' | 'deposit' | 'withdrawal' | 'reward' | 'ticket-buy';
  icon: string;
  outcomeType?: 'TOKENS' | 'BONUS_TICKETS';
  bonusTokensMinted?: number;
  bonusTicketsMinted?: number;
}

export interface EligiblePurchase {
  id: string;
  merchant: string;
  amount: number;
  actionCost: number;
  baseTickets: number;
  tokensAwarded: number;
  bonusTicketsAwarded: number;
  icon: string;
  createdAtUtc: string;
}

export interface Product {
  id: string;
  title: string;
  priceUsd: number;
  tickets: number;
  image: string;
  category: 'merch' | 'bundle' | 'vip';
  description: string;
  multiplier: number; 
  gallery?: string[];
  bullets?: string[];
  notes?: string[];
}

export interface UserState {
  balance: number;
  unlockedTokens: number;
  lockedTokens: number;
  ticketsEntered: number;
  lockedForMerchTickets: number;
  regularTickets: number;
  sweepstakesOnlyTickets: number;
  dailyStreak: number;
  lastClaimDateUtc?: string; 
  transactions: Transaction[];
  eligiblePurchases: EligiblePurchase[];
  isVip: boolean;
  dailyClaimed: boolean;
}
