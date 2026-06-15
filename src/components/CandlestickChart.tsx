import { useEffect, useRef, useState, memo } from 'react';
import { createChart, ColorType, CandlestickSeries, type IChartApi, type ISeriesApi, type UTCTimestamp } from 'lightweight-charts';
import { useMarketStore } from '../store/useMarketStore';
import { useBinanceWebSocket, type KlineData } from '../hooks/useBinanceWebSocket';

// Utility helper to convert timeframe to seconds
const timeframeToSeconds = (tf: string): number => {
  const num = parseInt(tf);
  if (tf.endsWith('m')) return num * 60;
  if (tf.endsWith('h')) return num * 3600;
  if (tf.endsWith('d')) return num * 86400;
  return 60;
};

const CandlestickChart = memo(function CandlestickChart() {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);

  const symbol = useMarketStore((state) => state.symbol);
  const timeframe = useMarketStore((state) => state.timeframe);
  const [isHistoryLoaded, setIsHistoryLoaded] = useState(false);

  // 1. Listen for real-time kline updates from the websocket or simulation
  useBinanceWebSocket((kline: KlineData) => {
    if (isHistoryLoaded && seriesRef.current) {
      seriesRef.current.update({ ...kline, time: kline.time as UTCTimestamp });
    }
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // 2. Initialize the chart instance
    const chart = createChart(container, {
      width: container.clientWidth,
      height: 400,
      layout: {
        background: { type: ColorType.Solid, color: '#0B0F19' },
        textColor: '#94A3B8',
      },
      grid: {
        vertLines: { color: '#24354F' },
        horzLines: { color: '#24354F' },
      },
      crosshair: {
        mode: 1, // Normal crosshair mode
      },
      rightPriceScale: {
        borderColor: '#24354F',
      },
      timeScale: {
        borderColor: '#24354F',
        timeVisible: true,
        secondsVisible: false,
      },
    });

    // Add Candlestick Series with specified colors
    const candlestickSeries = chart.addSeries(CandlestickSeries, {
      upColor: '#00F2FE',
      downColor: '#FF2A54',
      borderUpColor: '#00F2FE',
      borderDownColor: '#FF2A54',
      wickUpColor: '#00F2FE',
      wickDownColor: '#FF2A54',
    });

    chartRef.current = chart;
    seriesRef.current = candlestickSeries;

    let isMounted = true;
    setIsHistoryLoaded(false);

    // 3. Fetch historical kline data
    const fetchHistory = async () => {
      try {
        const response = await fetch(
          `https://api.binance.com/api/v3/klines?symbol=${symbol}&interval=${timeframe}&limit=100`
        );
        if (!response.ok) {
          throw new Error(`Failed to fetch historical data: ${response.statusText}`);
        }
        const data = await response.json();

        const formattedData: KlineData[] = data.map((d: any) => ({
          time: Math.floor(d[0] / 1000),
          open: parseFloat(d[1]),
          high: parseFloat(d[2]),
          low: parseFloat(d[3]),
          close: parseFloat(d[4]),
        }));

        if (isMounted) {
          candlestickSeries.setData(formattedData.map(d => ({ ...d, time: d.time as UTCTimestamp })));
          setIsHistoryLoaded(true);
        }
      } catch (error) {
        console.warn('Error loading real history from Binance. Generating mock retro history.', error);

        // Generate 100 retro mock candles starting from $65,000
        const mockData: KlineData[] = [];
        const tfSeconds = timeframeToSeconds(timeframe);
        const nowSeconds = Math.floor(Date.now() / 1000);
        let currentPrice = 65000;

        for (let i = 100; i > 0; i--) {
          const time = Math.floor((nowSeconds - i * tfSeconds) / tfSeconds) * tfSeconds;
          const variation = (Math.random() * 0.4 - 0.2) / 100; // +/- 0.2% change per candle
          const open = currentPrice;
          const close = currentPrice * (1 + variation);
          const high = Math.max(open, close) * (1 + Math.random() * 0.1 / 100);
          const low = Math.min(open, close) * (1 - Math.random() * 0.1 / 100);

          mockData.push({
            time,
            open: parseFloat(open.toFixed(2)),
            high: parseFloat(high.toFixed(2)),
            low: parseFloat(low.toFixed(2)),
            close: parseFloat(close.toFixed(2)),
          });

          currentPrice = close;
        }

        if (isMounted) {
          candlestickSeries.setData(mockData.map(d => ({ ...d, time: d.time as UTCTimestamp })));
          setIsHistoryLoaded(true);
        }
      }
    };

    fetchHistory();

    // 4. Implement responsiveness via ResizeObserver
    const resizeObserver = new ResizeObserver((entries) => {
      if (entries.length === 0 || !entries[0].contentRect) return;
      const { width, height } = entries[0].contentRect;
      chart.applyOptions({ width, height: height || 400 });
    });

    resizeObserver.observe(container);

    return () => {
      isMounted = false;
      resizeObserver.disconnect();
      chart.removeSeries(candlestickSeries);
      chart.remove();
      chartRef.current = null;
      seriesRef.current = null;
    };
  }, [symbol, timeframe]);

  return (
    <div className="relative w-full h-[400px] bg-[#0B0F19] rounded-lg border border-[#24354F] overflow-hidden">
      {!isHistoryLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#0B0F19]/80 z-10">
          <div className="flex flex-col items-center space-y-3">
            <div className="w-8 h-8 border-4 border-[#00F2FE] border-t-transparent rounded-full animate-spin"></div>
            <span className="text-[#94A3B8] text-sm font-medium tracking-wide">
              Carregando dados históricos...
            </span>
          </div>
        </div>
      )}
      <div ref={containerRef} className="w-full h-full" />
    </div>
  );
});

export default CandlestickChart;
