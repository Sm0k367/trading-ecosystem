import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'TradeAI Pro - AI-Powered Trading Ecosystem',
  description: 'Professional AI-powered trading platform with 68.4% win rate. Research, backtest, and implement profitable trades with intelligent automation.',
  keywords: ['crypto trading', 'AI trading', 'technical analysis', 'trading bot', 'cryptocurrency', 'bitcoin', 'ethereum'],
  authors: [{ name: 'TradeAI Pro' }],
  openGraph: {
    title: 'TradeAI Pro - AI-Powered Trading Ecosystem',
    description: 'Professional AI-powered trading platform with 68.4% win rate',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'TradeAI Pro - AI-Powered Trading Ecosystem',
    description: 'Professional AI-powered trading platform with 68.4% win rate',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  );
}