import { Router } from "express";
import { PrismaClient } from "@prisma/client";

const router = Router();
const prisma = new PrismaClient();

/**
 * GET /api/users/:address/kyc
 * Get KYC status for an address
 */
router.get("/:address/kyc", async (req, res) => {
  try {
    const { address } = req.params;

    const user = await prisma.user.findUnique({
      where: { address: address.toLowerCase() },
      select: {
        address: true,
        kycStatus: true,
        kycData: true,
        createdAt: true,
      },
    });

    if (!user) {
      return res.json({ kycStatus: false });
    }

    res.json(user);
  } catch (error) {
    console.error("Error fetching KYC status:", error);
    res.status(500).json({ error: "Failed to fetch KYC status" });
  }
});

/**
 * GET /api/users/:address/transactions
 * Get transaction history for an address
 */
router.get("/:address/transactions", async (req, res) => {
  try {
    const { address } = req.params;
    const { limit = 50, offset = 0 } = req.query;

    const transactions = await prisma.transaction.findMany({
      where: {
        OR: [{ from: address.toLowerCase() }, { to: address.toLowerCase() }],
      },
      take: parseInt(limit as string),
      skip: parseInt(offset as string),
      orderBy: { timestamp: "desc" },
      include: {
        nft: true,
      },
    });

    res.json(transactions);
  } catch (error) {
    console.error("Error fetching transactions:", error);
    res.status(500).json({ error: "Failed to fetch transactions" });
  }
});

/**
 * GET /api/users/:address/portfolio
 * Get user's portfolio value
 */
router.get("/:address/portfolio", async (req, res) => {
  try {
    const { address } = req.params;

    const user = await prisma.user.findUnique({
      where: { address: address.toLowerCase() },
      include: {
        nfts: true,
      },
    });

    if (!user) {
      return res.json({ nfts: [], totalValue: "0" });
    }

    // Calculate total portfolio value
    const totalValue = user.nfts.reduce((sum, nft) => {
      return sum + BigInt(nft.appraisalValue);
    }, BigInt(0));

    res.json({
      nfts: user.nfts,
      totalValue: totalValue.toString(),
      nftCount: user.nfts.length,
    });
  } catch (error) {
    console.error("Error fetching portfolio:", error);
    res.status(500).json({ error: "Failed to fetch portfolio" });
  }
});

export { router as usersRouter };
