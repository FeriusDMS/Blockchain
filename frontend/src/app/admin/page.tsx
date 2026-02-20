"use client";

import { useState } from "react";
import {
  useAccount,
  useWriteContract,
  useWaitForTransactionReceipt,
} from "wagmi";
import { KYC_REGISTRY_ABI, WATCH_ORACLE_ABI } from "@/contracts/abis";
import { CONTRACTS } from "@/contracts/addresses";
import { getTxUrl } from "@/utils/blockchain";
import { parseEther } from "viem";

interface KYCUser {
  address: string;
  userId: string;
  status: "Whitelisted" | "Blacklisted" | "Pending";
  region: string;
  verifiedAt: string;
  expiresAt: string;
}

export default function AdminPage() {
  const { address, isConnected } = useAccount();
  const [activeTab, setActiveTab] = useState<"kyc" | "oracle" | "users">("kyc");
  const [newAddress, setNewAddress] = useState("");
  const [newUserId, setNewUserId] = useState("");
  const [newRegion, setNewRegion] = useState("France");

  // Wagmi hooks for contract interaction
  const { data: hash, writeContract, isPending } = useWriteContract();
  const { isLoading: isConfirming, isSuccess: isConfirmed } =
    useWaitForTransactionReceipt({ hash });

  // Mock data
  const [users, setUsers] = useState<KYCUser[]>([
    {
      address: "0x1234...5678",
      userId: "USER_001",
      status: "Whitelisted",
      region: "France",
      verifiedAt: "2026-02-10",
      expiresAt: "2027-02-10",
    },
    {
      address: "0xabcd...efgh",
      userId: "USER_002",
      status: "Whitelisted",
      region: "USA",
      verifiedAt: "2026-02-11",
      expiresAt: "2027-02-11",
    },
    {
      address: "0x9999...1111",
      userId: "USER_003",
      status: "Blacklisted",
      region: "N/A",
      verifiedAt: "2026-02-09",
      expiresAt: "N/A",
    },
  ]);

  const [oraclePrice, setOraclePrice] = useState("12500");
  const [oracleWatchId, setOracleWatchId] = useState(
    "Rolex-Submariner-116610LN",
  );

  const handleWhitelist = () => {
    console.log("🟢 handleWhitelist called");
    console.log("Connected:", isConnected);
    console.log("Address:", newAddress);
    console.log("UserId:", newUserId);
    console.log("KYC Contract:", CONTRACTS.KYC_REGISTRY);

    if (!isConnected) {
      alert("❌ Please connect your wallet first");
      return;
    }

    if (!newAddress || !newUserId) {
      alert("❌ Please fill all fields (address and user ID)");
      return;
    }

    if (!CONTRACTS.KYC_REGISTRY || CONTRACTS.KYC_REGISTRY === "") {
      alert(
        "⚠️ KYC Registry contract not deployed!\n\nPlease deploy contracts first.",
      );
      return;
    }

    console.log("🚀 Calling writeContract...");
    try {
      writeContract({
        address: CONTRACTS.KYC_REGISTRY as `0x${string}`,
        abi: KYC_REGISTRY_ABI,
        functionName: "whitelistUser",
        args: [newAddress as `0x${string}`, newUserId, BigInt(365 * 24 * 60 * 60), newRegion],
      });
      console.log("✅ writeContract called");
    } catch (error: any) {
      console.error("❌ Whitelist error:", error);
      alert(`❌ Error: ${error.message || "Unknown error"}`);
    }
  };

  const handleBlacklist = (userAddress: string) => {
    if (!isConnected) {
      alert("❌ Please connect your wallet first");
      return;
    }

    if (!CONTRACTS.KYC_REGISTRY || CONTRACTS.KYC_REGISTRY === "") {
      alert("⚠️ KYC Registry contract not deployed!");
      return;
    }

    if (!confirm(`Are you sure you want to blacklist ${userAddress}?`)) {
      return;
    }

    try {
      writeContract({
        address: CONTRACTS.KYC_REGISTRY as `0x${string}`,
        abi: KYC_REGISTRY_ABI,
        functionName: "blacklistUser",
        args: [userAddress as `0x${string}`, "Blacklisted by admin"],
      });
    } catch (error: any) {
      console.error("Blacklist error:", error);
      alert(`❌ Error: ${error.message || "Unknown error"}`);
    }
  };

  const handleUpdatePrice = () => {
    if (!oracleWatchId || !oraclePrice) {
      alert("Please fill all fields");
      return;
    }

    if (!CONTRACTS.WATCH_ORACLE || CONTRACTS.WATCH_ORACLE === "") {
      alert("⚠️ WatchOracle contract not deployed!");
      return;
    }

    // Parse "Rolex-Submariner-116610LN" into brand and model
    const parts = oracleWatchId.split("-");
    const brand = parts[0] || oracleWatchId;
    const model = parts.slice(1).join(" ") || oracleWatchId;

    try {
      writeContract({
        address: CONTRACTS.WATCH_ORACLE as `0x${string}`,
        abi: WATCH_ORACLE_ABI,
        functionName: "updatePrice",
        args: [brand, model, parseEther(oraclePrice), "Admin UI", BigInt(90)],
      });
    } catch (error: any) {
      console.error("Oracle update error:", error);
      alert(`❌ Error: ${error.message || "Unknown error"}`);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-5xl font-bold text-white mb-4">🔐 Admin Panel</h1>
          <p className="text-xl text-slate-300">
            Manage KYC compliance, oracle prices, and platform users
          </p>
        </div>

        {/* Admin Check */}
        {!isConnected ? (
          <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-12 border border-slate-700 text-center">
            <div className="text-6xl mb-4">🔒</div>
            <h2 className="text-2xl font-bold text-white mb-4">
              Authentication Required
            </h2>
            <p className="text-slate-400">
              Please connect your wallet to access the admin panel
            </p>
          </div>
        ) : (
          <>
            {/* Tabs */}
            <div className="flex space-x-4 mb-8 border-b border-slate-700">
              <button
                onClick={() => setActiveTab("kyc")}
                className={`px-6 py-3 font-semibold transition-colors ${
                  activeTab === "kyc"
                    ? "text-blue-400 border-b-2 border-blue-400"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                KYC Management
              </button>
              <button
                onClick={() => setActiveTab("oracle")}
                className={`px-6 py-3 font-semibold transition-colors ${
                  activeTab === "oracle"
                    ? "text-blue-400 border-b-2 border-blue-400"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Oracle Prices
              </button>
              <button
                onClick={() => setActiveTab("users")}
                className={`px-6 py-3 font-semibold transition-colors ${
                  activeTab === "users"
                    ? "text-blue-400 border-b-2 border-blue-400"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                User List
              </button>
            </div>

            {/* KYC Management Tab */}
            {activeTab === "kyc" && (
              <div className="space-y-6">
                <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-8 border border-slate-700">
                  <h2 className="text-2xl font-bold text-white mb-6">
                    ✅ Whitelist New User
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-sm text-slate-400 mb-2">
                        Wallet Address
                      </label>
                      <input
                        type="text"
                        value={newAddress}
                        onChange={(e) => setNewAddress(e.target.value)}
                        placeholder="0x..."
                        className="w-full bg-slate-900/50 text-white px-4 py-3 rounded-lg border border-slate-700 focus:border-blue-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-slate-400 mb-2">
                        User ID
                      </label>
                      <input
                        type="text"
                        value={newUserId}
                        onChange={(e) => setNewUserId(e.target.value)}
                        placeholder="USER_XXX"
                        className="w-full bg-slate-900/50 text-white px-4 py-3 rounded-lg border border-slate-700 focus:border-blue-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-slate-400 mb-2">
                        Region
                      </label>
                      <select
                        value={newRegion}
                        onChange={(e) => setNewRegion(e.target.value)}
                        className="w-full bg-slate-900/50 text-white px-4 py-3 rounded-lg border border-slate-700 focus:border-blue-500 outline-none"
                      >
                        <option>France</option>
                        <option>USA</option>
                        <option>UK</option>
                        <option>Germany</option>
                        <option>Switzerland</option>
                      </select>
                    </div>
                    <div className="flex items-end">
                      <button
                        onClick={handleWhitelist}
                        disabled={isPending || isConfirming}
                        className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white py-3 rounded-lg font-semibold transition-colors"
                      >
                        {isPending
                          ? "⏳ Confirming in wallet..."
                          : isConfirming
                            ? "⏳ Processing..."
                            : "Whitelist User"}
                      </button>
                    </div>
                  </div>

                  {/* Transaction Status */}
                  {hash && (
                    <div className="mt-4 p-4 bg-blue-500/10 border border-blue-500/30 rounded-xl">
                      <div className="text-sm text-slate-300">
                        <strong>
                          {isConfirming
                            ? "⏳ Transaction pending..."
                            : isConfirmed
                              ? "✅ User whitelisted successfully!"
                              : "📤 Transaction submitted"}
                        </strong>
                        <br />
                        <a
                          href={getTxUrl(hash)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-400 hover:text-blue-300 underline break-all"
                        >
                          View on Explorer →
                        </a>
                      </div>
                    </div>
                  )}

                  <div className="mt-6 p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
                    <div className="flex items-start space-x-3">
                      <div className="text-xl">ℹ️</div>
                      <div className="text-sm text-slate-300">
                        <strong>KYC Enforcement:</strong> Only whitelisted
                        addresses can transfer or trade WATCH tokens and NFTs.
                        This is enforced on-chain in the smart contracts.
                      </div>
                    </div>
                  </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 border border-slate-700">
                    <div className="text-3xl mb-2">✅</div>
                    <div className="text-2xl font-bold text-white">
                      {users.filter((u) => u.status === "Whitelisted").length}
                    </div>
                    <div className="text-slate-400">Whitelisted Users</div>
                  </div>
                  <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 border border-slate-700">
                    <div className="text-3xl mb-2">⛔</div>
                    <div className="text-2xl font-bold text-white">
                      {users.filter((u) => u.status === "Blacklisted").length}
                    </div>
                    <div className="text-slate-400">Blacklisted Users</div>
                  </div>
                  <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 border border-slate-700">
                    <div className="text-3xl mb-2">⏳</div>
                    <div className="text-2xl font-bold text-white">
                      {users.filter((u) => u.status === "Pending").length}
                    </div>
                    <div className="text-slate-400">Pending Review</div>
                  </div>
                </div>
              </div>
            )}

            {/* Oracle Tab */}
            {activeTab === "oracle" && (
              <div className="space-y-6">
                <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-8 border border-slate-700">
                  <h2 className="text-2xl font-bold text-white mb-6">
                    📊 Update Watch Price
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-sm text-slate-400 mb-2">
                        Watch ID
                      </label>
                      <input
                        type="text"
                        value={oracleWatchId}
                        onChange={(e) => setOracleWatchId(e.target.value)}
                        placeholder="Rolex-Submariner-116610LN"
                        className="w-full bg-slate-900/50 text-white px-4 py-3 rounded-lg border border-slate-700 focus:border-blue-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-slate-400 mb-2">
                        Price (USD)
                      </label>
                      <input
                        type="number"
                        value={oraclePrice}
                        onChange={(e) => setOraclePrice(e.target.value)}
                        placeholder="12500"
                        className="w-full bg-slate-900/50 text-white px-4 py-3 rounded-lg border border-slate-700 focus:border-blue-500 outline-none"
                      />
                    </div>
                  </div>
                  <button
                    onClick={handleUpdatePrice}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-semibold transition-colors"
                  >
                    Update Price
                  </button>
                </div>

                {/* Current Prices */}
                <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-8 border border-slate-700">
                  <h3 className="text-xl font-bold text-white mb-4">
                    Current Oracle Prices
                  </h3>
                  <div className="space-y-3">
                    {[
                      { id: "Rolex-Submariner-116610LN", price: 12500 },
                      { id: "Patek-Philippe-Nautilus-5711", price: 85000 },
                      { id: "Audemars-Piguet-RoyalOak-15500", price: 42000 },
                    ].map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between p-4 bg-slate-900/50 rounded-lg"
                      >
                        <span className="text-white font-mono text-sm">
                          {item.id}
                        </span>
                        <span className="text-xl font-bold text-white">
                          ${item.price.toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Users Tab */}
            {activeTab === "users" && (
              <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-700 overflow-hidden">
                <div className="p-6 border-b border-slate-700">
                  <h2 className="text-2xl font-bold text-white">
                    All Registered Users
                  </h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-slate-900/50">
                      <tr>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-slate-400">
                          Address
                        </th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-slate-400">
                          User ID
                        </th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-slate-400">
                          Status
                        </th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-slate-400">
                          Region
                        </th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-slate-400">
                          Verified At
                        </th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-slate-400">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-700">
                      {users.map((user, index) => (
                        <tr key={index} className="hover:bg-slate-700/30">
                          <td className="px-6 py-4 text-white font-mono text-sm">
                            {user.address}
                          </td>
                          <td className="px-6 py-4 text-white">
                            {user.userId}
                          </td>
                          <td className="px-6 py-4">
                            <span
                              className={`px-3 py-1 rounded-full text-sm ${
                                user.status === "Whitelisted"
                                  ? "bg-green-500/20 text-green-400"
                                  : user.status === "Blacklisted"
                                    ? "bg-red-500/20 text-red-400"
                                    : "bg-yellow-500/20 text-yellow-400"
                              }`}
                            >
                              {user.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-white">
                            {user.region}
                          </td>
                          <td className="px-6 py-4 text-slate-400">
                            {user.verifiedAt}
                          </td>
                          <td className="px-6 py-4">
                            {user.status !== "Blacklisted" && (
                              <button
                                onClick={() => handleBlacklist(user.address)}
                                className="bg-red-600/20 hover:bg-red-600/30 text-red-400 px-4 py-2 rounded-lg text-sm font-semibold transition-colors"
                              >
                                Blacklist
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
