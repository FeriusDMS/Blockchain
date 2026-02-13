import { Router } from "express";
import { PrismaClient } from "@prisma/client";

const router = Router();
const prisma = new PrismaClient();

/**
 * GET /api/stats
 * Get platform statistics
 */
router.get("/", async (req, res) => {
  try {
    const [totalNFTs, totalUsers, totalTransactions, activeListings] =
      await Promise.all([
        prisma.nFT.count(),
        prisma.user.count({ where: { kycStatus: true } }),
        prisma.transaction.count(),
        prisma.listing.count({ where: { active: true } }),
      ]);

    // Calculate total value of all NFTs
    const nfts = await prisma.nFT.findMany({
      select: { appraisalValue: true },
    });

    const totalValue = nfts.reduce((sum, nft) => {
      return sum + BigInt(nft.appraisalValue);
    }, BigInt(0));

    // Calculate 24h volume (mock for now)
    const volume24h = BigInt(50000) * BigInt(10 ** 18);

    res.json({
      totalNFTs,
      activeUsers: totalUsers,
      totalValue: totalValue.toString(),
      volume24h: volume24h.toString(),
      totalTransactions,
      activeListings,
    });
  } catch (error) {
    console.error("Error fetching stats:", error);
    res.status(500).json({ error: "Failed to fetch stats" });
  }
});

export { router as statsRouter };
