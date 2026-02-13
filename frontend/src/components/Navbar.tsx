"use client";

import Link from "next/link";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { usePathname } from "next/navigation";

export function Navbar() {
  const pathname = usePathname();

  const isActive = (path: string) => pathname === path;

  return (
    <nav className="bg-gray-900 border-b border-gray-800">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-2">
            <span className="text-2xl">🕰️</span>
            <span className="text-xl font-bold">LuxeWatch</span>
          </Link>

          <div className="flex items-center space-x-6">
            <Link
              href="/"
              className={`hover:text-yellow-500 transition ${
                isActive("/") ? "text-yellow-500" : ""
              }`}
            >
              Home
            </Link>
            <Link
              href="/marketplace"
              className={`hover:text-yellow-500 transition ${
                isActive("/marketplace") ? "text-yellow-500" : ""
              }`}
            >
              Marketplace
            </Link>
            <Link
              href="/trade"
              className={`hover:text-yellow-500 transition ${
                isActive("/trade") ? "text-yellow-500" : ""
              }`}
            >
              Trade
            </Link>
            <Link
              href="/portfolio"
              className={`hover:text-yellow-500 transition ${
                isActive("/portfolio") ? "text-yellow-500" : ""
              }`}
            >
              Portfolio
            </Link>
            <Link
              href="/admin"
              className={`hover:text-yellow-500 transition ${
                isActive("/admin") ? "text-yellow-500" : ""
              }`}
            >
              Admin
            </Link>
            <ConnectButton />
          </div>
        </div>
      </div>
    </nav>
  );
}
