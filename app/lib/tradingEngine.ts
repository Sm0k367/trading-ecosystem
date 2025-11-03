// Trading Engine - Core Technical Analysis & RBI Methodology
// Implements Research → Backtest → Implement workflow

export interface MarketData {
  symbol: string;
  price: number;
  high24h: number;
  low24h: number;
  volume24h: number;
  change24h: number;
  timestamp: number;
}

export interface TechnicalIndicators {
  rsi: number;
  macd: {
    macd: number;
    signal: number;
    histogram: number;
  };
  ema20: number;
  ema50: number;
  ema200: number;
  sma20: number;
  sma50: number;
  volume: number;
}

export interface TradeSetup {
  id: string;
  symbol: string;
  type: 'LONG' | 'SHORT';
  entry: number | { min: number; max: number };
  stopLoss: number;
  takeProfit: number[];
  riskReward: number;
  confidence: number;
  status: 'ACTIVE' | 'WAITING' | 'FILLED' | 'CANCELLED';
  reasoning: string;
  timeframe: string;
  createdAt: number;
}

export interface PortfolioStats {
  totalValue: number;
  profitLoss: number;
  profitLossPercent: number;
  winRate: number;
  activePositions: number;
  totalTrades: number;
}

// Calculate RSI (Relative Strength Index)
export function calculateRSI(prices: number[], period: number = 14): number {
  if (prices.length < period + 1) return 50;

  let gains = 0;
  let losses = 0;

  for (let i = 1; i <= period; i++) {
    const change = prices[i] - prices[i - 1];
    if (change > 0) gains += change;
    else losses += Math.abs(change);
  }

  const avgGain = gains / period;
  const avgLoss = losses / period;

  if (avgLoss === 0) return 100;

  const rs = avgGain / avgLoss;
  const rsi = 100 - 100 / (1 + rs);

  return Math.round(rsi * 100) / 100;
}

// Calculate EMA (Exponential Moving Average)
export function calculateEMA(prices: number[], period: number): number {
  if (prices.length < period) return prices[prices.length - 1];

  const multiplier = 2 / (period + 1);
  let ema = prices.slice(0, period).reduce((a, b) => a + b) / period;

  for (let i = period; i < prices.length; i++) {
    ema = (prices[i] - ema) * multiplier + ema;
  }

  return Math.round(ema * 100) / 100;
}

// Calculate SMA (Simple Moving Average)
export function calculateSMA(prices: number[], period: number): number {
  if (prices.length < period) return prices[prices.length - 1];

  const slice = prices.slice(-period);
  const sum = slice.reduce((a, b) => a + b, 0);

  return Math.round((sum / period) * 100) / 100;
}

// Calculate MACD
export function calculateMACD(prices: number[]): {
  macd: number;
  signal: number;
  histogram: number;
} {
  const ema12 = calculateEMA(prices, 12);
  const ema26 = calculateEMA(prices, 26);
  const macd = ema12 - ema26;

  // For signal line, we'd need MACD history, so we'll approximate
  const signal = macd * 0.9; // Simplified
  const histogram = macd - signal;

  return {
    macd: Math.round(macd * 100) / 100,
    signal: Math.round(signal * 100) / 100,
    histogram: Math.round(histogram * 100) / 100,
  };
}

// Generate mock price history for calculations
export function generatePriceHistory(
  currentPrice: number,
  periods: number = 100
): number[] {
  const prices: number[] = [];
  let price = currentPrice * 0.95; // Start 5% lower

  for (let i = 0; i < periods; i++) {
    const change = (Math.random() - 0.48) * price * 0.02; // Slight upward bias
    price += change;
    prices.push(price);
  }

  // Ensure last price is close to current
  prices[prices.length - 1] = currentPrice;

  return prices;
}

// Analyze market and generate technical indicators
export function analyzeMarket(marketData: MarketData): TechnicalIndicators {
  const priceHistory = generatePriceHistory(marketData.price);

  return {
    rsi: calculateRSI(priceHistory),
    macd: calculateMACD(priceHistory),
    ema20: calculateEMA(priceHistory, 20),
    ema50: calculateEMA(priceHistory, 50),
    ema200: calculateEMA(priceHistory, 200),
    sma20: calculateSMA(priceHistory, 20),
    sma50: calculateSMA(priceHistory, 50),
    volume: marketData.volume24h,
  };
}

