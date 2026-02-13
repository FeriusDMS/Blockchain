"use client";

import { useEffect, useState } from "react";
import { useAccount } from "wagmi";

interface NFT {
  id: number;
  brand: string;
  model: string;
  serialNumber: string;
  appraisalValue: string;
  manufactureYear: number;
  condition: string;
}

export default function PortfolioPage() {
  const { address, isConnected } = useAccount();
  const [watchBalance, setWatchBalance] = useState("50000");
  const [nfts, setNfts] = useState<NFT[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isConnected) {
      fetchPortfolio();
    }
  }, [isConnected, address]);

  const fetchPortfolio = async () => {
    try {
      // Mock data pour la démo - en production, fetch depuis votre API
      const mockNFTs: NFT[] = [
        {
          id: 1,
          brand: "Rolex",
          model: "Submariner 116610LN",
          serialNumber: "RS123456",
          appraisalValue: "12000",
          manufactureYear: 2020,
          condition: "Excellent",
        },
        {
          id: 2,
          brand: "Omega",
          model: "Speedmaster Professional",
          serialNumber: "OS789012",
          appraisalValue: "6500",
          manufactureYear: 2019,
          condition: "Mint",
        },
      ];
      setNfts(mockNFTs);
    } catch (error) {
      console.error("Error fetching portfolio:", error);
    } finally {
      setLoading(false);
    }
  };

  const totalPortfolioValue =
    parseFloat(watchBalance) * 0.2 +
    nfts.reduce((acc, nft) => acc + parseFloat(nft.appraisalValue), 0);

  if (!isConnected) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center px-4">
        <div className="text-center">
          <div className="text-8xl mb-6">👛</div>
          <h2 className="text-3xl font-bold text-white mb-4">
            Wallet Not Connected
          </h2>
          <p className="text-xl text-slate-400 mb-8">
            Please connect your wallet to view your portfolio
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-5xl font-bold text-white mb-4">
            📊 Your Portfolio
          </h1>
          <p className="text-xl text-slate-300">
            Track your WATCH tokens and luxury watch NFTs
          </p>
        </div>

        {/* Total Value Card */}
        <div className="bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl p-8 mb-8 shadow-2xl">
          <div className="text-sm text-white/70 mb-2">
            Total Portfolio Value
          </div>
          <div className="text-5xl font-bold text-white mb-4">
            ${totalPortfolioValue.toLocaleString()}
          </div>
          <div className="flex items-center space-x-2 text-white/90">
            <div className="text-sm">
              Wallet: {address?.slice(0, 6)}...{address?.slice(-4)}
            </div>
          </div>
        </div>

        {/* Token Holdings */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-white mb-4">
            🪙 Token Holdings
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 border border-slate-700">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="text-4xl">⌚</div>
                  <div>
                    <div className="text-lg font-bold text-white">WATCH</div>
                    <div className="text-sm text-slate-400">
                      LuxeWatch Token
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-white">
                    {parseFloat(watchBalance).toLocaleString()}
                  </div>
                  <div className="text-sm text-slate-400">
                    ${(parseFloat(watchBalance) * 0.2).toLocaleString()}
                  </div>
                </div>
              </div>
              <div className="pt-4 border-t border-slate-700">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">24h Change</span>
                  <span className="text-green-400">+5.2%</span>
                </div>
                <div className="flex justify-between text-sm mt-2">
                  <span className="text-slate-400">Price</span>
                  <span className="text-white">$0.20</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 border border-slate-700">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="text-4xl">💵</div>
                  <div>
                    <div className="text-lg font-bold text-white">USDC</div>
                    <div className="text-sm text-slate-400">USD Coin</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-white">10,000</div>
                  <div className="text-sm text-slate-400">$10,000</div>
                </div>
              </div>
              <div className="pt-4 border-t border-slate-700">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">24h Change</span>
                  <span className="text-white">0.0%</span>
                </div>
                <div className="flex justify-between text-sm mt-2">
                  <span className="text-slate-400">Price</span>
                  <span className="text-white">$1.00</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* NFT Collection */}
        <div>
          <h2 className="text-2xl font-bold text-white mb-4">
            🎨 Your Watch NFT Collection
          </h2>

          {loading ? (
            <div className="text-center py-20">
              <div className="text-4xl mb-4">⏳</div>
              <p className="text-slate-400">Loading your NFTs...</p>
            </div>
          ) : nfts.length === 0 ? (
            <div className="bg-slate-800/30 backdrop-blur-sm rounded-xl p-12 border border-slate-700 text-center">
              <div className="text-6xl mb-4">📦</div>
              <h3 className="text-xl font-bold text-white mb-2">No NFTs Yet</h3>
              <p className="text-slate-400 mb-6">
                Visit the marketplace to buy your first luxury watch NFT
              </p>
              <a
                href="/marketplace"
                className="inline-block bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
              >
                Browse Marketplace
              </a>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {nfts.map((nft) => (
                <div
                  key={nft.id}
                  className="bg-slate-800/50 backdrop-blur-sm rounded-xl overflow-hidden border border-slate-700 hover:border-blue-500 transition-all"
                >
                  {/* NFT Image */}
                  <div className="bg-gradient-to-br from-purple-600 to-pink-600 h-64 flex items-center justify-center">
                    <div className="text-center text-white">
                      <div className="text-6xl mb-4">⌚</div>
                      <div className="text-sm font-mono">NFT #{nft.id}</div>
                    </div>
                  </div>

                  {/* NFT Details */}
                  <div className="p-6">
                    <div className="mb-4">
                      <div className="text-sm text-slate-400 mb-1">
                        {nft.brand}
                      </div>
                      <h3 className="text-xl font-bold text-white mb-2">
                        {nft.model}
                      </h3>
                      <div className="text-sm text-slate-400">
                        S/N: {nft.serialNumber}
                      </div>
                    </div>

                    <div className="space-y-2 pt-4 border-t border-slate-700">
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-400">Value</span>
                        <span className="text-white font-semibold">
                          ${parseFloat(nft.appraisalValue).toLocaleString()}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-400">Year</span>
                        <span className="text-white">
                          {nft.manufactureYear}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-400">Condition</span>
                        <span className="text-green-400">{nft.condition}</span>
                      </div>
                    </div>

                    <button className="w-full mt-4 bg-slate-700 hover:bg-slate-600 text-white py-2 rounded-lg font-semibold transition-colors">
                      List for Sale
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Transaction History */}
        <div className="mt-12">
          <h2 className="text-2xl font-bold text-white mb-4">
            📜 Recent Transactions
          </h2>
          <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-700 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-900/50">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-400">
                      Type
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-400">
                      Asset
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-400">
                      Amount
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-400">
                      Date
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-400">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700">
                  <tr className="hover:bg-slate-700/30">
                    <td className="px-6 py-4 text-white">Buy</td>
                    <td className="px-6 py-4 text-white">WATCH</td>
                    <td className="px-6 py-4 text-white">10,000</td>
                    <td className="px-6 py-4 text-slate-400">2 days ago</td>
                    <td className="px-6 py-4">
                      <span className="bg-green-500/20 text-green-400 px-3 py-1 rounded-full text-sm">
                        Completed
                      </span>
                    </td>
                  </tr>
                  <tr className="hover:bg-slate-700/30">
                    <td className="px-6 py-4 text-white">Mint</td>
                    <td className="px-6 py-4 text-white">NFT #1</td>
                    <td className="px-6 py-4 text-white">1</td>
                    <td className="px-6 py-4 text-slate-400">5 days ago</td>
                    <td className="px-6 py-4">
                      <span className="bg-green-500/20 text-green-400 px-3 py-1 rounded-full text-sm">
                        Completed
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
