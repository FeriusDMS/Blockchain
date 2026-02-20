"use client";

import { useEffect, useState } from "react";
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { formatEther, formatUnits } from "viem";
import { WATCH_TOKEN_ABI, WATCH_NFT_ABI, KYC_REGISTRY_ABI, WATCH_MARKETPLACE_ABI } from "@/contracts/abis";
import { CONTRACTS } from "@/contracts/addresses";
import { getTxUrl } from "@/utils/blockchain";

export default function PortfolioPage() {
  const { address, isConnected } = useAccount();
  const [ownedNftIds, setOwnedNftIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);

  const { data: hash, writeContract } = useWriteContract();
  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({ hash });

  // Read WATCH token balance
  const { data: watchBalanceRaw } = useReadContract({
    address: (CONTRACTS.WATCH_TOKEN || undefined) as `0x${string}` | undefined,
    abi: WATCH_TOKEN_ABI,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
  });

  // Read KYC status
  const { data: isWhitelisted } = useReadContract({
    address: (CONTRACTS.KYC_REGISTRY || undefined) as `0x${string}` | undefined,
    abi: KYC_REGISTRY_ABI,
    functionName: "isWhitelisted",
    args: address ? [address] : undefined,
  });

  // Read total NFT supply to enumerate
  const { data: totalSupply } = useReadContract({
    address: (CONTRACTS.WATCH_NFT || undefined) as `0x${string}` | undefined,
    abi: WATCH_NFT_ABI,
    functionName: "totalSupply",
  });

  // Read user's NFT balance
  const { data: nftBalanceRaw } = useReadContract({
    address: (CONTRACTS.WATCH_NFT || undefined) as `0x${string}` | undefined,
    abi: WATCH_NFT_ABI,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
  });

  const watchBalance = watchBalanceRaw ? formatUnits(watchBalanceRaw as bigint, 18) : "0";
  const nftBalance = Number(nftBalanceRaw || 0);

  // Scan all NFTs to find the ones owned by the user (simple enumeration — works for small collections)
  useEffect(() => {
    if (!isConnected || !address) { setLoading(false); return; }
    if (!CONTRACTS.WATCH_NFT) { setLoading(false); return; }
    if (totalSupply === undefined) return; // still loading

    const count = Number(totalSupply);
    if (count === 0) { setLoading(false); return; }

    // We'll read ownerOf for each token via individual hook calls below via the NFTRow component
    setOwnedNftIds(Array.from({ length: count }, (_, i) => i + 1));
    setLoading(false);
  }, [totalSupply, isConnected, address]);

  useEffect(() => {
    if (isConfirmed) {
      alert("✅ Transaction confirmed!");
      window.location.reload();
    }
  }, [isConfirmed]);

  const handleListForSale = (tokenId: number) => {
    if (!CONTRACTS.WATCH_MARKETPLACE) { alert("⚠️ Marketplace not deployed"); return; }
    const priceStr = prompt("Enter listing price in ETH:");
    if (!priceStr) return;
    const priceWei = BigInt(Math.floor(parseFloat(priceStr) * 1e18));
    // First approve the marketplace to transfer the NFT
    writeContract({
      address: CONTRACTS.WATCH_NFT as `0x${string}`,
      abi: WATCH_NFT_ABI,
      functionName: "approve",
      args: [CONTRACTS.WATCH_MARKETPLACE as `0x${string}`, BigInt(tokenId)],
    });
    // Then list (user will do a second tx)
    setTimeout(() => {
      writeContract({
        address: CONTRACTS.WATCH_MARKETPLACE as `0x${string}`,
        abi: WATCH_MARKETPLACE_ABI,
        functionName: "listNFT",
        args: [BigInt(tokenId), priceWei],
      });
    }, 2000);
  };

  if (!isConnected) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center px-4">
        <div className="text-center">
          <div className="text-8xl mb-6">👛</div>
          <h2 className="text-3xl font-bold text-white mb-4">Wallet Not Connected</h2>
          <p className="text-xl text-slate-400 mb-8">Please connect your wallet to view your portfolio</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-12">
          <h1 className="text-5xl font-bold text-white mb-4">📊 Your Portfolio</h1>
          <p className="text-xl text-slate-300">Track your WATCH tokens and luxury watch NFTs — live from blockchain</p>
        </div>

        {/* Summary Card */}
        <div className="bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl p-8 mb-8 shadow-2xl">
          <div className="text-sm text-white/70 mb-2">Wallet</div>
          <div className="text-2xl font-bold text-white mb-4">{address?.slice(0, 6)}...{address?.slice(-4)}</div>
          <div className="grid grid-cols-3 gap-4">
            <div><div className="text-white/60 text-sm">WATCH Balance</div><div className="text-xl font-bold text-white">{Number(watchBalance).toLocaleString()}</div></div>
            <div><div className="text-white/60 text-sm">NFTs Owned</div><div className="text-xl font-bold text-white">{nftBalance}</div></div>
            <div><div className="text-white/60 text-sm">KYC Status</div><div className="text-xl font-bold text-white">{isWhitelisted ? "✅ Verified" : "❌ Not Verified"}</div></div>
          </div>
        </div>

        {hash && (
          <div className="mb-6 p-4 bg-blue-500/10 border border-blue-500/30 rounded-xl">
            <strong>{isConfirming ? "⏳ Transaction pending..." : isConfirmed ? "✅ Confirmed!" : "📤 Submitted"}</strong><br />
            <a href={getTxUrl(hash)} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-blue-300 underline break-all">View on Explorer →</a>
          </div>
        )}

        {/* Token Holdings */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-white mb-4">🪙 Token Holdings</h2>
          <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 border border-slate-700">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="text-4xl">⌚</div>
                <div>
                  <div className="text-lg font-bold text-white">WATCH</div>
                  <div className="text-sm text-slate-400">LuxeWatch Token (ERC-20)</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-white">{Number(watchBalance).toLocaleString()}</div>
                <div className="text-sm text-slate-400">On-chain balance</div>
              </div>
            </div>
          </div>
        </div>

        {/* NFT Collection */}
        <div>
          <h2 className="text-2xl font-bold text-white mb-4">🎨 Your Watch NFT Collection</h2>
          {loading ? (
            <div className="text-center py-20"><div className="text-4xl mb-4">⏳</div><p className="text-slate-400">Loading from blockchain...</p></div>
          ) : ownedNftIds.length === 0 ? (
            <div className="bg-slate-800/30 rounded-xl p-12 border border-slate-700 text-center">
              <div className="text-6xl mb-4">📦</div>
              <h3 className="text-xl font-bold text-white mb-2">No NFTs Minted Yet</h3>
              <p className="text-slate-400 mb-6">{CONTRACTS.WATCH_NFT ? "Buy NFTs from the marketplace or mint via deploy scripts." : "Deploy contracts and set addresses in .env.local first."}</p>
              <a href="/marketplace" className="inline-block bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors">Browse Marketplace</a>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {ownedNftIds.map((id) => (
                <OwnedNFTCard key={id} tokenId={id} userAddress={address!} onListForSale={handleListForSale} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/** Card that reads its own NFT data; only renders if the connected user is the owner */
function OwnedNFTCard({ tokenId, userAddress, onListForSale }: {
  tokenId: number; userAddress: string; onListForSale: (tokenId: number) => void;
}) {
  const { data: owner } = useReadContract({
    address: CONTRACTS.WATCH_NFT as `0x${string}`,
    abi: WATCH_NFT_ABI,
    functionName: "ownerOf",
    args: [BigInt(tokenId)],
  });
  const { data: metadata } = useReadContract({
    address: CONTRACTS.WATCH_NFT as `0x${string}`,
    abi: WATCH_NFT_ABI,
    functionName: "getWatchMetadata",
    args: [BigInt(tokenId)],
  });

  // Only show NFTs owned by the connected user
  if (!owner || (owner as string).toLowerCase() !== userAddress.toLowerCase()) return null;

  const meta = metadata as any;

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl overflow-hidden border border-slate-700 hover:border-purple-500 transition-all">
      <div className="bg-gradient-to-br from-purple-600 to-pink-600 h-64 flex items-center justify-center">
        <div className="text-center text-white"><div className="text-6xl mb-4">⌚</div><div className="text-sm font-mono">NFT #{tokenId}</div></div>
      </div>
      <div className="p-6">
        <div className="mb-4">
          <div className="text-sm text-slate-400 mb-1">{meta?.brand || "Loading..."}</div>
          <h3 className="text-xl font-bold text-white mb-2">{meta?.model || "..."}</h3>
          {meta?.serialNumber && <div className="text-sm text-slate-400">S/N: {meta.serialNumber}</div>}
        </div>
        <div className="space-y-2 pt-4 border-t border-slate-700">
          {meta?.appraisalValue && (
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Appraisal</span>
              <span className="text-white font-semibold">{formatEther(meta.appraisalValue)} ETH</span>
            </div>
          )}
          {meta?.manufactureYear && (
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Year</span>
              <span className="text-white">{Number(meta.manufactureYear)}</span>
            </div>
          )}
          {meta?.condition && (
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Condition</span>
              <span className="text-green-400">{meta.condition}</span>
            </div>
          )}
        </div>
        <button onClick={() => onListForSale(tokenId)}
          className="w-full mt-4 bg-purple-600 hover:bg-purple-700 text-white py-2 rounded-lg font-semibold transition-colors">
          List for Sale
        </button>
      </div>
    </div>
  );
}
