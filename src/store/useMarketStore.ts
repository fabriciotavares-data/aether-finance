import { create } from 'zustand';

export type ConnectionStatus = 'connected' | 'connecting' | 'disconnected';
export type OrderBookEntry = [number, number]; // [price, quantity]

export interface TickerData {
  price: number;
  change24h: number;
  high24h: number;
  low24h: number;
  volume24h: number;
}

export interface MarketState {
  symbol: string;
  timeframe: string;
  status: ConnectionStatus;
  ticker: TickerData;
  bids: OrderBookEntry[];
  asks: OrderBookEntry[];
  isMockMode: boolean;
}

export interface MarketActions {
  setStatus: (status: ConnectionStatus) => void;
  setTicker: (ticker: TickerData) => void;
  updateOrderBook: (bids: OrderBookEntry[], asks: OrderBookEntry[]) => void;
  setSymbolAndTimeframe: (symbol: string, timeframe: string) => void;
  toggleMockMode: (isMock: boolean) => void;
}

export const useMarketStore = create<MarketState & MarketActions>((set) => ({
  // Estados iniciais
  symbol: 'BTCUSDT',
  timeframe: '1m',
  status: 'disconnected',
  ticker: {
    price: 65000,
    change24h: 1.5,
    high24h: 66000,
    low24h: 64000,
    volume24h: 1200.5,
  },
  bids: [],
  asks: [],
  isMockMode: false,

  // Ações
  setStatus: (status) => set({ status }),
  setTicker: (ticker) => set({ ticker }),
  updateOrderBook: (bids, asks) => set({ bids, asks }),
  setSymbolAndTimeframe: (symbol, timeframe) => set({ symbol, timeframe }),
  toggleMockMode: (isMockMode) => set({ isMockMode }),
}));