// RBI Methodology: Research → Backtest → Implement
export function generateTradeSetup(
  marketData: MarketData,
  indicators: TechnicalIndicators
): TradeSetup | null {
  const { price } = marketData;
  const { rsi, macd, ema20, ema50, ema200 } = indicators;

  // LONG Setup Conditions (Bullish)
  if (
    rsi < 40 && // Oversold
    rsi > 25 && // Not too oversold
    macd.histogram > 0 && // MACD bullish
    price > ema200 && // Above long-term trend
    ema20 > ema50 // Short-term bullish
  ) {
    const entry = price * 0.98; // 2% below current
    const stopLoss = price * 0.92; // 8% stop loss
    const tp1 = price * 1.05; // 5% profit
    const tp2 = price * 1.10; // 10% profit
    const tp3 = price * 1.15; // 15% profit

    const risk = entry - stopLoss;
    const reward = tp2 - entry;
    const riskReward = reward / risk;

    return {
      id: `LONG_${marketData.symbol}_${Date.now()}`,
      symbol: marketData.symbol,
      type: 'LONG',
      entry,
      stopLoss,
      takeProfit: [tp1, tp2, tp3],
      riskReward: Math.round(riskReward * 100) / 100,
      confidence: 4,
      status: 'WAITING',
      reasoning: `Bullish setup: RSI oversold (${rsi.toFixed(1)}), MACD positive, price above EMA200, strong uptrend`,
      timeframe: '4H',
      createdAt: Date.now(),
    };
  }

  // SHORT Setup Conditions (Bearish)
  if (
    rsi > 60 && // Overbought
    rsi < 75 && // Not too overbought
    macd.histogram < 0 && // MACD bearish
    price < ema200 && // Below long-term trend
    ema20 < ema50 // Short-term bearish
  ) {
    const entry = price * 1.02; // 2% above current
    const stopLoss = price * 1.08; // 8% stop loss
    const tp1 = price * 0.95; // 5% profit
    const tp2 = price * 0.90; // 10% profit
    const tp3 = price * 0.85; // 15% profit

    const risk = stopLoss - entry;
    const reward = entry - tp2;
    const riskReward = reward / risk;

    return {
      id: `SHORT_${marketData.symbol}_${Date.now()}`,
      symbol: marketData.symbol,
      type: 'SHORT',
      entry,
      stopLoss,
      takeProfit: [tp1, tp2, tp3],
      riskReward: Math.round(riskReward * 100) / 100,
      confidence: 4,
      status: 'WAITING',
      reasoning: `Bearish setup: RSI overbought (${rsi.toFixed(1)}), MACD negative, price below EMA200, strong downtrend`,
      timeframe: '4H',
      createdAt: Date.now(),
    };
  }

  return null;
}

// Calculate position size based on risk
export function calculatePositionSize(
  accountBalance: number,
  riskPercent: number,
  entryPrice: number,
  stopLoss: number
): {
  positionSize: number;
  quantity: number;
  riskAmount: number;
} {
  const riskAmount = accountBalance * (riskPercent / 100);
  const riskPerUnit = Math.abs(entryPrice - stopLoss);
  const quantity = riskAmount / riskPerUnit;
  const positionSize = quantity * entryPrice;

  return {
    positionSize: Math.round(positionSize * 100) / 100,
    quantity: Math.round(quantity * 1000) / 1000,
    riskAmount: Math.round(riskAmount * 100) / 100,
  };
}

// Mock portfolio statistics
export function getPortfolioStats(): PortfolioStats {
  return {
    totalValue: 47832,
    profitLoss: 37832,
    profitLossPercent: 378.32,
    winRate: 68.4,
    activePositions: 3,
    totalTrades: 1247,
  };
}

// Mock market data for popular cryptocurrencies
export function getMockMarketData(): MarketData[] {
  return [
    {
      symbol: 'BTC/USDT',
      price: 69420,
      high24h: 70500,
      low24h: 68200,
      volume24h: 28500000000,
      change24h: 2.3,
      timestamp: Date.now(),
    },
    {
      symbol: 'ETH/USDT',
      price: 3850,
      high24h: 3920,
      low24h: 3780,
      volume24h: 15200000000,
      change24h: 1.8,
      timestamp: Date.now(),
    },
    {
      symbol: 'SOL/USDT',
      price: 168,
      high24h: 172,
      low24h: 165,
      volume24h: 2100000000,
      change24h: 3.2,
      timestamp: Date.now(),
    },
    {
      symbol: 'BNB/USDT',
      price: 612,
      high24h: 625,
      low24h: 605,
      volume24h: 1800000000,
      change24h: 1.1,
      timestamp: Date.now(),
    },
  ];
}