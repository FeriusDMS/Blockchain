import { ethers } from "ethers";
import cron from "node-cron";
import dotenv from "dotenv";
import { PrismaClient } from "@prisma/client";

dotenv.config();

const prisma = new PrismaClient();

/**
 * Event Indexer
 * Syncs blockchain events to database every minute
 */
class EventIndexer {
  private provider: ethers.JsonRpcProvider;
  private wsProvider: ethers.WebSocketProvider;
  private contracts: any = {};
  private lastBlock: number = 0;

  constructor() {
    // HTTP provider for queries
    this.provider = new ethers.JsonRpcProvider(process.env.SEPOLIA_RPC_URL);

    // WebSocket provider for real-time events
    this.wsProvider = new ethers.WebSocketProvider(
      process.env.SEPOLIA_WSS_URL!,
    );

    this.initializeContracts();
  }

  private async initializeContracts() {
    // Contract ABIs (minimal for events)
    const KYC_ABI = [
      "event UserWhitelisted(address indexed user, string userId, string region, uint256 expiresAt)",
      "event UserBlacklisted(address indexed user, string reason)",
    ];

    const TOKEN_ABI = [
      "event Transfer(address indexed from, address indexed to, uint256 value)",
    ];

    const NFT_ABI = [
      "event Transfer(address indexed from, address indexed to, uint256 indexed tokenId)",
      "event WatchNFTMinted(uint256 indexed tokenId, string brand, string model, string serialNumber, uint256 appraisalValue)",
    ];

    const MARKETPLACE_ABI = [
      "event NFTListed(uint256 indexed tokenId, address indexed seller, uint256 price, uint256 timestamp)",
      "event NFTSold(uint256 indexed tokenId, address indexed seller, address indexed buyer, uint256 price, uint256 fee)",
    ];

    // Initialize contracts
    this.contracts.kyc = new ethers.Contract(
      process.env.KYC_REGISTRY_ADDRESS!,
      KYC_ABI,
      this.provider,
    );

    this.contracts.token = new ethers.Contract(
      process.env.WATCH_TOKEN_ADDRESS!,
      TOKEN_ABI,
      this.provider,
    );

    this.contracts.nft = new ethers.Contract(
      process.env.WATCH_NFT_ADDRESS!,
      NFT_ABI,
      this.provider,
    );

    this.contracts.marketplace = new ethers.Contract(
      process.env.WATCH_MARKETPLACE_ADDRESS!,
      MARKETPLACE_ABI,
      this.provider,
    );

    // Load last synced block
    const state = await prisma.indexerState.findFirst();
    this.lastBlock =
      state?.lastBlock || parseInt(process.env.START_BLOCK || "0");

    console.log("📜 Contracts initialized");
    console.log("📍 Starting from block:", this.lastBlock);
  }

  /**
   * Start indexing on a schedule
   */
  public start() {
    console.log("🔄 Starting event indexer...");
    console.log("⏰ Sync interval: every 1 minute\n");

    // Run immediately
    this.indexEvents();

    // Schedule every minute
    cron.schedule("*/1 * * * *", () => {
      this.indexEvents();
    });

    // Listen for real-time events
    this.setupRealtimeListeners();
  }

  /**
   * Index events from last block to current
   */
  private async indexEvents() {
    try {
      const currentBlock = await this.provider.getBlockNumber();

      if (currentBlock <= this.lastBlock) {
        console.log("⏭️  No new blocks");
        return;
      }

      console.log(
        `\n🔍 Syncing blocks ${this.lastBlock + 1} to ${currentBlock}`,
      );

      // Fetch events in batches
      const batchSize = 1000;
      for (
        let from = this.lastBlock + 1;
        from <= currentBlock;
        from += batchSize
      ) {
        const to = Math.min(from + batchSize - 1, currentBlock);
        await this.processBatch(from, to);
      }

      // Update last block
      await prisma.indexerState.upsert({
        where: { id: 1 },
        update: { lastBlock: currentBlock, lastSync: new Date() },
        create: { lastBlock: currentBlock, lastSync: new Date() },
      });

      this.lastBlock = currentBlock;
      console.log(`✅ Synced to block ${currentBlock}\n`);
    } catch (error) {
      console.error("❌ Indexing error:", error);
    }
  }

