"use client";

import { useEffect, useState } from "react";
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { formatEther } from "viem";
import { WATCH_NFT_ABI, WATCH_MARKETPLACE_ABI, KYC_REGISTRY_ABI } from "@/contracts/abis";
import { CONTRACTS } from "@/contracts/addresses";
import { getTxUrl } from "@/utils/blockchain";

export default function MarketplacePage() {
  const { address, isConnected } = useAccount();
  const [nftIds, setNftIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [buyingId, setBuyingId] = useState<number | null>(null);

  const { data: hash, writeContract } = useWriteContract();
  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({ hash });

  // Read total NFT supply on-chain
  const { data: totalSupply } = useReadContract({
    address: (CONTRACTS.WATCH_NFT || undefined) as `0x${string}` | undefined,
    abi: WATCH_NFT_ABI,
    functionName: "totalSupply",
  });

  // Read KYC status
  const { data: isWhitelisted } = useReadContract({
    address: (CONTRACTS.KYC_REGISTRY || undefined) as `0x${string}` | undefined,
    abi: KYC_REGISTRY_ABI,
    functionName: "isWhitelisted",
    args: address ? [address] : undefined,
  });

  useEffect(() => {
    if (totalSupply === undefined && CONTRACTS.WATCH_NFT) return; // still loading
    const count = Number(totalSupply || 0);
    setNftIds(Array.from({ length: count }, (_, i) => i + 1));
    setLoading(false);
  }, [totalSupply]);

  useEffect(() => {
    if (!CONTRACTS.WATCH_NFT) setLoading(false);
  }, []);

  useEffect(() => {
    if (isConfirmed && buyingId !== null) {
      alert("✅ NFT purchased successfully!");
      setBuyingId(null);
      window.location.reload();
    }
  }, [isConfirmed, buyingId]);

  const handleBuy = (tokenId: number, price: bigint) => {
    if (!isConnected) { alert("Please connect your wallet first"); return; }
    if (!isWhitelisted) { alert("❌ KYC Required! Go to Admin panel to whitelist your address."); return; }
    if (!CONTRACTS.WATCH_MARKETPLACE) { alert("⚠️ Marketplace contract not deployed!"); return; }
    setBuyingId(tokenId);
    try {
      writeContract({
        address: CONTRACTS.WATCH_MARKETPLACE as `0x${string}`,
        abi: WATCH_MARKETPLACE_ABI,
        functionName: "buyNFT",
        args: [BigInt(tokenId)],
        value: price,
      });
    } catch (e: any) { console.error(e); setBuyingId(null); }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-12">
          <h1 className="text-5xl font-bold text-white mb-4">🏪 Luxury Watch Marketplace</h1>
          <p className="text-xl text-slate-300">Buy and sell tokenized luxury watches — Only for KYC verified users</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 border border-slate-700">
            <div className="text-3xl mb-2">📊</div>
            <div className="text-2xl font-bold text-white">{nftIds.length}</div>
            <div className="text-slate-400">Total NFTs Minted</div>
          </div>
          <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 border border-slate-700">
            <div className="text-3xl mb-2">🔗</div>
            <div className="text-2xl font-bold text-white">{CONTRACTS.WATCH_NFT ? "On-chain" : "Not deployed"}</div>
            <div className="text-slate-400">Data Source</div>
          </div>
          <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 border border-slate-700">
            <div className="text-3xl mb-2">✅</div>
            <div className="text-2xl font-bold text-white">{!isConnected ? "Not Connected" : isWhitelisted ? "Verified" : "Not Whitelisted"}</div>
            <div className="text-slate-400">KYC Status</div>
          </div>
        </div>

        {hash && (
          <div className="mb-6 p-4 bg-blue-500/10 border border-blue-500/30 rounded-xl">
            <strong>{isConfirming ? "⏳ Transaction pending..." : isConfirmed ? "✅ Confirmed!" : "📤 Submitted"}</strong><br />
            <a href={getTxUrl(hash)} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-blue-300 underline break-all">View on Explorer →</a>
          </div>
        )}

        {loading ? (
          <div className="text-center py-20"><div className="text-4xl mb-4">⏳</div><p className="text-slate-400">Loading from blockchain...</p></div>
        ) : nftIds.length === 0 ? (
          <div className="text-center py-20 bg-slate-800/30 rounded-xl border border-slate-700">
            <div className="text-6xl mb-4">📦</div>
            <h3 className="text-xl font-bold text-white mb-2">No NFTs Minted Yet</h3>
            <p className="text-slate-400">{CONTRACTS.WATCH_NFT ? "Mint watch NFTs via the deploy scripts to populate the marketplace." : "Set contract addresses in .env.local after deployment."}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {nftIds.map((id) => (
              <NFTCard key={id} tokenId={id} isConnected={isConnected} isWhitelisted={!!isWhitelisted} onBuy={handleBuy} buying={buyingId === id && isConfirming} />
            ))}
          </div>
        )}

        <div className="mt-12 bg-blue-500/10 border border-blue-500/30 rounded-xl p-6">
          <div className="flex items-start space-x-4">
            <div className="text-3xl">ℹ️</div>
            <div>
              <h3 className="text-lg font-semibold text-white mb-2">Compliance Notice</h3>
              <p className="text-slate-300">All buyers and sellers must be KYC verified. Transactions are enforced on-chain.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Card that reads its own NFT data + listing from the blockchain */
function NFTCard({ tokenId, isConnected, isWhitelisted, onBuy, buying }: {
  tokenId: number; isConnected: boolean; isWhitelisted: boolean;
  onBuy: (tokenId: number, price: bigint) => void; buying: boolean;
}) {
  const { data: metadata } = useReadContract({
    address: CONTRACTS.WATCH_NFT as `0x${string}`,
    abi: WATCH_NFT_ABI,
    functionName: "getWatchMetadata",
    args: [BigInt(tokenId)],
  });
  const { data: owner } = useReadContract({
    address: CONTRACTS.WATCH_NFT as `0x${string}`,
    abi: WATCH_NFT_ABI,
    functionName: "ownerOf",
    args: [BigInt(tokenId)],
  });
  const { data: listing } = useReadContract({
    address: (CONTRACTS.WATCH_MARKETPLACE || undefined) as `0x${string}` | undefined,
    abi: WATCH_MARKETPLACE_ABI,
    functionName: "getListing",
    args: [BigInt(tokenId)],
  });

  const meta = metadata as any;
  const list = listing as any;
  const isListed = list && list.active;
  const ownerStr = owner ? `${(owner as string).slice(0, 6)}...${(owner as string).slice(-4)}` : "...";

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl overflow-hidden border border-slate-700 hover:border-blue-500 transition-all duration-300">
      <div className="bg-gradient-to-br from-blue-600 to-purple-600 h-64 flex items-center justify-center">
        <div className="text-center text-white"><div className="text-6xl mb-4">⌚</div><div className="text-sm font-mono">NFT #{tokenId}</div></div>
      </div>
      <div className="p-6">
        <div className="mb-4">
          <div className="text-sm text-slate-400 mb-1">{meta?.brand || "Loading..."}</div>
          <h3 className="text-xl font-bold text-white mb-2">{meta?.model || "..."}</h3>
          <div className="text-sm text-slate-400">Owner: {ownerStr}</div>
          {meta?.serialNumber && <div className="text-sm text-slate-400">S/N: {meta.serialNumber}</div>}
          {meta?.condition && <div className="text-sm text-slate-400">Condition: {meta.condition}</div>}
        </div>
        {meta?.appraisalValue && (
          <div className="text-sm text-yellow-400 mb-4">Appraisal: ${Number(formatEther(meta.appraisalValue)).toLocaleString()} USD</div>
        )}
        <div className="flex items-center justify-between pt-4 border-t border-slate-700">
          {isListed ? (
            <>
              <div><div className="text-sm text-slate-400">Price</div><div className="text-2xl font-bold text-white">{formatEther(list.price)} ETH</div></div>
              <button onClick={() => onBuy(tokenId, list.price)} disabled={!isConnected || !isWhitelisted || buying}
                className="bg-blue-600 hover:bg-blue-700 disabled:bg-slate-700 disabled:cursor-not-allowed text-white px-6 py-3 rounded-lg font-semibold transition-colors">
                {buying ? "⏳..." : !isConnected ? "Connect" : !isWhitelisted ? "KYC Required" : "Buy Now"}
              </button>
            </>
          ) : (
            <div className="text-slate-400 text-sm">Not listed for sale</div>
          )}
        </div>
      </div>
    </div>
  );
}
