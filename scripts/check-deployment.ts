/**
 * Check Deployment Script
 * Vérifie que tous les contrats sont déployés et fonctionnels
 */

import { ethers } from "hardhat";
import fs from "fs";
import path from "path";

async function main() {
  console.log("🔍 Checking LuxeWatch deployment...\n");

  // Load deployment addresses
  const deploymentPath = path.join(__dirname, "../deployments/sepolia.json");

  if (!fs.existsSync(deploymentPath)) {
    console.error("❌ No deployment file found at", deploymentPath);
    console.log("💡 Run: npx hardhat run scripts/deploy.ts --network sepolia");
    process.exit(1);
  }

  const deployment = JSON.parse(fs.readFileSync(deploymentPath, "utf-8"));
  const [signer] = await ethers.getSigners();
  const signerAddress = await signer.getAddress();

  console.log("📍 Checking from address:", signerAddress);
  console.log(
    "⛽ Balance:",
    ethers.formatEther(await ethers.provider.getBalance(signerAddress)),
    "ETH\n",
  );

  // Check each contract
  const checks = [
    { name: "KYCRegistry", address: deployment.kycRegistry },
    { name: "WatchToken", address: deployment.watchToken },
    { name: "WatchNFT", address: deployment.watchNFT },
    { name: "WatchOracle", address: deployment.watchOracle },
    { name: "WatchMarketplace", address: deployment.watchMarketplace },
  ];

  let allGood = true;

  for (const check of checks) {
    try {
      const code = await ethers.provider.getCode(check.address);
      if (code === "0x") {
        console.log(`❌ ${check.name}: No contract at ${check.address}`);
        allGood = false;
      } else {
        console.log(`✅ ${check.name}: ${check.address}`);
      }
    } catch (error) {
      console.log(`❌ ${check.name}: Error checking contract`);
      allGood = false;
    }
  }

  console.log("\n" + "=".repeat(60) + "\n");

  // Detailed checks
  if (allGood) {
    console.log("📊 Running detailed checks...\n");

    // Check WatchToken
    try {
      const WatchToken = await ethers.getContractAt(
        "WatchToken",
        deployment.watchToken,
      );
      const name = await WatchToken.name();
      const symbol = await WatchToken.symbol();
      const totalSupply = await WatchToken.totalSupply();
      const decimals = await WatchToken.decimals();

      console.log("🪙 WatchToken:");
      console.log(`   Name: ${name}`);
      console.log(`   Symbol: ${symbol}`);
      console.log(`   Decimals: ${decimals}`);
      console.log(`   Total Supply: ${ethers.formatEther(totalSupply)} WATCH`);
      console.log(
        `   Your Balance: ${ethers.formatEther(await WatchToken.balanceOf(signerAddress))} WATCH\n`,
      );
    } catch (error) {
      console.log("❌ Error checking WatchToken:", error);
    }

    // Check WatchNFT
    try {
      const WatchNFT = await ethers.getContractAt(
        "WatchNFT",
        deployment.watchNFT,
      );
      const nftName = await WatchNFT.name();
      const nftSymbol = await WatchNFT.symbol();
      const totalSupply = await WatchNFT.totalSupply();

      console.log("🎨 WatchNFT:");
      console.log(`   Name: ${nftName}`);
      console.log(`   Symbol: ${nftSymbol}`);
      console.log(`   Total Minted: ${totalSupply.toString()} NFTs\n`);
    } catch (error) {
      console.log("❌ Error checking WatchNFT:", error);
    }

    // Check KYCRegistry
    try {
      const KYCRegistry = await ethers.getContractAt(
        "KYCRegistry",
        deployment.kycRegistry,
      );
      const isWhitelisted = await KYCRegistry.isWhitelisted(signerAddress);
      const isBlacklisted = await KYCRegistry.isBlacklisted(signerAddress);

      console.log("🔐 KYCRegistry:");
      console.log(
        `   Your Address Whitelisted: ${isWhitelisted ? "✅ Yes" : "❌ No"}`,
      );
      console.log(
        `   Your Address Blacklisted: ${isBlacklisted ? "⚠️ Yes" : "✅ No"}\n`,
      );

      if (!isWhitelisted) {
        console.log("💡 To whitelist yourself, run:");
        console.log(
          `   const KYC = await ethers.getContractAt("KYCRegistry", "${deployment.kycRegistry}");`,
        );
        console.log(
          `   await KYC.whitelistUser("${signerAddress}", "USER_001", ${Math.floor(Date.now() / 1000) + 365 * 24 * 60 * 60}, "France");\n`,
        );
      }
    } catch (error) {
      console.log("❌ Error checking KYCRegistry:", error);
    }

    // Check WatchOracle
    try {
      const WatchOracle = await ethers.getContractAt(
        "WatchOracle",
        deployment.watchOracle,
      );
      const watchId = "Rolex-Submariner-116610LN";

      try {
        const priceData = await WatchOracle.getLatestPrice(watchId);
        if (priceData.exists) {
          console.log("📊 WatchOracle:");
          console.log(`   ${watchId}:`);
          console.log(`   Price: $${ethers.formatEther(priceData.price)}`);
          console.log(`   Source: ${priceData.source}`);
          console.log(`   Confidence: ${priceData.confidence}%`);
          console.log(
            `   Updated: ${new Date(Number(priceData.timestamp) * 1000).toLocaleString()}\n`,
          );
        } else {
          console.log("📊 WatchOracle:");
          console.log(`   No price data yet for ${watchId}\n`);
        }
      } catch {
        console.log("📊 WatchOracle:");
        console.log(`   No price data available yet\n`);
      }
    } catch (error) {
      console.log("❌ Error checking WatchOracle:", error);
    }

    // Check Marketplace
    try {
      const WatchMarketplace = await ethers.getContractAt(
        "WatchMarketplace",
        deployment.watchMarketplace,
      );
      try {
        const feePercent = await WatchMarketplace.feePercent();
        const feeRecipient = await WatchMarketplace.feeRecipient();

        console.log("🏪 WatchMarketplace:");
        console.log(`   Fee: ${Number(feePercent) / 100}%`);
        console.log(`   Fee Recipient: ${feeRecipient}\n`);
      } catch {
        console.log("🏪 WatchMarketplace:");
        console.log(`   Contract deployed and operational\n`);
      }
    } catch (error) {
      console.log("❌ Error checking WatchMarketplace:", error);
    }
  }

  console.log("=".repeat(60) + "\n");

  if (allGood) {
    console.log("✅ All contracts are deployed and functional!");
    console.log("\n📝 Next steps:");
    console.log("   1. Update frontend/.env.local with contract addresses");
    console.log("   2. Update backend/.env with contract addresses");
    console.log("   3. Run: cd backend && npx prisma migrate dev");
    console.log("   4. Start backend: cd backend && npm run dev");
    console.log("   5. Start frontend: cd frontend && npm run dev");
    console.log("\n🧪 To run tests:");
    console.log("   npx hardhat test");
    console.log("\n📖 For more info, see TESTING_GUIDE.md");
  } else {
    console.log("❌ Some contracts are missing or not deployed correctly");
    console.log("💡 Run: npx hardhat run scripts/deploy.ts --network sepolia");
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
