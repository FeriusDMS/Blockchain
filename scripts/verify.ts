import { ethers } from "hardhat";
import fs from "fs";
import path from "path";

/**
 * Verify contracts on Etherscan
 */
async function main() {
  console.log("🔍 Verifying contracts on Etherscan...\n");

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

  console.log("📜 Verifying KYCRegistry...");
  try {
    await hre.run("verify:verify", {
      address: deployments.contracts.KYCRegistry,
      constructorArguments: [],
    });
    console.log("✅ KYCRegistry verified\n");
  } catch (error: any) {
    console.log("⚠️  KYCRegistry:", error.message, "\n");
  }

  console.log("🪙 Verifying WatchToken...");
  try {
    await hre.run("verify:verify", {
      address: deployments.contracts.WatchToken,
      constructorArguments: [deployments.contracts.KYCRegistry],
    });
    console.log("✅ WatchToken verified\n");
  } catch (error: any) {
    console.log("⚠️  WatchToken:", error.message, "\n");
  }

  console.log("🖼️  Verifying WatchNFT...");
  try {
    await hre.run("verify:verify", {
      address: deployments.contracts.WatchNFT,
      constructorArguments: [deployments.contracts.KYCRegistry],
    });
    console.log("✅ WatchNFT verified\n");
  } catch (error: any) {
    console.log("⚠️  WatchNFT:", error.message, "\n");
  }

  console.log("🔮 Verifying WatchOracle...");
  try {
    await hre.run("verify:verify", {
      address: deployments.contracts.WatchOracle,
      constructorArguments: [],
    });
    console.log("✅ WatchOracle verified\n");
  } catch (error: any) {
    console.log("⚠️  WatchOracle:", error.message, "\n");
  }

  console.log("🏪 Verifying WatchMarketplace...");
  try {
    await hre.run("verify:verify", {
      address: deployments.contracts.WatchMarketplace,
      constructorArguments: [
        deployments.contracts.KYCRegistry,
        deployments.contracts.WatchNFT,
      ],
    });
    console.log("✅ WatchMarketplace verified\n");
  } catch (error: any) {
    console.log("⚠️  WatchMarketplace:", error.message, "\n");
  }

  console.log("═══════════════════════════════════════════");
  console.log("✨ VERIFICATION COMPLETE!");
  console.log("═══════════════════════════════════════════\n");
}

// Import hre
const hre = require("hardhat");

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
