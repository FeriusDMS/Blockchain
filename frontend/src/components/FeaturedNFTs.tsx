"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import Link from "next/link";

interface NFT {
  tokenId: number;
  brand: string;
  model: string;
  price: string;
  image: string;
  owner: string;
}

export function FeaturedNFTs() {
  const [nfts, setNfts] = useState<NFT[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNFTs();
  }, []);

  const fetchNFTs = async () => {
    try {
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/api/nfts?limit=4`,
      );
      setNfts(response.data);
    } catch (error) {
      console.error("Failed to fetch NFTs:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center py-12">Loading...</div>;
  }

  return (
    <section>
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold">Featured Watches</h2>
        <Link
          href="/marketplace"
          className="text-yellow-500 hover:text-yellow-400"
        >
          View All →
        </Link>
      </div>
      <div className="grid md:grid-cols-4 gap-6">
        {nfts.map((nft) => (
          <div
            key={nft.tokenId}
            className="bg-gray-800 rounded-xl overflow-hidden border border-gray-700 hover:border-yellow-500 transition"
          >
            <div className="h-48 bg-gray-700 flex items-center justify-center">
              <span className="text-6xl">⌚</span>
            </div>
            <div className="p-4">
              <h3 className="font-bold text-lg mb-1">{nft.brand}</h3>
              <p className="text-gray-400 text-sm mb-3">{nft.model}</p>
              <div className="flex justify-between items-center">
                <span className="text-yellow-500 font-bold">
                  ${(parseFloat(nft.price) / 1e18).toLocaleString()}
                </span>
                <Link
                  href={`/marketplace/${nft.tokenId}`}
                  className="bg-yellow-500 hover:bg-yellow-600 text-black text-sm px-4 py-2 rounded-lg transition"
                >
                  View
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
