import { Router } from "express";
import { PrismaClient } from "@prisma/client";

const router = Router();
const prisma = new PrismaClient();

/**
 * GET /api/nfts
 * Get all NFTs with optional filters
 */
router.get("/", async (req, res) => {
  try {
    const { limit = 10, offset = 0, brand, owner } = req.query;

    const where: any = {};
    if (brand) where.brand = brand;
    if (owner) where.ownerId = (owner as string).toLowerCase();

    const nfts = await prisma.nFT.findMany({
      where,
      take: parseInt(limit as string),
      skip: parseInt(offset as string),
      include: {
        owner: true,
        listings: {
          where: { active: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    res.json(nfts);
  } catch (error) {
    console.error("Error fetching NFTs:", error);
    res.status(500).json({ error: "Failed to fetch NFTs" });
  }
});

/**
 * GET /api/nfts/:tokenId
 * Get specific NFT by token ID
 */
router.get("/:tokenId", async (req, res) => {
  try {
    const { tokenId } = req.params;

    const nft = await prisma.nFT.findUnique({
      where: { tokenId: parseInt(tokenId) },
      include: {
        owner: true,
        listings: {
          where: { active: true },
        },
        transactions: {
          take: 10,
          orderBy: { timestamp: "desc" },
        },
      },
    });

    if (!nft) {
      return res.status(404).json({ error: "NFT not found" });
    }

    res.json(nft);
  } catch (error) {
    console.error("Error fetching NFT:", error);
    res.status(500).json({ error: "Failed to fetch NFT" });
  }
});

/**
 * GET /api/nfts/user/:address
 * Get NFTs owned by specific address
 */
router.get("/user/:address", async (req, res) => {
  try {
    const { address } = req.params;

    const user = await prisma.user.findUnique({
      where: { address: address.toLowerCase() },
      include: {
        nfts: {
          include: {
            listings: {
              where: { active: true },
            },
          },
        },
      },
    });

    if (!user) {
      return res.json([]);
    }

    res.json(user.nfts);
  } catch (error) {
    console.error("Error fetching user NFTs:", error);
    res.status(500).json({ error: "Failed to fetch user NFTs" });
  }
});

export { router as nftsRouter };
