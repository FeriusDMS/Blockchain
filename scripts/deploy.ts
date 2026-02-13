import { ethers } from "hardhat";
import fs from "fs";
import path from "path";

/**
 * Main deployment script for LuxeWatch Token platform
 * Deploys all contracts in correct order and saves addresses
 */
async function main() {
  console.log("🚀 Starting LuxeWatch Token deployment...\n");

  const [deployer] = await ethers.getSigners();
  console.log("📝 Deploying contracts with account:", deployer.address);
  console.log(
    "💰 Account balance:",
    ethers.formatEther(await ethers.provider.getBalance(deployer.address)),
    "ETH\n",
  );

  const deployments: any = {
    network: (await ethers.provider.getNetwork()).name,
    chainId: (await ethers.provider.getNetwork()).chainId.toString(),
    deployer: deployer.address,
    timestamp: new Date().toISOString(),
    contracts: {},
  };

  // 1. Deploy KYC Registry
  console.log("📜 Deploying KYCRegistry...");
  const KYCRegistry = await ethers.getContractFactory("KYCRegistry");
  const kycRegistry = await KYCRegistry.deploy();
  await kycRegistry.waitForDeployment();
  const kycRegistryAddress = await kycRegistry.getAddress();
  console.log("✅ KYCRegistry deployed to:", kycRegistryAddress, "\n");
  deployments.contracts.KYCRegistry = kycRegistryAddress;

  // 2. Deploy WATCH Token (ERC-20)
  console.log("🪙 Deploying WatchToken...");
  const WatchToken = await ethers.getContractFactory("WatchToken");
  const watchToken = await WatchToken.deploy(kycRegistryAddress);
  await watchToken.waitForDeployment();
  const watchTokenAddress = await watchToken.getAddress();
  console.log("✅ WatchToken deployed to:", watchTokenAddress, "\n");
  deployments.contracts.WatchToken = watchTokenAddress;

  // 3. Deploy Watch NFT (ERC-721)
  console.log("🖼️  Deploying WatchNFT...");
  const WatchNFT = await ethers.getContractFactory("WatchNFT");
  const watchNFT = await WatchNFT.deploy(kycRegistryAddress);
  await watchNFT.waitForDeployment();
  const watchNFTAddress = await watchNFT.getAddress();
  console.log("✅ WatchNFT deployed to:", watchNFTAddress, "\n");
  deployments.contracts.WatchNFT = watchNFTAddress;

  // 4. Deploy Watch Oracle
  console.log("🔮 Deploying WatchOracle...");
  const WatchOracle = await ethers.getContractFactory("WatchOracle");
  const watchOracle = await WatchOracle.deploy();
  await watchOracle.waitForDeployment();
  const watchOracleAddress = await watchOracle.getAddress();
  console.log("✅ WatchOracle deployed to:", watchOracleAddress, "\n");
  deployments.contracts.WatchOracle = watchOracleAddress;

  // 5. Deploy Marketplace
  console.log("🏪 Deploying WatchMarketplace...");
  const WatchMarketplace = await ethers.getContractFactory("WatchMarketplace");
  const watchMarketplace = await WatchMarketplace.deploy(
    kycRegistryAddress,
    watchNFTAddress,
  );
  await watchMarketplace.waitForDeployment();
  const watchMarketplaceAddress = await watchMarketplace.getAddress();
  console.log(
    "✅ WatchMarketplace deployed to:",
    watchMarketplaceAddress,
    "\n",
  );
  deployments.contracts.WatchMarketplace = watchMarketplaceAddress;

  // Save deployment info
  const deploymentsDir = path.join(__dirname, "..", "deployments");
  if (!fs.existsSync(deploymentsDir)) {
    fs.mkdirSync(deploymentsDir);
  }

  const networkName =
    deployments.network === "unknown" ? "localhost" : deployments.network;
  const deploymentPath = path.join(deploymentsDir, `${networkName}.json`);
  fs.writeFileSync(deploymentPath, JSON.stringify(deployments, null, 2));
  console.log("💾 Deployment info saved to:", deploymentPath, "\n");

  // Initial setup
  console.log("⚙️  Performing initial setup...\n");

  // Whitelist deployer
  console.log("👤 Whitelisting deployer...");
  const tx1 = await kycRegistry.whitelistUser(
    deployer.address,
    "DEPLOYER_001",
    365 * 24 * 60 * 60, // 1 year
    "GLOBAL",
  );
  await tx1.wait();
  console.log("✅ Deployer whitelisted\n");

  // Add initial oracle prices
  console.log("💵 Adding initial watch prices to oracle...");
  const prices = [
    {
      brand: "Rolex",
      model: "Submariner 116610LN",
      price: ethers.parseEther("15000"),
    },
    {
      brand: "Rolex",
      model: "Daytona 116500LN",
      price: ethers.parseEther("35000"),
    },
    {
      brand: "Patek Philippe",
      model: "Nautilus 5711",
      price: ethers.parseEther("150000"),
    },
    {
      brand: "Audemars Piguet",
      model: "Royal Oak 15500ST",
      price: ethers.parseEther("60000"),
    },
  ];

  for (const watch of prices) {
    const tx = await watchOracle.updatePrice(
      watch.brand,
      watch.model,
      watch.price,
      "Initial Deployment",
      95,
    );
    await tx.wait();
    console.log(
      `  ✓ ${watch.brand} ${watch.model}: $${ethers.formatEther(watch.price)}`,
    );
  }
  console.log("\n");

  // Print summary
  console.log("═══════════════════════════════════════════");
  console.log("✨ DEPLOYMENT COMPLETE!");
  console.log("═══════════════════════════════════════════");
  console.log("\n📋 Contract Addresses:\n");
  console.log("  KYCRegistry:      ", kycRegistryAddress);
  console.log("  WatchToken:       ", watchTokenAddress);
  console.log("  WatchNFT:         ", watchNFTAddress);
  console.log("  WatchOracle:      ", watchOracleAddress);
  console.log("  WatchMarketplace: ", watchMarketplaceAddress);
  console.log("\n═══════════════════════════════════════════");
  console.log("\n📝 Next Steps:\n");
  console.log(
    "  1. Run: npx hardhat run scripts/setup-liquidity.ts --network sepolia",
  );
  console.log(
    "  2. Run: npx hardhat run scripts/seed-data.ts --network sepolia",
  );
  console.log("  3. Run: npx hardhat run scripts/verify.ts --network sepolia");
  console.log("  4. Update frontend .env with contract addresses");
  console.log("\n");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
