"use client";

import { useEffect, useState } from "react";
import axios from "axios";

export function WatchStats() {
  const [stats, setStats] = useState({
    totalNFTs: 0,
    totalValue: 0,
    activeUsers: 0,
    volume24h: 0,
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/api/stats`,
      );
      setStats(response.data);
    } catch (error) {
      console.error("Failed to fetch stats:", error);
    }
  };

  return (
    <div className="grid md:grid-cols-4 gap-6">
      <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
        <div className="text-gray-400 text-sm mb-2">Total NFTs</div>
        <div className="text-3xl font-bold">{stats.totalNFTs}</div>
      </div>
      <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
        <div className="text-gray-400 text-sm mb-2">Total Value</div>
        <div className="text-3xl font-bold">
          ${(stats.totalValue / 1e18).toLocaleString()}
        </div>
      </div>
      <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
        <div className="text-gray-400 text-sm mb-2">Active Users</div>
        <div className="text-3xl font-bold">{stats.activeUsers}</div>
      </div>
      <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
        <div className="text-gray-400 text-sm mb-2">24h Volume</div>
        <div className="text-3xl font-bold">
          ${(stats.volume24h / 1e18).toLocaleString()}
        </div>
      </div>
    </div>
  );
}
