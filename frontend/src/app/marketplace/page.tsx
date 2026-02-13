"use client";

import { useEffect, useState } from "react";
import { useAccount } from "wagmi";

interface NFTListing {
  id: number;
  tokenId: number;
  brand: string;
  model: string;
  price: string;
  seller: string;
  active: boolean;
}

export default function MarketplacePage() {
  const { address, isConnected } = useAccount();
  const [listings, setListings] = useState<NFTListing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchListings();
  }, []);

  const fetchListings = async () => {
    try {
      // Mock data pour la démo - en production, fetch depuis votre API
      const mockListings: NFTListing[] = [
        {
          id: 1,
          tokenId: 1,
          brand: "Rolex",
          model: "Submariner 116610LN",
          price: "0.05",
          seller: "0x1234...5678",
          active: true,
        },
        {
          id: 2,
          tokenId: 2,
          brand: "Patek Philippe",
          model: "Nautilus 5711/1A",
          price: "0.15",
          seller: "0xabcd...efgh",
          active: true,
        },
        {
          id: 3,
          tokenId: 3,
          brand: "Audemars Piguet",
          model: "Royal Oak 15500ST",
          price: "0.08",
          seller: "0x9876...4321",
          active: true,
        },
      ];
      setListings(mockListings);
    } catch (error) {
      console.error("Error fetching listings:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleBuy = async (listingId: number, price: string) => {
    if (!isConnected) {
      alert("Please connect your wallet first");
      return;
    }
    alert(`Buying NFT for ${price} ETH - Feature coming soon!`);
    // TODO: Implement actual buy logic with WatchMarketplace contract
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-5xl font-bold text-white mb-4">
            🏪 Luxury Watch Marketplace
          </h1>
          <p className="text-xl text-slate-300">
            Buy and sell tokenized luxury watches - Only for KYC verified users
          </p>
        </div>

        {/* Stats Banner */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 border border-slate-700">
            <div className="text-3xl mb-2">📊</div>
            <div className="text-2xl font-bold text-white">
              {listings.length}
            </div>
            <div className="text-slate-400">Active Listings</div>
          </div>
          <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 border border-slate-700">
            <div className="text-3xl mb-2">💎</div>
            <div className="text-2xl font-bold text-white">
              {listings
                .reduce((acc, l) => acc + parseFloat(l.price), 0)
                .toFixed(2)}{" "}
              ETH
            </div>
            <div className="text-slate-400">Total Volume</div>
          </div>
          <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 border border-slate-700">
            <div className="text-3xl mb-2">✅</div>
            <div className="text-2xl font-bold text-white">
              {isConnected ? "Verified" : "Not Connected"}
            </div>
            <div className="text-slate-400">KYC Status</div>
          </div>
        </div>

        {/* Listings Grid */}
        {loading ? (
          <div className="text-center py-20">
            <div className="text-4xl mb-4">⏳</div>
            <p className="text-slate-400">Loading marketplace...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {listings.map((listing) => (
              <div
                key={listing.id}
                className="bg-slate-800/50 backdrop-blur-sm rounded-xl overflow-hidden border border-slate-700 hover:border-blue-500 transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/20"
              >
                {/* NFT Image Placeholder */}
                <div className="bg-gradient-to-br from-blue-600 to-purple-600 h-64 flex items-center justify-center">
                  <div className="text-center text-white">
                    <div className="text-6xl mb-4">⌚</div>
                    <div className="text-sm font-mono">
                      NFT #{listing.tokenId}
                    </div>
                  </div>
                </div>

                {/* NFT Details */}
                <div className="p-6">
                  <div className="mb-4">
                    <div className="text-sm text-slate-400 mb-1">
                      {listing.brand}
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">
                      {listing.model}
                    </h3>
                    <div className="text-sm text-slate-400">
                      Seller: {listing.seller}
                    </div>
                  </div>

                  {/* Price and Buy Button */}
                  <div className="flex items-center justify-between pt-4 border-t border-slate-700">
                    <div>
                      <div className="text-sm text-slate-400">Price</div>
                      <div className="text-2xl font-bold text-white">
                        {listing.price} ETH
                      </div>
                    </div>
                    <button
                      onClick={() => handleBuy(listing.id, listing.price)}
                      disabled={!isConnected}
                      className="bg-blue-600 hover:bg-blue-700 disabled:bg-slate-700 disabled:cursor-not-allowed text-white px-6 py-3 rounded-lg font-semibold transition-colors"
                    >
                      {isConnected ? "Buy Now" : "Connect Wallet"}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Info Banner */}
        <div className="mt-12 bg-blue-500/10 border border-blue-500/30 rounded-xl p-6">
          <div className="flex items-start space-x-4">
            <div className="text-3xl">ℹ️</div>
            <div>
              <h3 className="text-lg font-semibold text-white mb-2">
                Compliance Notice
              </h3>
              <p className="text-slate-300">
                All buyers and sellers must be KYC verified and whitelisted to
                participate in the marketplace. Transactions are enforced
                on-chain via smart contracts.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