  /**
   * Process a batch of blocks
   */
  private async processBatch(fromBlock: number, toBlock: number) {
    const filter = {
      fromBlock,
      toBlock,
    };

    // Fetch all events
    const [kycEvents, tokenTransfers, nftTransfers, marketplaceEvents] =
      await Promise.all([
        this.contracts.kyc.queryFilter("UserWhitelisted", fromBlock, toBlock),
        this.contracts.token.queryFilter("Transfer", fromBlock, toBlock),
        this.contracts.nft.queryFilter("Transfer", fromBlock, toBlock),
        this.contracts.marketplace.queryFilter("NFTListed", fromBlock, toBlock),
      ]);

    // Process events
    for (const event of kycEvents) {
      await this.handleKYCEvent(event);
    }

    for (const event of tokenTransfers) {
      await this.handleTokenTransfer(event);
    }

    for (const event of nftTransfers) {
      await this.handleNFTTransfer(event);
    }

    for (const event of marketplaceEvents) {
      await this.handleMarketplaceEvent(event);
    }
  }

  /**
   * Handle KYC events
   */
  private async handleKYCEvent(event: any) {
    const { user, userId, region } = event.args;

    await prisma.user.upsert({
      where: { address: user.toLowerCase() },
      update: {
        kycStatus: true,
        kycData: { userId, region },
        updatedAt: new Date(),
      },
      create: {
        address: user.toLowerCase(),
        kycStatus: true,
        kycData: { userId, region },
      },
    });

    console.log(`  ✓ KYC: ${user} verified`);
  }

  /**
   * Handle token transfers
   */
  private async handleTokenTransfer(event: any) {
    const { from, to, value } = event.args;
    const block = await event.getBlock();

    // Ensure users exist
    await this.ensureUser(from);
    await this.ensureUser(to);

    // Record transaction
    await prisma.transaction.create({
      data: {
        type: "TOKEN_TRANSFER",
        from: from.toLowerCase(),
        to: to.toLowerCase(),
        amount: value.toString(),
        txHash: event.transactionHash,
        blockNumber: event.blockNumber,
        timestamp: new Date(block.timestamp * 1000),
        userId: to.toLowerCase(), // Associate with recipient
      },
    });

    console.log(`  ✓ Token Transfer: ${ethers.formatEther(value)} WATCH`);
  }

  /**
   * Handle NFT transfers
   */
  private async handleNFTTransfer(event: any) {
    const { from, to, tokenId } = event.args;
    const block = await event.getBlock();

    // Ensure users exist
    await this.ensureUser(from);
    await this.ensureUser(to);

    // Update NFT owner if exists
    const nft = await prisma.nFT.findUnique({
      where: { tokenId: parseInt(tokenId.toString()) },
    });

    if (nft) {
      await prisma.nFT.update({
        where: { tokenId: parseInt(tokenId.toString()) },
        data: { ownerId: to.toLowerCase() },
      });
    }

    // Record transaction
    await prisma.transaction.create({
      data: {
        type: "NFT_TRANSFER",
        from: from.toLowerCase(),
        to: to.toLowerCase(),
        nftId: nft?.id,
        txHash: event.transactionHash,
        blockNumber: event.blockNumber,
        timestamp: new Date(block.timestamp * 1000),
        userId: to.toLowerCase(),
      },
    });

    console.log(`  ✓ NFT Transfer: Token #${tokenId}`);
  }

  /**
   * Handle marketplace events
   */
  private async handleMarketplaceEvent(event: any) {
    const { tokenId, seller, price } = event.args;

    const nft = await prisma.nFT.findUnique({
      where: { tokenId: parseInt(tokenId.toString()) },
    });

    if (nft) {
      await prisma.listing.create({
        data: {
          nftId: nft.id,
          seller: seller.toLowerCase(),
          price: price.toString(),
          active: true,
          listedAt: new Date(),
        },
      });
    }

    console.log(
      `  ✓ NFT Listed: Token #${tokenId} for ${ethers.formatEther(price)} ETH`,
    );
  }

  /**
   * Ensure user exists in database
   */
  private async ensureUser(address: string) {
    if (address === ethers.ZeroAddress) return;

    await prisma.user.upsert({
      where: { address: address.toLowerCase() },
      update: {},
      create: { address: address.toLowerCase() },
    });
  }

  /**
   * Setup real-time WebSocket listeners
   */
  private setupRealtimeListeners() {
    console.log("🔴 Setting up real-time event listeners...\n");

    // Listen for new blocks
    this.wsProvider.on("block", (blockNumber) => {
      console.log(`📦 New block: ${blockNumber}`);
    });

    // Listen for specific events in real-time
    this.contracts.nft.on("Transfer", (from, to, tokenId, event) => {
      console.log(
        `🔔 Real-time NFT Transfer: #${tokenId} from ${from} to ${to}`,
      );
      this.handleNFTTransfer(event);
    });
  }
}

// Start indexer
const indexer = new EventIndexer();
indexer.start();

console.log("✨ Event Indexer is running!");
