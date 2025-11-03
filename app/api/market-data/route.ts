import { NextResponse } from 'next/server';
import {
  getMockMarketData,
  analyzeMarket,
  generateTradeSetup,
  getPortfolioStats,
  type MarketData,
} from '@/app/lib/tradingEngine';

export const dynamic = 'force-dynamic';

// GET /api/market-data - Get current market data and analysis
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const symbol = searchParams.get('symbol');
    const action = searchParams.get('action');

    // Get all market data
    const marketData = getMockMarketData();

    // If specific symbol requested
    if (symbol) {
      const asset = marketData.find((m) => m.symbol === symbol);
      if (!asset) {
        return NextResponse.json(
          { error: 'Symbol not found' },
          { status: 404 }
        );
      }

      // Analyze the asset
      const indicators = analyzeMarket(asset);
      const tradeSetup = generateTradeSetup(asset, indicators);

      return NextResponse.json({
        marketData: asset,
        indicators,
        tradeSetup,
      });
    }

    // If portfolio stats requested
    if (action === 'portfolio') {
      const stats = getPortfolioStats();
      return NextResponse.json({ portfolio: stats });
    }

    // Return all market data with basic analysis
    const analyzed = marketData.map((asset) => {
      const indicators = analyzeMarket(asset);
      return {
        ...asset,
        rsi: indicators.rsi,
        trend: indicators.ema20 > indicators.ema50 ? 'BULLISH' : 'BEARISH',
      };
    });

    return NextResponse.json({
      marketData: analyzed,
      timestamp: Date.now(),
    });
  } catch (error) {
    console.error('Market data API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/market-data - Analyze specific asset or generate trade setup
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { symbol, action } = body;

    if (!symbol) {
      return NextResponse.json(
        { error: 'Symbol is required' },
        { status: 400 }
      );
    }

    const marketData = getMockMarketData();
    const asset = marketData.find((m) => m.symbol === symbol);

    if (!asset) {
      return NextResponse.json({ error: 'Symbol not found' }, { status: 404 });
    }

    const indicators = analyzeMarket(asset);

    if (action === 'analyze') {
      return NextResponse.json({
        symbol,
        marketData: asset,
        indicators,
        analysis: {
          trend:
            indicators.ema20 > indicators.ema50
              ? 'BULLISH'
              : 'BEARISH',
          strength:
            indicators.rsi > 70
              ? 'OVERBOUGHT'
              : indicators.rsi < 30
              ? 'OVERSOLD'
              : 'NEUTRAL',
          momentum: indicators.macd.histogram > 0 ? 'POSITIVE' : 'NEGATIVE',
        },
      });
    }

    if (action === 'trade-setup') {
      const tradeSetup = generateTradeSetup(asset, indicators);
      return NextResponse.json({
        symbol,
        tradeSetup,
        indicators,
      });
    }

    return NextResponse.json({
      symbol,
      marketData: asset,
      indicators,
    });
  } catch (error) {
    console.error('Market data POST error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}