"use client";

import { useState } from "react";
import { useAccount } from "wagmi";

export default function TradePage() {
  const { address, isConnected } = useAccount();
  const [fromToken, setFromToken] = useState("USDC");
  const [toToken, setToToken] = useState("WATCH");
  const [fromAmount, setFromAmount] = useState("");
  const [toAmount, setToAmount] = useState("");

  // Taux de change simplifié pour la démo
  const exchangeRate = 5; // 1 USDC = 5 WATCH

  const handleFromAmountChange = (value: string) => {
    setFromAmount(value);
    if (value) {
      const calculated = (parseFloat(value) * exchangeRate).toFixed(2);
      setToAmount(calculated);
    } else {
      setToAmount("");
    }
  };

  const handleSwap = () => {
    if (!isConnected) {
      alert("Please connect your wallet first");
      return;
    }
    if (!fromAmount || parseFloat(fromAmount) <= 0) {
      alert("Please enter a valid amount");
      return;
    }
    alert(
      `Swapping ${fromAmount} ${fromToken} for ${toAmount} ${toToken} - Feature coming soon!`,
    );
    // TODO: Implement actual Uniswap swap logic
  };

  const switchTokens = () => {
    setFromToken(toToken);
    setToToken(fromToken);
    setFromAmount(toAmount);
    setToAmount(fromAmount);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-12 text-center">
          <h1 className="text-5xl font-bold text-white mb-4">
            💱 Token Trading (DEX)
          </h1>
          <p className="text-xl text-slate-300">
            Trade WATCH tokens on Uniswap V3 - Powered by on-chain liquidity
          </p>
        </div>

        {/* Trading Interface */}
        <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-8 border border-slate-700 shadow-2xl">
          {/* Pool Info */}
          <div className="mb-8 p-4 bg-blue-500/10 border border-blue-500/30 rounded-xl">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-slate-400">Pool Liquidity</div>
                <div className="text-2xl font-bold text-white">
                  $250,000 USD
                </div>
              </div>
              <div>
                <div className="text-sm text-slate-400">24h Volume</div>
                <div className="text-2xl font-bold text-white">$12,500 USD</div>
              </div>
              <div>
                <div className="text-sm text-slate-400">Fee Tier</div>
                <div className="text-2xl font-bold text-white">0.3%</div>
              </div>
            </div>
          </div>

          {/* From Token */}
          <div className="mb-2">
            <label className="block text-sm text-slate-400 mb-2">From</label>
            <div className="bg-slate-900/50 rounded-xl p-4 border border-slate-700">
              <div className="flex items-center justify-between mb-2">
                <input
                  type="number"
                  value={fromAmount}
                  onChange={(e) => handleFromAmountChange(e.target.value)}
                  placeholder="0.0"
                  className="bg-transparent text-3xl text-white outline-none w-full"
                />
                <div className="flex items-center space-x-2 bg-slate-800 rounded-lg px-4 py-2">
                  <div className="text-2xl">
                    {fromToken === "USDC" ? "💵" : "⌚"}
                  </div>
                  <span className="font-bold text-white">{fromToken}</span>
                </div>
              </div>
              <div className="text-sm text-slate-400">
                Balance: {isConnected ? "10,000 " + fromToken : "Not connected"}
              </div>
            </div>
          </div>

          {/* Switch Button */}
          <div className="flex justify-center -my-2 relative z-10">
            <button
              onClick={switchTokens}
              className="bg-slate-700 hover:bg-slate-600 text-white p-3 rounded-xl border-4 border-slate-800 transition-colors"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4"
                />
              </svg>
            </button>
          </div>

          {/* To Token */}
          <div className="mb-6">
            <label className="block text-sm text-slate-400 mb-2">To</label>
            <div className="bg-slate-900/50 rounded-xl p-4 border border-slate-700">
              <div className="flex items-center justify-between mb-2">
                <input
                  type="number"
                  value={toAmount}
                  readOnly
                  placeholder="0.0"
                  className="bg-transparent text-3xl text-white outline-none w-full"
                />
                <div className="flex items-center space-x-2 bg-slate-800 rounded-lg px-4 py-2">
                  <div className="text-2xl">
                    {toToken === "WATCH" ? "⌚" : "💵"}
                  </div>
                  <span className="font-bold text-white">{toToken}</span>
                </div>
              </div>
              <div className="text-sm text-slate-400">
                Balance: {isConnected ? "50,000 " + toToken : "Not connected"}
              </div>
            </div>
          </div>

          {/* Exchange Rate */}
          {fromAmount && (
            <div className="mb-6 p-4 bg-slate-900/50 rounded-xl border border-slate-700">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400">Exchange Rate</span>
                <span className="text-white font-semibold">
                  1 {fromToken} = {fromToken === "USDC" ? "5" : "0.2"} {toToken}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm mt-2">
                <span className="text-slate-400">Price Impact</span>
                <span className="text-green-400">{"<"}0.1%</span>
              </div>
              <div className="flex items-center justify-between text-sm mt-2">
                <span className="text-slate-400">Network Fee</span>
                <span className="text-white">~$2.50</span>
              </div>
            </div>
          )}

          {/* Swap Button */}
          <button
            onClick={handleSwap}
            disabled={!isConnected || !fromAmount}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:from-slate-700 disabled:to-slate-700 disabled:cursor-not-allowed text-white text-xl font-bold py-4 rounded-xl transition-all"
          >
            {!isConnected
              ? "Connect Wallet to Trade"
              : !fromAmount
                ? "Enter an amount"
                : "Swap Tokens"}
          </button>

          {/* Warning */}
          <div className="mt-6 p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-xl">
            <div className="flex items-start space-x-3">
              <div className="text-xl">⚠️</div>
              <div className="text-sm text-slate-300">
                <strong>KYC Required:</strong> Only whitelisted addresses can
                trade WATCH tokens. Make sure your wallet is KYC verified in the
                Admin panel.
              </div>
            </div>
          </div>
        </div>

        {/* DEX Info */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-slate-800/30 backdrop-blur-sm rounded-xl p-6 border border-slate-700 text-center">
            <div className="text-3xl mb-2">🦄</div>
            <div className="text-lg font-bold text-white mb-1">Uniswap V3</div>
            <div className="text-sm text-slate-400">
              Built on battle-tested DEX
            </div>
          </div>
          <div className="bg-slate-800/30 backdrop-blur-sm rounded-xl p-6 border border-slate-700 text-center">
            <div className="text-3xl mb-2">🔒</div>
            <div className="text-lg font-bold text-white mb-1">
              On-Chain KYC
            </div>
            <div className="text-sm text-slate-400">
              Compliance enforced in smart contracts
            </div>
          </div>
          <div className="bg-slate-800/30 backdrop-blur-sm rounded-xl p-6 border border-slate-700 text-center">
            <div className="text-3xl mb-2">💧</div>
            <div className="text-lg font-bold text-white mb-1">
              Deep Liquidity
            </div>
            <div className="text-sm text-slate-400">
              $250K+ in liquidity pool
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
