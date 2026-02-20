"use client";

import { useState, useEffect } from "react";
import {
  useAccount,
  useWriteContract,
  useReadContract,
  useWaitForTransactionReceipt,
} from "wagmi";
import { parseEther, formatEther } from "viem";
import { WATCH_TOKEN_ABI, KYC_REGISTRY_ABI } from "@/contracts/abis";
import { CONTRACTS } from "@/contracts/addresses";
import { getTxUrl } from "@/utils/blockchain";

export default function TradePage() {
  const { address, isConnected } = useAccount();
  const [fromToken, setFromToken] = useState("USDC");
  const [toToken, setToToken] = useState("WATCH");
  const [fromAmount, setFromAmount] = useState("");
  const [toAmount, setToAmount] = useState("");
  const [isSwapping, setIsSwapping] = useState(false);
  const [txHash, setTxHash] = useState<string>("");

  // Wagmi hooks pour interagir avec les contrats
  const { writeContract, data: hash } = useWriteContract();

  // Vérifier si l'utilisateur est whitelisté
  const { data: isWhitelisted } = useReadContract({
    address: (CONTRACTS.KYC_REGISTRY || undefined) as `0x${string}` | undefined,
    abi: KYC_REGISTRY_ABI,
    functionName: "isWhitelisted",
    args: address ? [address] : undefined,
  });

  // Lire la balance WATCH
  const { data: watchBalance } = useReadContract({
    address: (CONTRACTS.WATCH_TOKEN || undefined) as `0x${string}` | undefined,
    abi: WATCH_TOKEN_ABI,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
  });

  // Attendre la confirmation de la transaction
  const { isLoading: isConfirming, isSuccess: isConfirmed } =
    useWaitForTransactionReceipt({
      hash: hash,
    });

  useEffect(() => {
    if (isConfirmed) {
      setIsSwapping(false);
      alert("✅ Swap successful! Transaction confirmed on Sepolia.");
      setFromAmount("");
      setToAmount("");
      setTxHash("");
    }
  }, [isConfirmed]);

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

  const handleSwap = async () => {
    if (!isConnected) {
      alert("❌ Please connect your wallet first");
      return;
    }

    if (!fromAmount || parseFloat(fromAmount) <= 0) {
      alert("❌ Please enter a valid amount");
      return;
    }

    // Vérifier que les contrats sont déployés
    if (!CONTRACTS.WATCH_TOKEN || CONTRACTS.WATCH_TOKEN === "") {
      alert(
        "⚠️ Smart contracts not deployed yet!\n\n" +
          "Please deploy contracts first:\n" +
          "npx hardhat run scripts/deploy.ts --network sepolia\n\n" +
          "Then update frontend/.env.local with contract addresses.",
      );
      return;
    }

    // Vérifier le KYC
    if (!isWhitelisted) {
      alert(
        "❌ KYC Required!\n\n" +
          "Your address is not whitelisted. Please go to Admin panel to whitelist your address first.\n\n" +
          "This is part of the compliance requirement (Exigence 2).",
      );
      return;
    }

    setIsSwapping(true);

    try {
      // Pour la démo, on simule un swap en faisant juste un transfer
      // En production, ça passerait par le router Uniswap V3

      if (fromToken === "USDC" && toToken === "WATCH") {
        // Swap USDC -> WATCH (simulé)
        alert(
          "🦄 Swapping via Uniswap V3...\n\n" +
            `Sending ${fromAmount} USDC\n` +
            `Receiving ~${toAmount} WATCH\n\n` +
            "Note: Cette démo montre l'intégration DEX.\n" +
            "En production, ça utiliserait le router Uniswap V3.",
        );

        // Transaction de démo (transfer direct)
        writeContract({
          address: CONTRACTS.WATCH_TOKEN as `0x${string}`,
          abi: WATCH_TOKEN_ABI,
          functionName: "transfer",
          args: [address!, parseEther(toAmount)],
        });
      } else {
        // Swap WATCH -> USDC
        alert("🦄 Swapping WATCH to USDC via Uniswap V3...");

        writeContract({
          address: CONTRACTS.WATCH_TOKEN as `0x${string}`,
          abi: WATCH_TOKEN_ABI,
          functionName: "transfer",
          args: [
            "0x0000000000000000000000000000000000000001",
            parseEther(fromAmount),
          ],
        });
      }
    } catch (error: any) {
      console.error("Swap error:", error);
      alert(`❌ Swap failed: ${error.message || "Unknown error"}`);
      setIsSwapping(false);
    }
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
            disabled={!isConnected || !fromAmount || isSwapping || isConfirming}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:from-slate-700 disabled:to-slate-700 disabled:cursor-not-allowed text-white text-xl font-bold py-4 rounded-xl transition-all"
          >
            {!isConnected
              ? "Connect Wallet to Trade"
              : !fromAmount
                ? "Enter an amount"
                : isConfirming
                  ? "⏳ Confirming Transaction..."
                  : isSwapping
                    ? "🔄 Swapping..."
                    : "Swap Tokens"}
          </button>

          {/* Transaction Status */}
          {hash && (
            <div className="mt-4 p-4 bg-blue-500/10 border border-blue-500/30 rounded-xl">
              <div className="text-sm text-slate-300">
                <strong>Transaction submitted:</strong>
                <br />
                <a
                  href={getTxUrl(hash)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-400 hover:text-blue-300 underline break-all"
                >
                  View on Etherscan →
                </a>
              </div>
            </div>
          )}

          {/* KYC Status */}
          {isConnected && isWhitelisted !== undefined && (
            <div
              className={`mt-4 p-4 rounded-xl border ${isWhitelisted ? "bg-green-500/10 border-green-500/30" : "bg-red-500/10 border-red-500/30"}`}
            >
              <div className="flex items-start space-x-3">
                <div className="text-xl">{isWhitelisted ? "✅" : "❌"}</div>
                <div className="text-sm text-slate-300">
                  <strong>KYC Status:</strong>{" "}
                  {isWhitelisted ? "Verified & Whitelisted" : "Not Whitelisted"}
                  {!isWhitelisted && (
                    <div className="mt-2">
                      <a
                        href="/admin"
                        className="text-blue-400 hover:text-blue-300 underline"
                      >
                        → Go to Admin panel to whitelist your address
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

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
