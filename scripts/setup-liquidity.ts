import { ethers } from "hardhat";
import fs from "fs";
import path from "path";

/**
 * Setup Uniswap V3 liquidity pools for WATCH token
 * NOTE: This is a simplified version. In production, use Uniswap SDK
 */
async function main() {
  console.log("💧 Setting up Uniswap V3 liquidity...\n");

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
  const [deployer] = await ethers.getSigners();

  console.log("📝 Deployer:", deployer.address);
  console.log(
    "💰 Balance:",
    ethers.formatEther(await ethers.provider.getBalance(deployer.address)),
    "ETH\n",
  );

  // Contract addresses (Sepolia)
  const UNISWAP_V3_FACTORY = process.env.UNISWAP_V3_FACTORY;
  const UNISWAP_V3_POSITION_MANAGER = process.env.UNISWAP_V3_POSITION_MANAGER;
  const WETH_ADDRESS = process.env.WETH_ADDRESS;

  if (!UNISWAP_V3_FACTORY || !UNISWAP_V3_POSITION_MANAGER || !WETH_ADDRESS) {
    throw new Error("Missing Uniswap addresses in .env");
  }

  const watchToken = await ethers.getContractAt(
    "WatchToken",
    deployments.contracts.WatchToken,
  );

  console.log("📋 Configuration:");
  console.log("  WATCH Token:", deployments.contracts.WatchToken);
  console.log("  WETH:", WETH_ADDRESS);
  console.log("  Uniswap Factory:", UNISWAP_V3_FACTORY);
  console.log("\n");

  // Get WETH contract
  const WETH_ABI = [
    "function deposit() payable",
    "function approve(address spender, uint256 amount) returns (bool)",
    "function balanceOf(address) view returns (uint256)",
  ];
  const weth = await ethers.getContractAt(WETH_ABI, WETH_ADDRESS);

  // Amount of tokens to add
  const watchAmount = ethers.parseEther("50000"); // 50,000 WATCH
  const wethAmount = ethers.parseEther("10"); // 10 WETH

  console.log("💵 Liquidity amounts:");
  console.log("  WATCH:", ethers.formatEther(watchAmount));
  console.log("  WETH:", ethers.formatEther(wethAmount), "\n");

  // 1. Wrap ETH to WETH
  console.log("🔄 Wrapping ETH to WETH...");
  const wrapTx = await weth.deposit({ value: wethAmount });
  await wrapTx.wait();
  console.log("✅ Wrapped", ethers.formatEther(wethAmount), "WETH\n");

  // 2. Approve Position Manager
  console.log("✅ Approving tokens for Position Manager...");

  const approveTx1 = await watchToken.approve(
    UNISWAP_V3_POSITION_MANAGER,
    watchAmount,
  );
  await approveTx1.wait();
  console.log("  ✓ WATCH approved");

  const approveTx2 = await weth.approve(
    UNISWAP_V3_POSITION_MANAGER,
    wethAmount,
  );
  await approveTx2.wait();
  console.log("  ✓ WETH approved\n");

  console.log("═══════════════════════════════════════════");
  console.log("⚠️  MANUAL STEP REQUIRED!");
  console.log("═══════════════════════════════════════════");
  console.log("\n📝 Next steps:\n");
  console.log("1. Go to Uniswap V3 interface: https://app.uniswap.org/");
  console.log("2. Connect with your deployer wallet");
  console.log("3. Create a new pool: WATCH/WETH");
  console.log("4. Add liquidity with approved amounts");
  console.log("\nOR\n");
  console.log("Use Uniswap SDK to create pool programmatically.");
  console.log("See: https://docs.uniswap.org/sdk/v3/guides/liquidity/");
  console.log("\n💡 Tip: Set price range around current market rate");
  console.log("   Example: 1 WATCH = 0.0002 ETH ($0.50 @ $2500/ETH)");
  console.log("\n");

  // Save info
  deployments.liquidity = {
    watchAmount: watchAmount.toString(),
    wethAmount: wethAmount.toString(),
    approved: true,
    timestamp: new Date().toISOString(),
  };

  fs.writeFileSync(deploymentPath, JSON.stringify(deployments, null, 2));
  console.log("💾 Liquidity info saved to deployment file\n");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
