import Header from './components/Header';
import Ticker from './components/Ticker';
import OrderBook from './components/OrderBook';
import CandlestickChart from './components/CandlestickChart';
import TradingPanel from './components/TradingPanel';
import TradeHistory from './components/TradeHistory';
import { useBinanceWebSocket } from './hooks/useBinanceWebSocket';

function App() {
  // Inicia a escuta em tempo real do WebSocket da Binance
  useBinanceWebSocket();

  return (
    <div className="min-h-screen bg-cyber-void text-pure-snow font-sans p-4 md:p-6 flex flex-col gap-4">
      {/* Header no topo */}
      <Header />

      {/* Grid responsivo do terminal de trading */}
      <main className="grid grid-cols-1 lg:grid-cols-4 gap-4 flex-1">
        {/* Coluna 1: Livro de Ofertas */}
        <div className="lg:col-span-1 flex flex-col h-full">
          <OrderBook />
        </div>

        {/* Coluna 2 (Central): Ticker, Gráfico e Histórico */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          <Ticker />
          <CandlestickChart />
          <TradeHistory />
        </div>

        {/* Coluna 3: Painel de Negociação */}
        <div className="lg:col-span-1 flex flex-col h-full">
          <TradingPanel />
        </div>
      </main>
    </div>
  );
}

export default App;
