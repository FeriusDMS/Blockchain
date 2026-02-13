"use client";

import { useEffect, useState } from "react";
import { useContractRead } from "wagmi";
import { formatEther } from "viem";

export function TokenPrice() {
  const [price, setPrice] = useState("0.50");
  const [change24h, setChange24h] = useState("+2.5");

  // In production, fetch from Uniswap pool
  // For demo, use static data

  return (
    <section className="bg-gradient-to-r from-yellow-900 to-yellow-800 rounded-xl p-8 border border-yellow-700">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold mb-2">WATCH Token Price</h2>
          <div className="flex items-baseline gap-4">
            <span className="text-4xl font-bold">${price}</span>
            <span
              className={`text-lg ${
                change24h.startsWith("+") ? "text-green-400" : "text-red-400"
              }`}
            >
              {change24h}%
            </span>
          </div>
          <p className="text-gray-300 mt-2">Last updated: Just now</p>
        </div>
        <div className="text-right">
          <div className="text-gray-300 text-sm mb-2">Market Cap</div>
          <div className="text-2xl font-bold">$500,000</div>
          <div className="text-gray-300 text-sm mt-4 mb-2">Total Supply</div>
          <div className="text-xl font-bold">1,000,000 WATCH</div>
        </div>
      </div>
    </section>
  );
}
