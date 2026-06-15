import { useState, memo } from 'react';
import useUserStore from '../store/useUserStore';

type TabType = 'OPEN_ORDERS' | 'TRADE_HISTORY';

const TradeHistory = memo(function TradeHistory() {
  const openOrders = useUserStore((state) => state.openOrders);
  const tradeHistory = useUserStore((state) => state.tradeHistory);
  const cancelOrder = useUserStore((state) => state.cancelOrder);
  const [activeTab, setActiveTab] = useState<TabType>('OPEN_ORDERS');

  const formatSymbol = (symbol: string) => {
    if (symbol === 'BTCUSDT') return 'BTC/USDT';
    return symbol;
  };

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
    });
  };

  return (
    <div className="w-full glass-card p-4 flex flex-col min-h-[300px]">
      {/* Abas */}
      <div className="flex items-center gap-6 border-b border-border-steel/60 pb-3 mb-4">
        <button
          onClick={() => setActiveTab('OPEN_ORDERS')}
          className={`relative text-sm font-semibold tracking-wider transition-all duration-200 pb-3 -mb-[13px] ${
            activeTab === 'OPEN_ORDERS'
              ? 'text-cyber-teal border-b-2 border-cyber-teal'
              : 'text-muted-silver hover:text-pure-snow'
          }`}
        >
          Ordens Abertas (Limit)
          {openOrders.length > 0 && (
            <span className="ml-2 bg-cyber-teal/20 text-cyber-teal text-xs px-2 py-0.5 rounded-full font-mono font-bold">
              {openOrders.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('TRADE_HISTORY')}
          className={`relative text-sm font-semibold tracking-wider transition-all duration-200 pb-3 -mb-[13px] ${
            activeTab === 'TRADE_HISTORY'
              ? 'text-cyber-teal border-b-2 border-cyber-teal'
              : 'text-muted-silver hover:text-pure-snow'
          }`}
        >
          Histórico de Transações
        </button>
      </div>

      {/* Conteúdo */}
      <div className="flex-1 overflow-x-auto min-w-full">
        {activeTab === 'OPEN_ORDERS' ? (
          openOrders.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-muted-silver text-sm">
              <span>Nenhuma ordem limite aberta no momento.</span>
            </div>
          ) : (
            <table className="min-w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-border-steel/40 text-muted-silver uppercase font-semibold text-[10px] tracking-wider">
                  <th className="py-2">Data/Hora</th>
                  <th className="py-2">Par</th>
                  <th className="py-2">Lado</th>
                  <th className="py-2">Preço (USDT)</th>
                  <th className="py-2">Quantidade (BTC)</th>
                  <th className="py-2">Total (USDT)</th>
                  <th className="py-2 text-right">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-steel/20">
                {openOrders.map((order) => {
                  const total = order.price * order.amount;
                  return (
                    <tr key={order.id} className="hover:bg-cyber-gray/30 transition-colors duration-150">
                      <td className="py-2.5 text-muted-silver">
                        {formatDate(order.timestamp)} {formatTime(order.timestamp)}
                      </td>
                      <td className="py-2.5 font-bold text-pure-snow">
                        {formatSymbol(order.symbol)}
                      </td>
                      <td className="py-2.5">
                        <span
                          className={`font-bold ${
                            order.side === 'BUY' ? 'text-emerald-400' : 'text-cyber-crimson'
                          }`}
                        >
                          {order.side === 'BUY' ? 'COMPRA' : 'VENDA'}
                        </span>
                      </td>
                      <td className="py-2.5 text-pure-snow">
                        {order.price.toLocaleString('en-US', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </td>
                      <td className="py-2.5 text-pure-snow">
                        {order.amount.toFixed(4)}
                      </td>
                      <td className="py-2.5 text-cyber-teal font-semibold">
                        {total.toLocaleString('en-US', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </td>
                      <td className="py-2.5 text-right">
                        <button
                          onClick={() => cancelOrder(order.id)}
                          className="px-2.5 py-1 rounded border border-cyber-crimson/40 text-cyber-crimson hover:bg-cyber-crimson/10 font-sans font-semibold text-[11px] transition-all duration-150"
                        >
                          Cancelar
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )
        ) : tradeHistory.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 text-muted-silver text-sm">
            <span>Nenhuma transação registrada.</span>
          </div>
        ) : (
          <table className="min-w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-border-steel/40 text-muted-silver uppercase font-semibold text-[10px] tracking-wider">
                <th className="py-2">Data/Hora</th>
                <th className="py-2">Par</th>
                <th className="py-2">Tipo</th>
                <th className="py-2">Lado</th>
                <th className="py-2">Preço (USDT)</th>
                <th className="py-2">Quantidade (BTC)</th>
                <th className="py-2">Total Negociado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-steel/20">
              {tradeHistory.map((trade) => (
                <tr key={trade.id} className="hover:bg-cyber-gray/30 transition-colors duration-150">
                  <td className="py-2.5 text-muted-silver">
                    {formatDate(trade.timestamp)} {formatTime(trade.timestamp)}
                  </td>
                  <td className="py-2.5 font-bold text-pure-snow">
                    {formatSymbol(trade.symbol)}
                  </td>
                  <td className="py-2.5 text-muted-silver">
                    {trade.type}
                  </td>
                  <td className="py-2.5">
                    <span
                      className={`font-bold ${
                        trade.side === 'BUY' ? 'text-emerald-400' : 'text-cyber-crimson'
                      }`}
                    >
                      {trade.side === 'BUY' ? 'COMPRAR' : 'VENDER'}
                    </span>
                  </td>
                  <td className="py-2.5 text-pure-snow">
                    {trade.price.toLocaleString('en-US', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </td>
                  <td className="py-2.5 text-pure-snow">
                    {trade.amount.toFixed(4)}
                  </td>
                  <td className="py-2.5 text-cyber-teal font-semibold">
                    {trade.total.toLocaleString('en-US', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}{' '}
                    USDT
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
});

export default TradeHistory;
