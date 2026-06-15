import { memo } from 'react';
import { useMarketStore } from '../store/useMarketStore';

const Ticker = memo(function Ticker() {
  const symbol = useMarketStore((state) => state.symbol);
  const timeframe = useMarketStore((state) => state.timeframe);
  const ticker = useMarketStore((state) => state.ticker);
  const setSymbolAndTimeframe = useMarketStore((state) => state.setSymbolAndTimeframe);
  const { price, change24h, high24h, low24h, volume24h } = ticker;

  // Formata o símbolo de BTCUSDT para BTC / USDT
  const formatSymbol = (sym: string) => {
    if (sym === 'BTCUSDT') return 'BTC / USDT';
    return sym;
  };

  const timeframes = ['1m', '5m', '15m', '1h'];

  const handleTimeframeChange = (tf: string) => {
    setSymbolAndTimeframe(symbol, tf);
  };

  const isPositive = change24h >= 0;

  return (
    <div className="w-full glass-card p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-4">
      {/* Informações de Preço */}
      <div className="flex flex-wrap items-center gap-6">
        <div>
          <span className="block text-xs text-muted-silver uppercase tracking-wider font-semibold">
            Par Ativo
          </span>
          <h2 className="text-lg font-bold text-pure-snow font-mono">
            {formatSymbol(symbol)}
          </h2>
        </div>

        <div className="h-8 w-px bg-border-steel hidden md:block" />

        <div>
          <span className="block text-xs text-muted-silver uppercase tracking-wider font-semibold">
            Preço Atual (USDT)
          </span>
          <div className="text-2xl md:text-3xl font-mono font-bold text-pure-snow tracking-tight">
            {price.toLocaleString('en-US', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </div>
        </div>

        <div className="h-8 w-px bg-border-steel hidden md:block" />

        <div>
          <span className="block text-xs text-muted-silver uppercase tracking-wider font-semibold">
            Variação 24h
          </span>
          <span
            className={`text-base font-mono font-bold ${
              isPositive ? 'text-emerald-400' : 'text-cyber-crimson'
            }`}
          >
            {isPositive ? `+${change24h.toFixed(2)}%` : `${change24h.toFixed(2)}%`}
          </span>
        </div>
      </div>

      {/* Estatísticas de 24h e Timeframe */}
      <div className="flex flex-wrap items-center gap-6 w-full md:w-auto md:justify-end">
        {/* Máxima, Mínima, Volume */}
        <div className="flex items-center gap-4 bg-cyber-black/20 p-2 rounded-lg border border-border-steel/40">
          <div>
            <span className="block text-[10px] text-muted-silver uppercase tracking-wider font-semibold">
              Máxima 24h
            </span>
            <span className="text-xs font-mono font-semibold text-pure-snow">
              {high24h.toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </span>
          </div>
          <div className="h-6 w-px bg-border-steel" />
          <div>
            <span className="block text-[10px] text-muted-silver uppercase tracking-wider font-semibold">
              Mínima 24h
            </span>
            <span className="text-xs font-mono font-semibold text-pure-snow">
              {low24h.toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </span>
          </div>
          <div className="h-6 w-px bg-border-steel" />
          <div>
            <span className="block text-[10px] text-muted-silver uppercase tracking-wider font-semibold">
              Volume 24h (BTC)
            </span>
            <span className="text-xs font-mono font-semibold text-pure-snow">
              {volume24h.toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </span>
          </div>
        </div>

        {/* Seletores de Timeframe */}
        <div className="flex items-center gap-1.5 bg-cyber-black/40 p-1 rounded-lg border border-border-steel">
          {timeframes.map((tf) => (
            <button
              key={tf}
              onClick={() => handleTimeframeChange(tf)}
              className={`px-3 py-1 text-xs font-mono font-semibold rounded transition-all duration-200 ${
                timeframe === tf
                  ? 'bg-cyber-teal text-cyber-black shadow-teal-glow'
                  : 'text-muted-silver hover:text-pure-snow hover:bg-border-steel/50'
              }`}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
});

export default Ticker;
