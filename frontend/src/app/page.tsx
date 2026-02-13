import Link from "next/link";
import { WatchStats } from "@/components/WatchStats";
import { FeaturedNFTs } from "@/components/FeaturedNFTs";
import { TokenPrice } from "@/components/TokenPrice";

export default function Home() {
  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="text-center py-20">
        <h1 className="text-6xl font-bold mb-6 bg-gradient-to-r from-yellow-400 via-yellow-500 to-yellow-600 bg-clip-text text-transparent">
          LuxeWatch Token
        </h1>
        <p className="text-2xl text-gray-300 mb-8">
          Democratizing Luxury Watch Investment Through Blockchain
        </p>
        <p className="text-lg text-gray-400 max-w-3xl mx-auto mb-12">
          Own fractional shares of prestigious watch collections or individual
          pieces through our secure, compliant tokenization platform.
        </p>
        <div className="flex gap-4 justify-center">
          <Link
            href="/marketplace"
            className="bg-yellow-500 hover:bg-yellow-600 text-black font-bold py-3 px-8 rounded-lg transition"
          >
            Explore Marketplace
          </Link>
          <Link
            href="/trade"
            className="bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 px-8 rounded-lg transition"
          >
            Trade WATCH Token
          </Link>
        </div>
      </section>

      {/* Stats */}
      <WatchStats />

      {/* Token Price */}
      <TokenPrice />

      {/* Featured NFTs */}
      <FeaturedNFTs />

      {/* Features */}
      <section className="grid md:grid-cols-3 gap-8">
        <div className="bg-gray-800 p-8 rounded-xl border border-gray-700">
          <div className="text-4xl mb-4">🔒</div>
          <h3 className="text-xl font-bold mb-3">Compliant Trading</h3>
          <p className="text-gray-400">
            Built-in KYC verification ensures only authorized users can trade,
            maintaining regulatory compliance.
          </p>
        </div>
        <div className="bg-gray-800 p-8 rounded-xl border border-gray-700">
          <div className="text-4xl mb-4">💎</div>
          <h3 className="text-xl font-bold mb-3">Real Asset Backing</h3>
          <p className="text-gray-400">
            Every token represents actual luxury watches with verified
            authenticity and professional appraisals.
          </p>
        </div>
        <div className="bg-gray-800 p-8 rounded-xl border border-gray-700">
          <div className="text-4xl mb-4">⚡</div>
          <h3 className="text-xl font-bold mb-3">Instant Liquidity</h3>
          <p className="text-gray-400">
            Trade 24/7 on Uniswap DEX with instant settlement and transparent
            pricing.
          </p>
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-gray-800 rounded-xl p-12 border border-gray-700">
        <h2 className="text-3xl font-bold mb-8 text-center">How It Works</h2>
        <div className="grid md:grid-cols-4 gap-8">
          <div className="text-center">
            <div className="bg-yellow-500 text-black w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
              1
            </div>
            <h3 className="font-bold mb-2">Complete KYC</h3>
            <p className="text-sm text-gray-400">
              Verify your identity to access the platform
            </p>
          </div>
          <div className="text-center">
            <div className="bg-yellow-500 text-black w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
              2
            </div>
            <h3 className="font-bold mb-2">Buy WATCH Tokens</h3>
            <p className="text-sm text-gray-400">
              Purchase fractional ownership via DEX
            </p>
          </div>
          <div className="text-center">
            <div className="bg-yellow-500 text-black w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
              3
            </div>
            <h3 className="font-bold mb-2">Trade NFTs</h3>
            <p className="text-sm text-gray-400">
              Buy/sell individual watch NFTs on marketplace
            </p>
          </div>
          <div className="text-center">
            <div className="bg-yellow-500 text-black w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
              4
            </div>
            <h3 className="font-bold mb-2">Track Portfolio</h3>
            <p className="text-sm text-gray-400">
              Monitor real-time valuations and performance
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
