import { useEffect, useRef } from 'react';
import { useMarketStore, type OrderBookEntry } from '../store/useMarketStore';
import useUserStore from '../store/useUserStore';

export interface KlineData {
  time: number; // timestamp in seconds
  open: number;
  high: number;
  low: number;
  close: number;
}

export function useBinanceWebSocket(onKlineTick?: (kline: KlineData) => void) {
  const symbol = useMarketStore((state) => state.symbol);
  const timeframe = useMarketStore((state) => state.timeframe);
  const isMockMode = useMarketStore((state) => state.isMockMode);
  const setStatus = useMarketStore((state) => state.setStatus);
  const setTicker = useMarketStore((state) => state.setTicker);
  const updateOrderBook = useMarketStore((state) => state.updateOrderBook);
  const toggleMockMode = useMarketStore((state) => state.toggleMockMode);

  const checkLimitOrders = useUserStore((state) => state.checkLimitOrders);

  // Store the onKlineTick callback in a ref to avoid reconnecting WebSocket
  // when the parent component updates or redeclares the callback function.
  const onKlineTickRef = useRef(onKlineTick);
  useEffect(() => {
    onKlineTickRef.current = onKlineTick;
  }, [onKlineTick]);

  // Keep a ref to the current ticker data for mock initialization
  const tickerStateRef = useRef({
    price: 65000,
    high24h: 66000,
    low24h: 64000,
    volume24h: 1200.5,
  });

  const activeKlineRef = useRef<KlineData | null>(null);

  useEffect(() => {
    activeKlineRef.current = null;
    let tickerSocket: WebSocket | null = null;
    let depthSocket: WebSocket | null = null;
    let klineSocket: WebSocket | null = null;
    let mockInterval: number | null = null;
    let fallbackTimeout: number | null = null;

    const cleanUp = () => {
      if (tickerSocket) {
        tickerSocket.close();
        tickerSocket = null;
      }
      if (depthSocket) {
        depthSocket.close();
        depthSocket = null;
      }
      if (klineSocket) {
        klineSocket.close();
        klineSocket = null;
      }
      if (mockInterval !== null) {
        clearInterval(mockInterval);
        mockInterval = null;
      }
      if (fallbackTimeout !== null) {
        clearTimeout(fallbackTimeout);
        fallbackTimeout = null;
      }
    };

    if (isMockMode) {
      setStatus('disconnected');
      startMockSimulation();
    } else {
      setStatus('connecting');
      const wsSymbol = symbol.toLowerCase();
      const wsInterval = timeframe;

      let isConnected = false;
      const connectedSockets = new Set<string>();

      const checkAllConnected = (socketName: string) => {
        connectedSockets.add(socketName);
        // Once all 3 sockets are opened, we are fully connected
        if (connectedSockets.size === 3) {
          setStatus('connected');
          isConnected = true;
          if (fallbackTimeout) {
            clearTimeout(fallbackTimeout);
            fallbackTimeout = null;
          }
        }
      };

      const handleWsError = (err: Event, source: string) => {
        console.error(`WebSocket Error from ${source}:`, err);
        // Fallback to mock if connection fails and we haven't successfully connected yet
        if (!isConnected) {
          console.warn('Falling back to Mock Mode due to connection failure.');
          cleanUp();
          toggleMockMode(true);
        }
      };

      // 1. Ticker Stream
      tickerSocket = new WebSocket(`wss://stream.binance.com:9443/ws/${wsSymbol}@ticker`);
      tickerSocket.onopen = () => checkAllConnected('ticker');
      tickerSocket.onmessage = (event: MessageEvent) => {
        try {
          const data = JSON.parse(event.data);
          if (data) {
            const price = parseFloat(data.c);
            const change24h = parseFloat(data.P);
            const high24h = parseFloat(data.h);
            const low24h = parseFloat(data.l);
            const volume24h = parseFloat(data.v);

            tickerStateRef.current = {
              price,
              high24h,
              low24h,
              volume24h,
            };

            setTicker({ price, change24h, high24h, low24h, volume24h });
            checkLimitOrders(price);
          }
        } catch (e) {
          console.error('Error parsing ticker data:', e);
        }
      };
      tickerSocket.onerror = (e) => handleWsError(e, 'ticker');
      tickerSocket.onclose = () => {
        connectedSockets.delete('ticker');
        if (connectedSockets.size < 3 && !isMockMode) {
          setStatus('connecting');
        }
      };

      // 2. Depth Stream (Order Book)
      depthSocket = new WebSocket(`wss://stream.binance.com:9443/ws/${wsSymbol}@depth5@100ms`);
      depthSocket.onopen = () => checkAllConnected('depth');
      depthSocket.onmessage = (event: MessageEvent) => {
        try {
          const data = JSON.parse(event.data);
          if (data && data.bids && data.asks) {
            const bids = data.bids.map((b: [string, string]) => [
              parseFloat(b[0]),
              parseFloat(b[1]),
            ]) as OrderBookEntry[];
            const asks = data.asks.map((a: [string, string]) => [
              parseFloat(a[0]),
              parseFloat(a[1]),
            ]) as OrderBookEntry[];
            updateOrderBook(bids, asks);
          }
        } catch (e) {
          console.error('Error parsing depth data:', e);
        }
      };
      depthSocket.onerror = (e) => handleWsError(e, 'depth');
      depthSocket.onclose = () => {
        connectedSockets.delete('depth');
        if (connectedSockets.size < 3 && !isMockMode) {
          setStatus('connecting');
        }
      };

      // 3. Kline Stream
      klineSocket = new WebSocket(`wss://stream.binance.com:9443/ws/${wsSymbol}@kline_${wsInterval}`);
      klineSocket.onopen = () => checkAllConnected('kline');
      klineSocket.onmessage = (event: MessageEvent) => {
        try {
          const data = JSON.parse(event.data);
          if (data && data.k) {
            const k = data.k;
            const kline: KlineData = {
              time: Math.floor(k.t / 1000), // timestamp in seconds
              open: parseFloat(k.o),
              high: parseFloat(k.h),
              low: parseFloat(k.l),
              close: parseFloat(k.c),
            };
            onKlineTickRef.current?.(kline);
          }
        } catch (e) {
          console.error('Error parsing kline data:', e);
        }
      };
      klineSocket.onerror = (e) => handleWsError(e, 'kline');
      klineSocket.onclose = () => {
        connectedSockets.delete('kline');
        if (connectedSockets.size < 3 && !isMockMode) {
          setStatus('connecting');
        }
      };

      // Connection timeout: after 5 seconds, fallback to mock if still not connected
      fallbackTimeout = window.setTimeout(() => {
        if (!isConnected) {
          console.warn('Connection timeout. Falling back to Mock Mode.');
          cleanUp();
          toggleMockMode(true);
        }
      }, 5000);
    }

    function startMockSimulation() {
      const storeTicker = useMarketStore.getState().ticker;
      let price = storeTicker.price || tickerStateRef.current.price;
      let high24h = storeTicker.high24h || tickerStateRef.current.high24h;
      let low24h = storeTicker.low24h || tickerStateRef.current.low24h;
      let volume24h = storeTicker.volume24h || tickerStateRef.current.volume24h;
      const initialChange = storeTicker.change24h || 1.5;
      const openPrice24h = price / (1 + initialChange / 100);

      const timeframeToSeconds = (tf: string): number => {
        const num = parseInt(tf);
        if (tf.endsWith('m')) return num * 60;
        if (tf.endsWith('h')) return num * 3600;
        if (tf.endsWith('d')) return num * 86400;
        return 60;
      };

      const tfSeconds = timeframeToSeconds(timeframe);

      mockInterval = window.setInterval(() => {
        // Random fluctuation of +/- 0.05%
        const variation = (Math.random() * 0.1 - 0.05) / 100;
        price = price * (1 + variation);

        // Update highs and lows
        high24h = Math.max(high24h, price);
        low24h = Math.min(low24h, price);
        volume24h += Math.random() * 0.2; // increment volume

        const currentChange = ((price - openPrice24h) / openPrice24h) * 100;

        setTicker({
          price: parseFloat(price.toFixed(2)),
          change24h: parseFloat(currentChange.toFixed(2)),
          high24h: parseFloat(high24h.toFixed(2)),
          low24h: parseFloat(low24h.toFixed(2)),
          volume24h: parseFloat(volume24h.toFixed(2)),
        });

        // Trigger limit order checking
        checkLimitOrders(price);

        // Generate mock bids and asks (5 levels)
        const bids: OrderBookEntry[] = [];
        const asks: OrderBookEntry[] = [];

        for (let i = 1; i <= 5; i++) {
          // Spread starts at 0.015% and increases with each depth level
          const bidPrice = price * (1 - 0.00015 * i);
          const bidQty = Math.random() * 2.5 + 0.05;
          bids.push([parseFloat(bidPrice.toFixed(2)), parseFloat(bidQty.toFixed(4))]);

          const askPrice = price * (1 + 0.00015 * i);
          const askQty = Math.random() * 2.5 + 0.05;
          asks.push([parseFloat(askPrice.toFixed(2)), parseFloat(askQty.toFixed(4))]);
        }

        updateOrderBook(bids, asks);

        // Update kline data in real-time
        const nowSeconds = Math.floor(Date.now() / 1000);
        const klineStartTime = Math.floor(nowSeconds / tfSeconds) * tfSeconds;

        if (!activeKlineRef.current || activeKlineRef.current.time !== klineStartTime) {
          activeKlineRef.current = {
            time: klineStartTime,
            open: price,
            high: price,
            low: price,
            close: price,
          };
        } else {
          activeKlineRef.current.close = price;
          activeKlineRef.current.high = Math.max(activeKlineRef.current.high, price);
          activeKlineRef.current.low = Math.min(activeKlineRef.current.low, price);
        }
        if (activeKlineRef.current) {
          onKlineTickRef.current?.(activeKlineRef.current);
        }
      }, 200);
    }

    return cleanUp;
  }, [
    symbol,
    timeframe,
    isMockMode,
    setStatus,
    setTicker,
    updateOrderBook,
    checkLimitOrders,
    toggleMockMode,
  ]);
}
