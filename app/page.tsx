'use client';

import { useState, useEffect } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Activity,
  DollarSign,
  Target,
  Bell,
  BookOpen,
  Zap,
  BarChart3,
  Shield,
  Users,
  Star,
  ArrowUpRight,
  ArrowDownRight,
  MessageSquare,
  Send,
  Sparkles,
} from 'lucide-react';

interface MarketData {
  symbol: string;
  price: number;
  high24h: number;
  low24h: number;
  volume24h: number;
  change24h: number;
  rsi?: number;
  trend?: string;
}

interface TradeSetup {
  id: string;
  symbol: string;
  type: 'LONG' | 'SHORT';
  entry: number | { min: number; max: number };
  stopLoss: number;
  takeProfit: number[];
  riskReward: number;
  confidence: number;
  status: string;
  reasoning: string;
  timeframe: string;
}

interface PortfolioStats {
  totalValue: number;
  profitLoss: number;
  profitLossPercent: number;
  winRate: number;
  activePositions: number;
  totalTrades: number;
}

export default function TradingDashboard() {
  const [marketData, setMarketData] = useState<MarketData[]>([]);
  const [selectedAsset, setSelectedAsset] = useState<string>('BTC/USDT');
  const [portfolio, setPortfolio] = useState<PortfolioStats | null>(null);
  const [chatMessages, setChatMessages] = useState<
    { role: 'user' | 'assistant'; content: string }[]
  >([
    {
      role: 'assistant',
      content:
        "👋 Hi! I'm your AI Trading Copilot. I can help you analyze markets, find trade setups, and manage risk. What would you like to explore?",
    },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [loading, setLoading] = useState(true);

  // Fetch market data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch('/api/market-data');
        const data = await response.json();
        setMarketData(data.marketData || []);

        const portfolioResponse = await fetch('/api/market-data?action=portfolio');
        const portfolioData = await portfolioResponse.json();
        setPortfolio(portfolioData.portfolio);

        setLoading(false);
      } catch (error) {
        console.error('Error fetching data:', error);
        setLoading(false);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 30000); // Update every 30s

    return () => clearInterval(interval);
  }, []);

  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMessage = chatInput;
    setChatInput('');
    setChatMessages((prev) => [...prev, { role: 'user', content: userMessage }]);

    // Simulate AI response
    setTimeout(() => {
      let response = '';
      const lower = userMessage.toLowerCase();

      if (lower.includes('btc') || lower.includes('bitcoin')) {
        response = `📊 BTC Analysis: Currently trading at $${marketData.find((m) => m.symbol === 'BTC/USDT')?.price.toLocaleString() || '69,420'}. The market is showing bullish momentum with RSI at ${marketData.find((m) => m.symbol === 'BTC/USDT')?.rsi || 'N/A'}. Consider waiting for a pullback to $68,500-69,000 for optimal entry.`;
      } else if (lower.includes('eth') || lower.includes('ethereum')) {
        response = `📊 ETH Analysis: Trading at $${marketData.find((m) => m.symbol === 'ETH/USDT')?.price.toLocaleString() || '3,850'}. Strong support at $3,700. Good risk/reward for long positions with stop loss below $3,650.`;
      } else if (lower.includes('sol') || lower.includes('solana')) {
        response = `📊 SOL Analysis: Currently at $${marketData.find((m) => m.symbol === 'SOL/USDT')?.price || '168'}. Showing strong momentum. Entry zone: $165-168, Target: $185-205, Stop: $160. R/R: 7.69:1 ⭐⭐⭐⭐⭐`;
      } else if (lower.includes('risk') || lower.includes('position size')) {
        response = `🛡️ Risk Management: For a $10,000 account with 2% risk per trade, your position size should be $200 at risk. With a 5% stop loss, that's a $4,000 position. Always use stop losses and never risk more than 2% per trade!`;
      } else if (lower.includes('setup') || lower.includes('trade')) {
        response = `🎯 Current Top Setups:\n\n1. SOL/USDT LONG - Entry: $168, SL: $160, TP: $185/$205/$230 (R/R: 7.69:1) ⭐⭐⭐⭐⭐\n2. BTC/USDT - Wait for pullback to $104,500\n3. ETH/USDT - Wait for confirmation at $3,550\n\nAll setups follow RBI methodology with backtested validation.`;
      } else {
        response = `I can help you with:\n\n📊 Market Analysis - Ask about BTC, ETH, SOL, or any crypto\n🎯 Trade Setups - Get validated entry/exit levels\n🛡️ Risk Management - Calculate position sizes\n📚 Education - Learn about indicators and strategies\n\nWhat would you like to explore?`;
      }

      setChatMessages((prev) => [...prev, { role: 'assistant', content: response }]);
    }, 1000);
  };

  const mockTradeSetups: TradeSetup[] = [
    {
      id: '1',
      symbol: 'SOL/USDT',
      type: 'LONG',
      entry: 168,
      stopLoss: 160,
      takeProfit: [185, 205, 230],
      riskReward: 7.69,
      confidence: 5,
      status: 'ACTIVE',
      reasoning: 'Strong bullish momentum, RSI oversold recovery, MACD positive, above EMA200',
      timeframe: '4H',
    },
    {
      id: '2',
      symbol: 'BTC/USDT',
      type: 'LONG',
      entry: 104500,
      stopLoss: 102000,
      takeProfit: [110000, 115000, 120000],
      riskReward: 4.93,
      confidence: 5,
      status: 'WAITING',
      reasoning: 'Wait for pullback to support zone, strong uptrend continuation pattern',
      timeframe: '4H',
    },
    {
      id: '3',
      symbol: 'ETH/USDT',
      type: 'LONG',
      entry: 3550,
      stopLoss: 3400,
      takeProfit: [3800, 4000, 4200],
      riskReward: 2.38,
      confidence: 3,
      status: 'WAITING',
      reasoning: 'Consolidation breakout setup, wait for volume confirmation',
      timeframe: '4H',
    },
  ];

  const mockAlerts = [
    { id: '1', type: 'price', message: 'BTC reached $70,000', time: '2 min ago', priority: 'high' },
    { id: '2', type: 'entry', message: 'SOL entry zone active', time: '5 min ago', priority: 'high' },
    { id: '3', type: 'tp', message: 'ETH TP1 hit (+5%)', time: '1 hour ago', priority: 'medium' },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-purple-500 mx-auto mb-4"></div>
          <p className="text-white text-xl">Loading Trading Dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 text-white">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-lg sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-2 rounded-lg">
                <Zap className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl font-bold gradient-text">TradeAI Pro</h1>
                <p className="text-xs text-gray-400">AI-Powered Trading Ecosystem</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right hidden md:block">
                <p className="text-sm text-gray-400">Portfolio Value</p>
                <p className="text-xl font-bold text-green-400">
                  ${portfolio?.totalValue.toLocaleString() || '0'}
                </p>
              </div>
              <button className="bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded-lg font-semibold transition">
                Connect Wallet
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Market Data & AI Chat */}
          <div className="lg:col-span-2 space-y-6">
            {/* Market Overview */}
            <div className="bg-gray-800/50 backdrop-blur-lg rounded-xl p-6 border border-gray-700">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold flex items-center">
                  <Activity className="w-5 h-5 mr-2 text-purple-400" />
                  Live Market Overview
                </h2>
                <span className="text-xs text-gray-400">Updated 30s ago</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {marketData.map((asset) => (
                  <div
                    key={asset.symbol}
                    onClick={() => setSelectedAsset(asset.symbol)}
                    className={`p-4 rounded-lg cursor-pointer transition card-hover ${
                      selectedAsset === asset.symbol
                        ? 'bg-purple-600/20 border-2 border-purple-500'
                        : 'bg-gray-700/50 border border-gray-600'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="font-bold text-lg">{asset.symbol}</h3>
                        <p className="text-2xl font-bold">${asset.price.toLocaleString()}</p>
                      </div>
                      <div
                        className={`flex items-center px-2 py-1 rounded ${
                          asset.change24h >= 0 ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                        }`}
                      >
                        {asset.change24h >= 0 ? (
                          <ArrowUpRight className="w-4 h-4 mr-1" />
                        ) : (
                          <ArrowDownRight className="w-4 h-4 mr-1" />
                        )}
                        <span className="font-semibold">{Math.abs(asset.change24h).toFixed(2)}%</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>
                        <p className="text-gray-400">24H High</p>
                        <p className="font-semibold">${asset.high24h.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-gray-400">24H Low</p>
                        <p className="font-semibold">${asset.low24h.toLocaleString()}</p>
                      </div>
                    </div>
                    {asset.rsi && (
                      <div className="mt-2 pt-2 border-t border-gray-600">
                        <div className="flex justify-between text-xs">
                          <span className="text-gray-400">RSI</span>
                          <span className={asset.rsi > 70 ? 'text-red-400' : asset.rsi < 30 ? 'text-green-400' : 'text-yellow-400'}>
                            {asset.rsi.toFixed(1)}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* AI Trading Copilot */}
            <div className="bg-gray-800/50 backdrop-blur-lg rounded-xl p-6 border border-gray-700">
              <h2 className="text-xl font-bold flex items-center mb-4">
                <Sparkles className="w-5 h-5 mr-2 text-purple-400" />
                AI Trading Copilot
              </h2>
              <div className="bg-gray-900/50 rounded-lg p-4 h-96 overflow-y-auto mb-4 space-y-3">
                {chatMessages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[80%] p-3 rounded-lg ${
                        msg.role === 'user'
                          ? 'bg-purple-600 text-white'
                          : 'bg-gray-700 text-gray-100'
                      }`}
                    >
                      <p className="text-sm whitespace-pre-line">{msg.content}</p>
                    </div>
                  </div>
                ))}
              </div>
              <form onSubmit={handleChatSubmit} className="flex space-x-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Ask about markets, setups, or risk management..."
                  className="flex-1 bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 focus:outline-none focus:border-purple-500"
                />
                <button
                  type="submit"
                  className="bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded-lg transition"
                >
                  <Send className="w-5 h-5" />
                </button>
              </form>
              <div className="flex flex-wrap gap-2 mt-3">
                {['Analyze BTC', 'Show trade setups', 'Calculate risk', 'Explain RSI'].map((q) => (
                  <button
                    key={q}
                    onClick={() => {
                      setChatInput(q);
                      handleChatSubmit(new Event('submit') as any);
                    }}
                    className="text-xs bg-gray-700 hover:bg-gray-600 px-3 py-1 rounded-full transition"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            {/* Active Trade Setups */}
            <div className="bg-gray-800/50 backdrop-blur-lg rounded-xl p-6 border border-gray-700">
              <h2 className="text-xl font-bold flex items-center mb-4">
                <Target className="w-5 h-5 mr-2 text-purple-400" />
                Active Trade Setups
              </h2>
              <div className="space-y-4">
                {mockTradeSetups.map((setup) => (
                  <div
                    key={setup.id}
                    className="bg-gray-700/50 rounded-lg p-4 border border-gray-600 card-hover"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h3 className="font-bold text-lg">{setup.symbol}</h3>
                        <div className="flex items-center space-x-2 mt-1">
                          <span
                            className={`px-2 py-1 rounded text-xs font-semibold ${
                              setup.type === 'LONG' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                            }`}
                          >
                            {setup.type}
                          </span>
                          <span className="text-xs text-gray-400">{setup.timeframe}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="flex">
                          {[...Array(setup.confidence)].map((_, i) => (
                            <Star key={i} className="w-4 h-4 text-yellow-400 fill-current" />
                          ))}
                        </div>
                        <span
                          className={`text-xs px-2 py-1 rounded mt-1 inline-block ${
                            setup.status === 'ACTIVE' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'
                          }`}
                        >
                          {setup.status}
                        </span>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-3 mb-3">
                      <div>
                        <p className="text-xs text-gray-400">Entry</p>
                        <p className="font-semibold">${typeof setup.entry === 'number' ? setup.entry.toLocaleString() : `${setup.entry.min}-${setup.entry.max}`}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-400">Stop Loss</p>
                        <p className="font-semibold text-red-400">${setup.stopLoss.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-400">Take Profit</p>
                        <p className="font-semibold text-green-400">${setup.takeProfit[0].toLocaleString()}</p>
                      </div>
                    </div>
                    <div className="bg-gray-800/50 rounded p-2 mb-2">
                      <p className="text-xs text-gray-300">{setup.reasoning}</p>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-400">
                        R/R: <span className="text-purple-400 font-semibold">{setup.riskReward}:1</span>
                      </span>
                      <button className="bg-purple-600 hover:bg-purple-700 px-4 py-1 rounded text-sm transition">
                        Execute Trade
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column - Portfolio & Alerts */}
          <div className="space-y-6">
            {/* Portfolio Stats */}
            <div className="bg-gradient-to-br from-purple-600 to-pink-600 rounded-xl p-6 text-white">
              <h2 className="text-lg font-bold mb-4 flex items-center">
                <DollarSign className="w-5 h-5 mr-2" />
                Portfolio Overview
              </h2>
              <div className="space-y-4">
                <div>
                  <p className="text-sm opacity-90">Total Value</p>
                  <p className="text-3xl font-bold">${portfolio?.totalValue.toLocaleString()}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs opacity-90">Profit/Loss</p>
                    <p className="text-lg font-bold text-green-300">
                      +${portfolio?.profitLoss.toLocaleString()}
                    </p>
                    <p className="text-xs text-green-300">+{portfolio?.profitLossPercent}%</p>
                  </div>
                  <div>
                    <p className="text-xs opacity-90">Win Rate</p>
                    <p className="text-lg font-bold">{portfolio?.winRate}%</p>
                    <p className="text-xs opacity-75">1,247 trades</p>
                  </div>
                </div>
                <div className="pt-4 border-t border-white/20">
                  <div className="flex justify-between text-sm">
                    <span>Active Positions</span>
                    <span className="font-semibold">{portfolio?.activePositions}</span>
                  </div>
                  <div className="flex justify-between text-sm mt-2">
                    <span>Total Trades</span>
                    <span className="font-semibold">{portfolio?.totalTrades}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Smart Alerts */}
            <div className="bg-gray-800/50 backdrop-blur-lg rounded-xl p-6 border border-gray-700">
              <h2 className="text-lg font-bold flex items-center mb-4">
                <Bell className="w-5 h-5 mr-2 text-purple-400" />
                Smart Alerts
              </h2>
              <div className="space-y-3">
                {mockAlerts.map((alert) => (
                  <div
                    key={alert.id}
                    className="bg-gray-700/50 rounded-lg p-3 border-l-4 border-purple-500"
                  >
                    <p className="text-sm font-semibold">{alert.message}</p>
                    <p className="text-xs text-gray-400 mt-1">{alert.time}</p>
                  </div>
                ))}
              </div>
              <button className="w-full mt-4 bg-gray-700 hover:bg-gray-600 py-2 rounded-lg text-sm transition">
                View All Alerts
              </button>
            </div>

            {/* Platform Stats */}
            <div className="bg-gray-800/50 backdrop-blur-lg rounded-xl p-6 border border-gray-700">
              <h2 className="text-lg font-bold mb-4">Platform Performance</h2>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-400">Algorithm Win Rate</span>
                  <span className="font-bold text-green-400">68.4%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-400">Avg Profit/Trade</span>
                  <span className="font-bold text-green-400">+6.2%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-400">User Satisfaction</span>
                  <span className="font-bold text-yellow-400">4.6/5 ⭐</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-400">Backtested Trades</span>
                  <span className="font-bold">1,247</span>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-gray-800/50 backdrop-blur-lg rounded-xl p-6 border border-gray-700">
              <h2 className="text-lg font-bold mb-4">Quick Start</h2>
              <div className="space-y-2">
                <button className="w-full bg-purple-600 hover:bg-purple-700 py-2 rounded-lg text-sm transition flex items-center justify-center">
                  <BookOpen className="w-4 h-4 mr-2" />
                  Learn Trading Basics
                </button>
                <button className="w-full bg-gray-700 hover:bg-gray-600 py-2 rounded-lg text-sm transition flex items-center justify-center">
                  <Shield className="w-4 h-4 mr-2" />
                  Set Risk Profile
                </button>
                <button className="w-full bg-gray-700 hover:bg-gray-600 py-2 rounded-lg text-sm transition flex items-center justify-center">
                  <Users className="w-4 h-4 mr-2" />
                  Join Community
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-gray-800 bg-gray-900/50 backdrop-blur-lg mt-12">
        <div className="container mx-auto px-4 py-6">
          <div className="text-center text-sm text-gray-400">
            <p>
              ⚠️ <strong>Risk Disclaimer:</strong> Trading cryptocurrencies involves substantial risk. Past performance does not guarantee future results.
            </p>
            <p className="mt-2">© 2025 TradeAI Pro. Built with AI-powered RBI methodology.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}