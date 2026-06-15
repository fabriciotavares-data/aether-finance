import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type OrderSide = 'BUY' | 'SELL';
export type OrderType = 'LIMIT' | 'MARKET';

export interface LimitOrder {
  id: string;
  symbol: string;
  side: OrderSide;
  type: OrderType;
  price: number;
  amount: number;
  timestamp: number;
}

export interface TradeRecord {
  id: string;
  symbol: string;
  side: OrderSide;
  type: OrderType;
  price: number;
  amount: number;
  total: number;
  timestamp: number;
}

export interface UserState {
  balanceUSDT: number;
  balanceBTC: number;
  openOrders: LimitOrder[];
  tradeHistory: TradeRecord[];
}

export interface UserActions {
  placeOrder: (
    side: OrderSide,
    type: OrderType,
    price: number,
    amount: number,
    symbol: string
  ) => { success: boolean; message: string };
  cancelOrder: (id: string) => void;
  checkLimitOrders: (currentPrice: number) => void;
  resetWallet: () => void;
}

export const useUserStore = create<UserState & UserActions>()(
  persist(
    (set, get) => ({
      // Estados iniciais
      balanceUSDT: 10000,
      balanceBTC: 0,
      openOrders: [],
      tradeHistory: [],

      // Ações
      placeOrder: (side, type, price, amount, symbol) => {
        const { balanceUSDT, balanceBTC, openOrders, tradeHistory } = get();

        if (price <= 0 || amount <= 0) {
          return { success: false, message: 'Preço e quantidade devem ser maiores que zero.' };
        }

        const totalCost = price * amount;

        if (type === 'MARKET') {
          if (side === 'BUY') {
            if (balanceUSDT < totalCost) {
              return { success: false, message: 'Saldo insuficiente em USDT.' };
            }
            const tradeId = Math.random().toString(36).substring(2, 9);
            const newTrade: TradeRecord = {
              id: tradeId,
              symbol,
              side,
              type,
              price,
              amount,
              total: totalCost,
              timestamp: Date.now(),
            };

            set({
              balanceUSDT: balanceUSDT - totalCost,
              balanceBTC: balanceBTC + amount,
              tradeHistory: [newTrade, ...tradeHistory],
            });

            return { success: true, message: 'Ordem de mercado de compra executada com sucesso!' };
          } else {
            // SELL MARKET
            if (balanceBTC < amount) {
              return { success: false, message: 'Saldo insuficiente em BTC.' };
            }
            const tradeId = Math.random().toString(36).substring(2, 9);
            const newTrade: TradeRecord = {
              id: tradeId,
              symbol,
              side,
              type,
              price,
              amount,
              total: totalCost,
              timestamp: Date.now(),
            };

            set({
              balanceBTC: balanceBTC - amount,
              balanceUSDT: balanceUSDT + totalCost,
              tradeHistory: [newTrade, ...tradeHistory],
            });

            return { success: true, message: 'Ordem de mercado de venda executada com sucesso!' };
          }
        } else {
          // LIMIT ORDER
          if (side === 'BUY') {
            if (balanceUSDT < totalCost) {
              return { success: false, message: 'Saldo insuficiente em USDT para abrir ordem limite.' };
            }
            const orderId = Math.random().toString(36).substring(2, 9);
            const newOrder: LimitOrder = {
              id: orderId,
              symbol,
              side,
              type,
              price,
              amount,
              timestamp: Date.now(),
            };

            set({
              balanceUSDT: balanceUSDT - totalCost, // Deduz/reserva o saldo
              openOrders: [...openOrders, newOrder],
            });

            return { success: true, message: 'Ordem limite de compra aberta com sucesso.' };
          } else {
            // SELL LIMIT
            if (balanceBTC < amount) {
              return { success: false, message: 'Saldo insuficiente em BTC para abrir ordem limite.' };
            }
            const orderId = Math.random().toString(36).substring(2, 9);
            const newOrder: LimitOrder = {
              id: orderId,
              symbol,
              side,
              type,
              price,
              amount,
              timestamp: Date.now(),
            };

            set({
              balanceBTC: balanceBTC - amount, // Deduz/reserva o saldo
              openOrders: [...openOrders, newOrder],
            });

            return { success: true, message: 'Ordem limite de venda aberta com sucesso.' };
          }
        }
      },

      cancelOrder: (id) => {
        const { openOrders, balanceUSDT, balanceBTC } = get();
        const orderToCancel = openOrders.find((order) => order.id === id);

        if (!orderToCancel) return;

        const newOpenOrders = openOrders.filter((order) => order.id !== id);
        const refundAmount = orderToCancel.price * orderToCancel.amount;

        if (orderToCancel.side === 'BUY') {
          set({
            balanceUSDT: balanceUSDT + refundAmount,
            openOrders: newOpenOrders,
          });
        } else {
          set({
            balanceBTC: balanceBTC + orderToCancel.amount,
            openOrders: newOpenOrders,
          });
        }
      },

      checkLimitOrders: (currentPrice) => {
        const { openOrders, balanceBTC, balanceUSDT, tradeHistory } = get();

        if (openOrders.length === 0) return;

        const remainingOrders: LimitOrder[] = [];
        const newTrades: TradeRecord[] = [];
        let newBalanceUSDT = balanceUSDT;
        let newBalanceBTC = balanceBTC;

        for (const order of openOrders) {
          if (order.side === 'BUY' && currentPrice <= order.price) {
            // Match BUY LIMIT: creditar BTC
            newBalanceBTC += order.amount;
            newTrades.push({
              id: Math.random().toString(36).substring(2, 9),
              symbol: order.symbol,
              side: order.side,
              type: order.type,
              price: order.price,
              amount: order.amount,
              total: order.price * order.amount,
              timestamp: Date.now(),
            });
          } else if (order.side === 'SELL' && currentPrice >= order.price) {
            // Match SELL LIMIT: creditar USDT
            newBalanceUSDT += order.price * order.amount;
            newTrades.push({
              id: Math.random().toString(36).substring(2, 9),
              symbol: order.symbol,
              side: order.side,
              type: order.type,
              price: order.price,
              amount: order.amount,
              total: order.price * order.amount,
              timestamp: Date.now(),
            });
          } else {
            remainingOrders.push(order);
          }
        }

        if (newTrades.length > 0) {
          set({
            balanceUSDT: newBalanceUSDT,
            balanceBTC: newBalanceBTC,
            openOrders: remainingOrders,
            tradeHistory: [...newTrades, ...tradeHistory],
          });
        }
      },

      resetWallet: () => {
        set({
          balanceUSDT: 10000,
          balanceBTC: 0,
          openOrders: [],
          tradeHistory: [],
        });
      },
    }),
    {
      name: 'aether-wallet-storage',
    }
  )
);
export default useUserStore;
