export interface Item {
  id: string;
  name: string;
  emoji: string;
  costPrice: number;
  listPrice: number;
  isSold: boolean;
  description: string;
}

export type CustomerPersonality = "friendly" | "tough" | "hurried" | "picky";

export interface Customer {
  id: string;
  name: string;
  emoji: string;
  personality: CustomerPersonality;
  minBudget: number;
  maxBudget: number;
  bargainingToughness: number;
  maxRounds: number;
}

export interface TradeRecord {
  id: string;
  itemId: string;
  itemName: string;
  salePrice: number;
  profit: number;
  customerName: string;
  customerEmoji: string;
  timestamp: number;
}

export interface StallLevel {
  level: number;
  name: string;
  cost: number;
  rent: number;
  customerRateBonus: number;
  priceBonus: number;
  description: string;
  emoji: string;
}

export interface Decoration {
  id: string;
  name: string;
  emoji: string;
  cost: number;
  customerRateBonus: number;
  priceBonus: number;
  description: string;
  category: "lighting" | "display" | "sign" | "atmosphere";
}

export interface OnlinePlatform {
  id: string;
  name: string;
  emoji: string;
  postingFee: number;
  durationHours: number;
  customerRateBonus: number;
  priceBonus: number;
  description: string;
  audience: string;
}

export interface ActivePosting {
  id: string;
  platformId: string;
  itemId: string;
  itemName: string;
  startTime: number;
  endTime: number;
}

export type NotificationType = "success" | "error" | "info" | "warning";

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
}

export interface GameState {
  money: number;
  stallLevel: number;
  items: Item[];
  tradeHistory: TradeRecord[];
  currentCustomer: Customer | null;
  currentItem: Item | null;
  currentOffer: number;
  bargainingRound: number;
  isNegotiating: boolean;
  customerMessage: string;
  showCounterOffer: boolean;
  counterOfferPrice: number;
  notifications: Notification[];
  ownedDecorations: string[];
  activePostings: ActivePosting[];
  totalTrades: number;
  lastRentCollection: number;
}
