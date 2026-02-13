import { Router } from "express";
import { ethers } from "ethers";

const router = Router();

/**
 * GET /api/tokens
 * Get WATCH token information
 */
router.get("/", async (req, res) => {
  try {
    const provider = new ethers.JsonRpcProvider(process.env.SEPOLIA_RPC_URL);

    const tokenABI = [
      "function totalSupply() view returns (uint256)",
      "function decimals() view returns (uint8)",
      "function symbol() view returns (string)",
      "function name() view returns (string)",
    ];

    const tokenContract = new ethers.Contract(
      process.env.WATCH_TOKEN_ADDRESS!,
      tokenABI,
      provider,
    );

    const [totalSupply, decimals, symbol, name] = await Promise.all([
      tokenContract.totalSupply(),
      tokenContract.decimals(),
      tokenContract.symbol(),
      tokenContract.name(),
    ]);

    res.json({
      name,
      symbol,
      decimals: decimals.toString(),
      totalSupply: totalSupply.toString(),
      address: process.env.WATCH_TOKEN_ADDRESS,
    });
  } catch (error) {
    console.error("Error fetching token info:", error);
    res.status(500).json({ error: "Failed to fetch token info" });
  }
});

/**
 * GET /api/tokens/:address/balance
 * Get token balance for an address
 */
router.get("/:address/balance", async (req, res) => {
  try {
    const { address } = req.params;
    const provider = new ethers.JsonRpcProvider(process.env.SEPOLIA_RPC_URL);

    const tokenABI = ["function balanceOf(address) view returns (uint256)"];

    const tokenContract = new ethers.Contract(
      process.env.WATCH_TOKEN_ADDRESS!,
      tokenABI,
      provider,
    );

    const balance = await tokenContract.balanceOf(address);

    res.json({
      address,
      balance: balance.toString(),
      formatted: ethers.formatEther(balance),
    });
  } catch (error) {
    console.error("Error fetching balance:", error);
    res.status(500).json({ error: "Failed to fetch balance" });
  }
});

/**
 * GET /api/tokens/price
 * Get current WATCH token price (mock for now)
 */
router.get("/price", async (req, res) => {
  try {
    // In production, fetch from Uniswap pool
    // For demo, return mock data
    res.json({
      price: "0.50",
      priceUSD: "0.50",
      change24h: "+2.5",
      volume24h: "50000",
      marketCap: "500000",
    });
  } catch (error) {
    console.error("Error fetching price:", error);
    res.status(500).json({ error: "Failed to fetch price" });
  }
});

export { router as tokensRouter };
