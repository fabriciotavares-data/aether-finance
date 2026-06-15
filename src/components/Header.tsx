import { memo } from 'react';
import { useMarketStore } from '../store/useMarketStore';
import useUserStore from '../store/useUserStore';

const Header = memo(function Header() {
  const status = useMarketStore((state) => state.status);
  const isMockMode = useMarketStore((state) => state.isMockMode);
  const toggleMockMode = useMarketStore((state) => state.toggleMockMode);

  const balanceUSDT = useUserStore((state) => state.balanceUSDT);
  const balanceBTC = useUserStore((state) => state.balanceBTC);

  return (
    <header className="w-full glass-card p-4 flex flex-col md:flex-row items-center justify-between gap-4 mb-4">
      {/* Título */}
      <div className="flex items-center gap-2">
        <h1 className="text-xl md:text-2xl font-bold tracking-widest text-pure-snow font-sans">
          AETHER <span className="text-cyber-teal">//</span> FINANCE
        </h1>
      </div>

      {/* Stats, Toggles, e Saldo */}
      <div className="flex flex-wrap items-center justify-end gap-6 w-full md:w-auto">
        {/* Status de Conexão */}
        <div className="flex items-center gap-2 bg-cyber-black/40 px-3 py-1.5 rounded-lg border border-border-steel/60">
          <span className="text-xs text-muted-silver uppercase tracking-wider font-semibold">
            Status:
          </span>
          <div className="flex items-center gap-2">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                status === 'connected'
                  ? 'bg-emerald-500 animate-pulse-fast shadow-[0_0_8px_#10b981]'
                  : status === 'connecting'
                  ? 'bg-yellow-500 animate-pulse-fast shadow-[0_0_8px_#f59e0b]'
                  : 'bg-cyber-crimson shadow-[0_0_8px_#FF2A54]'
              }`}
            />
            <span className="text-sm font-medium text-pure-snow">
              {status === 'connected' && 'Binance Live'}
              {status === 'connecting' && 'Conectando...'}
              {status === 'disconnected' && 'Offline'}
            </span>
          </div>
        </div>

        {/* Modo Simulado Mock */}
        <div className="flex items-center gap-3 bg-cyber-black/40 px-3 py-1.5 rounded-lg border border-border-steel/60">
          <label htmlFor="mock-toggle" className="text-xs text-muted-silver uppercase tracking-wider font-semibold cursor-pointer">
            Modo Simulado (Mock)
          </label>
          <button
            id="mock-toggle"
            role="switch"
            aria-checked={isMockMode}
            onClick={() => toggleMockMode(!isMockMode)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-cyber-teal ${
              isMockMode ? 'bg-cyber-teal' : 'bg-border-steel'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-cyber-black transition-transform duration-300 ${
                isMockMode ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {/* Saldo Rápido */}
        <div className="flex items-center gap-4 bg-cyber-black/40 px-4 py-1.5 rounded-lg border border-border-steel">
          <div className="text-right">
            <span className="block text-[10px] text-muted-silver uppercase tracking-wider font-semibold">
              Saldo USDT
            </span>
            <span className="text-sm font-mono font-bold text-cyber-teal">
              {balanceUSDT.toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}{' '}
              USDT
            </span>
          </div>
          <div className="h-6 w-px bg-border-steel" />
          <div className="text-right">
            <span className="block text-[10px] text-muted-silver uppercase tracking-wider font-semibold">
              Saldo BTC
            </span>
            <span className="text-sm font-mono font-bold text-pure-snow">
              {balanceBTC.toLocaleString('en-US', {
                minimumFractionDigits: 4,
                maximumFractionDigits: 6,
              })}{' '}
              BTC
            </span>
          </div>
        </div>
      </div>
    </header>
  );
});

export default Header;
