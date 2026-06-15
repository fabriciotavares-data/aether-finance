import { memo } from 'react';
import { useMarketStore } from '../store/useMarketStore';

const OrderBook = memo(function OrderBook() {
  const bids = useMarketStore((state) => state.bids);
  const asks = useMarketStore((state) => state.asks);
  const ticker = useMarketStore((state) => state.ticker);
  const { price: currentPrice, change24h } = ticker;

  // Pegamos os primeiros 5 níveis
  const activeAsks = asks.slice(0, 5); // Ordenados de preço menor para maior (Binance)
  const activeBids = bids.slice(0, 5); // Ordenados de preço maior para menor (Binance)

  // Calcular profundidade acumulada para Asks
  let cumulativeAskVolume = 0;
  const asksWithDepth = activeAsks.map((entry) => {
    cumulativeAskVolume += entry[1];
    return {
      price: entry[0],
      amount: entry[1],
      cumulativeVolume: cumulativeAskVolume,
    };
  });
  
  const totalAskVolume = cumulativeAskVolume || 1;
  const reversedAsksWithDepth = [...asksWithDepth].reverse(); // Inverte para colocar os preços mais altos no topo

  // Calcular profundidade acumulada para Bids
  let cumulativeBidVolume = 0;
  const bidsWithDepth = activeBids.map((entry) => {
    cumulativeBidVolume += entry[1];
    return {
      price: entry[0],
      amount: entry[1],
      cumulativeVolume: cumulativeBidVolume,
    };
  });
  
  const totalBidVolume = cumulativeBidVolume || 1;

  const isPositive = change24h >= 0;

  return (
    <div className="w-full h-full glass-card p-4 flex flex-col justify-between">
      <div>
        <h3 className="text-sm font-semibold text-pure-snow tracking-wider uppercase mb-3 border-b border-border-steel/50 pb-2">
          Livro de Ofertas
        </h3>

        {/* Rótulos de cabeçalho */}
        <div className="grid grid-cols-2 text-xs font-semibold text-muted-silver tracking-wider uppercase mb-2">
          <span>Preço (USDT)</span>
          <span className="text-right">Quantidade (BTC)</span>
        </div>

        {/* Tabela de Asks (Vendas) */}
        <div className="space-y-0.5 min-h-[105px]">
          {reversedAsksWithDepth.length > 0 ? (
            reversedAsksWithDepth.map((ask, index) => {
              const fillPercentage = (ask.cumulativeVolume / totalAskVolume) * 100;
              return (
                <div
                  key={`ask-${index}-${ask.price}`}
                  className="relative grid grid-cols-2 text-xs font-mono py-0.5 px-1 hover:bg-cyber-crimson/5 transition-colors duration-150"
                  style={{
                    background: `linear-gradient(to left, rgba(255, 42, 84, 0.12) ${fillPercentage}%, transparent ${fillPercentage}%)`,
                  }}
                >
                  <span className="text-cyber-crimson font-medium">
                    {ask.price.toLocaleString('en-US', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </span>
                  <span className="text-right text-pure-snow">
                    {ask.amount.toFixed(4)}
                  </span>
                </div>
              );
            })
          ) : (
            <div className="text-center py-4 text-xs text-muted-silver">
              Aguardando dados...
            </div>
          )}
        </div>
      </div>

      {/* Preço Central */}
      <div className="my-4 py-3 border-y border-border-steel/60 flex items-center justify-between px-2 bg-cyber-black/30 rounded-lg">
        <span className="text-xs text-muted-silver uppercase font-semibold">
          Preço
        </span>
        <div className="flex items-center gap-2">
          <span
            className={`text-xl font-bold font-mono ${
              isPositive ? 'text-cyber-teal drop-shadow-[0_0_8px_rgba(0,242,254,0.3)]' : 'text-cyber-crimson drop-shadow-[0_0_8px_rgba(255,42,84,0.3)]'
            }`}
          >
            {currentPrice.toLocaleString('en-US', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </span>
          <span
            className={`text-xs font-mono font-semibold ${
              isPositive ? 'text-emerald-400' : 'text-cyber-crimson'
            }`}
          >
            {isPositive ? '▲' : '▼'}
          </span>
        </div>
      </div>

      {/* Tabela de Bids (Compras) */}
      <div>
        <div className="space-y-0.5 min-h-[105px]">
          {bidsWithDepth.length > 0 ? (
            bidsWithDepth.map((bid, index) => {
              const fillPercentage = (bid.cumulativeVolume / totalBidVolume) * 100;
              return (
                <div
                  key={`bid-${index}-${bid.price}`}
                  className="relative grid grid-cols-2 text-xs font-mono py-0.5 px-1 hover:bg-emerald-500/5 transition-colors duration-150"
                  style={{
                    background: `linear-gradient(to left, rgba(16, 185, 129, 0.12) ${fillPercentage}%, transparent ${fillPercentage}%)`,
                  }}
                >
                  <span className="text-emerald-400 font-medium">
                    {bid.price.toLocaleString('en-US', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </span>
                  <span className="text-right text-pure-snow">
                    {bid.amount.toFixed(4)}
                  </span>
                </div>
              );
            })
          ) : (
            <div className="text-center py-4 text-xs text-muted-silver">
              Aguardando dados...
            </div>
          )}
        </div>
      </div>
    </div>
  );
});

export default OrderBook;
