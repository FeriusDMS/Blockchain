import { ethers } from "hardhat";
import fs from "fs";
import path from "path";

/**
 * Seed test data: whitelist users, mint NFTs, update prices
 */
async function main() {
  console.log("🌱 Seeding test data...\n");

  // Load deployment addresses
  const networkName = (await ethers.provider.getNetwork()).name;
  const deploymentPath = path.join(
    __dirname,
    "..",
    "deployments",
    `${networkName === "unknown" ? "localhost" : networkName}.json`,
  );

  if (!fs.existsSync(deploymentPath)) {
    throw new Error(`Deployment file not found: ${deploymentPath}`);
  }

  const deployments = JSON.parse(fs.readFileSync(deploymentPath, "utf8"));
  const signers = await ethers.getSigners();
  const deployer = signers[0];
  // On Sepolia we only have 1 signer; on localhost we may have more
  const user1 = signers[1] || deployer;
  const user2 = signers[2] || deployer;
  const user3 = signers[3] || deployer;

  console.log("📝 Using deployer:", deployer.address);
  console.log(
    "👥 Test users:",
    user1.address,
    user2.address,
    user3.address,
    "\n",
  );

  // Get contracts
  const kycRegistry = await ethers.getContractAt(
    "KYCRegistry",
    deployments.contracts.KYCRegistry,
  );
  const watchNFT = await ethers.getContractAt(
    "WatchNFT",
    deployments.contracts.WatchNFT,
  );
  const watchOracle = await ethers.getContractAt(
    "WatchOracle",
    deployments.contracts.WatchOracle,
  );

  // 1. Whitelist test users
  console.log("👤 Whitelisting test users...");
  const users = [user1.address, user2.address, user3.address];
  const userIds = ["USER_001", "USER_002", "USER_003"];
  const regions = ["EU", "US", "ASIA"];

  const tx1 = await kycRegistry.whitelistBatch(
    users,
    userIds,
    365 * 24 * 60 * 60, // 1 year
    regions,
  );
  await tx1.wait();
  console.log("✅ Whitelisted 3 test users\n");

  // 2. Mint test NFTs
  console.log("🖼️  Minting test Watch NFTs...");

  const testWatches = [
    {
      to: user1.address,
      brand: "Rolex",
      model: "Submariner 116610LN",
      serialNumber: "12345ABC",
      price: ethers.parseEther("15000"),
      year: 2020,
      condition: "Excellent",
      uri: "ipfs://QmTest1/metadata.json",
    },
    {
      to: user1.address,
      brand: "Omega",
      model: "Speedmaster Professional",
      serialNumber: "67890DEF",
      price: ethers.parseEther("6000"),
      year: 2021,
      condition: "Mint",
      uri: "ipfs://QmTest2/metadata.json",
    },
    {
      to: user2.address,
      brand: "Patek Philippe",
      model: "Nautilus 5711",
      serialNumber: "PP123789",
      price: ethers.parseEther("150000"),
      year: 2019,
      condition: "Excellent",
      uri: "ipfs://QmTest3/metadata.json",
    },
    {
      to: user3.address,
      brand: "Audemars Piguet",
      model: "Royal Oak 15500ST",
      serialNumber: "AP456123",
      price: ethers.parseEther("60000"),
      year: 2022,
      condition: "Mint",
      uri: "ipfs://QmTest4/metadata.json",
    },
  ];

  for (const watch of testWatches) {
    const tx = await watchNFT.mintWatch(
      watch.to,
      watch.brand,
      watch.model,
      watch.serialNumber,
      watch.price,
      watch.price,
      watch.year,
      watch.condition,
      "",
      watch.uri,
    );
    await tx.wait();
    console.log(`  ✓ Minted ${watch.brand} ${watch.model} for ${watch.to}`);
  }
  console.log("\n");

  // 3. Add more oracle prices
  console.log("💵 Adding more watch prices to oracle...");

  const additionalPrices = [
    {
      brand: "Omega",
      model: "Speedmaster Professional",
      price: ethers.parseEther("6000"),
    },
    {
      brand: "TAG Heuer",
      model: "Carrera Calibre 16",
      price: ethers.parseEther("3500"),
    },
    {
      brand: "Breitling",
      model: "Navitimer B01",
      price: ethers.parseEther("8000"),
    },
    {
      brand: "IWC",
      model: "Pilot's Watch Mark XX",
      price: ethers.parseEther("5000"),
    },
  ];

  for (const watch of additionalPrices) {
    const tx = await watchOracle.updatePrice(
      watch.brand,
      watch.model,
      watch.price,
      "Test Seed Data",
      90,
    );
    await tx.wait();
    console.log(
      `  ✓ ${watch.brand} ${watch.model}: $${ethers.formatEther(watch.price)}`,
    );
  }
  console.log("\n");

  console.log("═══════════════════════════════════════════");
  console.log("✨ TEST DATA SEEDED!");
  console.log("═══════════════════════════════════════════");
  console.log("\n📊 Summary:\n");
  console.log("  • 3 users whitelisted");
  console.log("  • 4 Watch NFTs minted");
  console.log("  • 8 price entries in oracle");
  console.log("\n");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
