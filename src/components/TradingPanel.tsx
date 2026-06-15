import { useState, useEffect, memo, type FormEvent } from 'react';
import { useMarketStore } from '../store/useMarketStore';
import useUserStore, { type OrderSide, type OrderType } from '../store/useUserStore';

const TradingPanel = memo(function TradingPanel() {
  const ticker = useMarketStore((state) => state.ticker);
  const symbol = useMarketStore((state) => state.symbol);
  const balanceUSDT = useUserStore((state) => state.balanceUSDT);
  const balanceBTC = useUserStore((state) => state.balanceBTC);
  const placeOrder = useUserStore((state) => state.placeOrder);

  const [side, setSide] = useState<OrderSide>('BUY');
  const [type, setType] = useState<OrderType>('LIMIT');
  const [priceInput, setPriceInput] = useState<string>('');
  const [amountInput, setAmountInput] = useState<string>('');
  
  const [feedback, setFeedback] = useState<{ success: boolean; message: string } | null>(null);

  // Preenche o input de preço com o preço atual do ticker quando o componente carrega
  // ou quando o usuário muda de MARKET para LIMIT
  useEffect(() => {
    if (priceInput === '' && ticker.price > 0) {
      setPriceInput(ticker.price.toString());
    }
  }, [ticker.price]);

  // Se mudar para LIMIT e o preço estiver vazio, coloca o preço atual
  const handleTypeChange = (newType: OrderType) => {
    setType(newType);
    if (newType === 'LIMIT' && (priceInput === '' || parseFloat(priceInput) === 0)) {
      setPriceInput(ticker.price.toString());
    }
  };

  const handlePercentageClick = (percentage: number) => {
    const factor = percentage / 100;
    if (side === 'BUY') {
      const targetPrice = type === 'LIMIT' ? parseFloat(priceInput) : ticker.price;
      if (isNaN(targetPrice) || targetPrice <= 0) {
        setFeedback({ success: false, message: 'Insira um preço válido primeiro.' });
        return;
      }
      // Calcula quanto BTC pode comprar com a porcentagem do saldo USDT
      const targetUSDT = balanceUSDT * factor;
      const btcAmount = targetUSDT / targetPrice;
      // Trunca para 6 casas decimais para evitar problemas de arredondamento
      setAmountInput((Math.floor(btcAmount * 1000000) / 1000000).toString());
    } else {
      // Venda de BTC: usa porcentagem do saldo BTC diretamente
      const btcAmount = balanceBTC * factor;
      setAmountInput((Math.floor(btcAmount * 1000000) / 1000000).toString());
    }
  };

  // Preço efetivo usado no cálculo e execução
  const effectivePrice = type === 'LIMIT' ? parseFloat(priceInput) : ticker.price;
  const amount = parseFloat(amountInput) || 0;
  const totalCost = (effectivePrice || 0) * amount;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    const parsedPrice = type === 'LIMIT' ? parseFloat(priceInput) : ticker.price;
    const parsedAmount = parseFloat(amountInput);

    if (isNaN(parsedPrice) || parsedPrice <= 0) {
      setFeedback({ success: false, message: 'Insira um preço válido.' });
      return;
    }
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setFeedback({ success: false, message: 'Insira uma quantidade válida.' });
      return;
    }

    const result = placeOrder(side, type, parsedPrice, parsedAmount, symbol);
    
    setFeedback(result);

    if (result.success) {
      // Limpa a quantidade após sucesso
      setAmountInput('');
      // Limpa feedback após 4 segundos
      setTimeout(() => {
        setFeedback(null);
      }, 4000);
    }
  };

  const activeBalance = side === 'BUY' ? balanceUSDT : balanceBTC;
  const activeCurrency = side === 'BUY' ? 'USDT' : 'BTC';

  return (
    <div className="w-full glass-card p-4 flex flex-col justify-between h-full">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {/* Tabs de Compra / Venda */}
        <div className="grid grid-cols-2 gap-2 p-1 bg-cyber-black/50 rounded-lg border border-border-steel">
          <button
            type="button"
            onClick={() => {
              setSide('BUY');
              setFeedback(null);
            }}
            className={`py-2 rounded-md font-bold text-sm tracking-wider transition-all duration-200 ${
              side === 'BUY'
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 shadow-[0_0_10px_rgba(16,185,129,0.15)]'
                : 'text-muted-silver hover:text-pure-snow'
            }`}
          >
            COMPRAR
          </button>
          <button
            type="button"
            onClick={() => {
              setSide('SELL');
              setFeedback(null);
            }}
            className={`py-2 rounded-md font-bold text-sm tracking-wider transition-all duration-200 ${
              side === 'SELL'
                ? 'bg-cyber-crimson/20 text-cyber-crimson border border-cyber-crimson/40 shadow-[0_0_10px_rgba(255,42,84,0.15)]'
                : 'text-muted-silver hover:text-pure-snow'
            }`}
          >
            VENDER
          </button>
        </div>

        {/* Tabs de Tipo de Ordem */}
        <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
          <button
            type="button"
            onClick={() => handleTypeChange('LIMIT')}
            className={`py-1.5 rounded transition-all duration-200 ${
              type === 'LIMIT'
                ? 'bg-border-steel text-pure-snow border border-cyber-teal/30'
                : 'text-muted-silver hover:text-pure-snow'
            }`}
          >
            LIMITE
          </button>
          <button
            type="button"
            onClick={() => handleTypeChange('MARKET')}
            className={`py-1.5 rounded transition-all duration-200 ${
              type === 'MARKET'
                ? 'bg-border-steel text-pure-snow border border-cyber-teal/30'
                : 'text-muted-silver hover:text-pure-snow'
            }`}
          >
            MERCADO
          </button>
        </div>

        {/* Saldo Disponível */}
        <div className="flex justify-between items-center text-xs mt-1 bg-cyber-black/20 p-2 rounded border border-border-steel/40">
          <span className="text-muted-silver font-medium">Disponível:</span>
          <span className="font-mono font-bold text-pure-snow">
            {activeBalance.toLocaleString('en-US', {
              minimumFractionDigits: side === 'BUY' ? 2 : 4,
              maximumFractionDigits: side === 'BUY' ? 2 : 6,
            })}{' '}
            {activeCurrency}
          </span>
        </div>

        {/* Inputs */}
        <div className="space-y-3">
          {/* Preço (USDT) */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="price-input" className="text-xs font-semibold text-muted-silver uppercase tracking-wider">
              Preço (USDT)
            </label>
            <div className="relative">
              {type === 'MARKET' ? (
                <div className="w-full bg-cyber-black/40 border border-border-steel/60 rounded-lg p-2.5 text-sm font-mono text-muted-silver italic">
                  Preço de Mercado (~{ticker.price.toLocaleString('en-US', { minimumFractionDigits: 2 })})
                </div>
              ) : (
                <input
                  id="price-input"
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  placeholder="0.00"
                  value={priceInput}
                  onChange={(e) => setPriceInput(e.target.value)}
                  className="w-full bg-cyber-black/60 border border-border-steel focus:border-cyber-teal rounded-lg p-2.5 text-sm font-mono text-pure-snow focus:outline-none focus:ring-1 focus:ring-cyber-teal transition-all duration-200"
                />
              )}
            </div>
          </div>

          {/* Quantidade (BTC) */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="amount-input" className="text-xs font-semibold text-muted-silver uppercase tracking-wider">
              Quantidade (BTC)
            </label>
            <input
              id="amount-input"
              type="number"
              step="0.0001"
              min="0.0001"
              required
              placeholder="0.0000"
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value)}
              className="w-full bg-cyber-black/60 border border-border-steel focus:border-cyber-teal rounded-lg p-2.5 text-sm font-mono text-pure-snow focus:outline-none focus:ring-1 focus:ring-cyber-teal transition-all duration-200"
            />
          </div>
        </div>

        {/* Atalhos de Porcentagem */}
        <div className="grid grid-cols-4 gap-1.5">
          {[25, 50, 75, 100].map((percent) => (
            <button
              key={percent}
              type="button"
              onClick={() => handlePercentageClick(percent)}
              className="py-1 text-[11px] font-semibold font-mono border border-border-steel/80 rounded hover:border-cyber-teal/50 hover:bg-cyber-teal/5 text-muted-silver hover:text-pure-snow transition-all duration-150"
            >
              {percent}%
            </button>
          ))}
        </div>

        <div className="h-px bg-border-steel/60 my-1" />

        {/* Total (USDT) */}
        <div className="flex justify-between items-center bg-cyber-black/40 p-2.5 rounded-lg border border-border-steel/50">
          <span className="text-xs font-semibold text-muted-silver uppercase tracking-wider">
            Total Estimado
          </span>
          <span className="text-sm font-mono font-bold text-cyber-teal">
            {totalCost.toLocaleString('en-US', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}{' '}
            USDT
          </span>
        </div>

        {/* Botão de Ação principal */}
        <button
          type="submit"
          className={`w-full py-3 rounded-lg font-bold text-sm tracking-widest uppercase text-cyber-black transition-all duration-300 transform active:scale-95 ${
            side === 'BUY'
              ? 'bg-gradient-to-r from-emerald-400 to-teal-500 hover:shadow-[0_0_15px_rgba(16,185,129,0.4)]'
              : 'bg-gradient-to-r from-cyber-crimson to-[#d91b42] hover:shadow-[0_0_15px_rgba(255,42,84,0.4)]'
          }`}
        >
          {side === 'BUY' ? 'Comprar BTC' : 'Vender BTC'}
        </button>
      </form>

      {/* Feedbacks de sucesso / erro */}
      {feedback && (
        <div
          className={`mt-4 p-3 rounded-lg border text-xs font-medium ${
            feedback.success
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
              : 'bg-cyber-crimson/10 border-cyber-crimson/30 text-cyber-crimson'
          }`}
        >
          {feedback.message}
        </div>
      )}
    </div>
  );
});

export default TradingPanel;
