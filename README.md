# 🕰️ LuxeWatch Token - Tokenized Luxury Watch Platform

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Solidity](https://img.shields.io/badge/Solidity-0.8.20-blue)](https://soliditylang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-14-black)](https://nextjs.org/)
[![Hardhat](https://img.shields.io/badge/Hardhat-latest-yellow)](https://hardhat.org/)

## 📋 Table of Contents

- [Overview](#overview)
- [Why Luxury Watches?](#why-luxury-watches)
- [Technical Stack](#technical-stack)
- [Architecture](#architecture)
- [Core Features](#core-features)
- [Smart Contracts](#smart-contracts)
- [Installation & Setup](#installation--setup)
- [Deployment](#deployment)
- [Usage Guide](#usage-guide)
- [Testing](#testing)
- [Security Considerations](#security-considerations)
- [Bonus Features](#bonus-features)
- [Team & Contributing](#team--contributing)

---

## 🎯 Overview

**LuxeWatch Token** is a comprehensive blockchain platform for tokenizing luxury watches as Real-World Assets (RWAs). The platform enables fractional ownership of watch collections and full ownership of individual pieces through both fungible (ERC-20) and non-fungible (ERC-721) tokens.

### Why This Project?

This platform addresses real market needs:

- **Democratization**: Access to luxury watch investments for retail investors
- **Liquidity**: Trade fractional ownership of expensive watches
- **Transparency**: Blockchain-verified authenticity and ownership
- **Compliance**: Built-in KYC/AML controls for regulatory compliance

---

## 🕰️ Why Luxury Watches?

### Market Justification

**Strong Real-World Asset Choice:**

1. **Established Market**: Global luxury watch market valued at $50B+ annually
2. **Proven Store of Value**: Rolex, Patek Philippe appreciation 5-10% annually
3. **Verifiable Authenticity**: Serial numbers, certificates, expert validation
4. **Liquidity Demand**: High-value items benefit from fractional ownership
5. **Regulatory Clarity**: Physical goods with clear ownership documentation

### Use Cases

**Fungible Tokens (ERC-20)** - `WATCH` Token

- Represents shares in curated watch collections
- Example: 100,000 WATCH tokens = ownership of a $1M Rolex collection
- Enables fractional investment starting at $10-100

**Non-Fungible Tokens (ERC-721)** - Unique Watch NFTs

- Each NFT represents one specific watch
- Contains metadata: brand, model, serial number, condition, valuation
- Enables full ownership transfer of individual pieces

---

## 🛠️ Technical Stack

### Blockchain Layer

- **Blockchain**: Ethereum Sepolia Testnet (EVM-compatible)
- **Smart Contracts**: Solidity 0.8.20
- **Development Framework**: Hardhat
- **Testing**: Hardhat + Chai + Ethers.js

**Why Ethereum/EVM?**

- Mature DeFi ecosystem (Uniswap, oracles)
- Extensive tooling and documentation
- Large developer community
- Industry-standard for tokenization
- Easy integration with existing wallets (MetaMask)

### Frontend

- **Framework**: Next.js 14 (React)
- **Styling**: Tailwind CSS
- **Web3 Integration**: ethers.js v6
- **State Management**: React Context + hooks
- **Wallet Connection**: wagmi + RainbowKit

### Backend & Indexer

- **Runtime**: Node.js + TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL (for indexed data)
- **Event Indexing**: ethers.js event listeners
- **Job Scheduling**: node-cron (1-minute sync interval)

### DEX Integration

- **Protocol**: Uniswap V3
- **Pools**: WATCH/USDC and WATCH/WETH
- **Oracle**: Chainlink for price feeds
- **Initial Liquidity**: Provided via Uniswap Router

---

## 🏗️ Architecture

### System Components

```
┌─────────────────────────────────────────────────────────────┐
│                         Frontend (Next.js)                   │
│  • Wallet Connection  • Token Trading  • KYC Management     │
│  • NFT Marketplace   • Portfolio Display  • Admin Panel     │
└──────────────────┬──────────────────────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────────────────────┐
│                    Backend/Indexer (Node.js)                 │
│  • Event Listener  • Database Sync  • API Endpoints         │
│  • Real-time Updates  • Transaction History                 │
└──────────────────┬──────────────────────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────────────────────┐
│                 Ethereum Sepolia Testnet                     │
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │ KYCRegistry  │  │ WatchToken   │  │ WatchNFT     │     │
│  │  (Compliance)│  │  (ERC-20)    │  │  (ERC-721)   │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │ WatchOracle  │  │ Uniswap V3   │  │ Marketplace  │     │
│  │ (Price Feed) │  │  (DEX Pool)  │  │  (Trading)   │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
└─────────────────────────────────────────────────────────────┘
```

### Smart Contract Interactions

```
User Wallet
    │
    ├─→ KYCRegistry.whitelistUser() ──→ Admin approves KYC
    │
    ├─→ WatchToken.transfer() ──→ Checks KYC whitelist
    │
    ├─→ WatchNFT.mint() ──→ Admin mints watch NFT
    │
    ├─→ Marketplace.listNFT() ──→ Lists NFT for sale
    │
    ├─→ UniswapV3Pool.swap() ──→ Trade WATCH tokens
    │
    └─→ WatchOracle.getLatestPrice() ──→ Get watch valuation
```

---

## ✨ Core Features

### 1. Tokenization of Real-World Assets ✅

#### Fungible Token (ERC-20) - WATCH Token

```solidity
contract WatchToken is ERC20, Ownable {
    IKYCRegistry public kycRegistry;

    // Only whitelisted users can receive tokens
    function _update(address from, address to, uint256 amount)
        internal override
    {
        require(
            kycRegistry.isWhitelisted(to) &&
            !kycRegistry.isBlacklisted(to),
            "Recipient not KYC verified"
        );
        super._update(from, to, amount);
    }
}
```

**Features:**

- Total Supply: 1,000,000 WATCH tokens
- Represents fractional ownership of watch collections
- Tradeable on Uniswap V3
- Compliant transfers (KYC-gated)

#### Non-Fungible Token (ERC-721) - Unique Watches

```solidity
contract WatchNFT is ERC721URIStorage, Ownable {
    struct WatchMetadata {
        string brand;           // e.g., "Rolex"
        string model;           // e.g., "Submariner 116610LN"
        string serialNumber;    // Unique identifier
        uint256 purchasePrice;  // Original price in USD
        uint256 appraisalValue; // Current appraised value
        uint256 manufactureYear;
        string condition;       // "Excellent", "Good", etc.
        string certificates;    // IPFS hash of documents
    }
}
```

**Features:**

- Each NFT = one unique luxury watch
- Rich metadata (brand, model, serial, valuation)
- IPFS-stored certificates and images
- Transferable only between whitelisted users

---

### 2. Compliance: On-Chain KYC & Whitelist/Blacklist ✅

#### KYC Registry Contract

```solidity
contract KYCRegistry is Ownable {
    mapping(address => bool) public whitelisted;
    mapping(address => bool) public blacklisted;
    mapping(address => KYCData) public kycData;

    struct KYCData {
        string userId;        // Off-chain KYC provider ID
        uint256 verifiedAt;   // Timestamp
        uint256 expiresAt;    // KYC expiration
        string region;        // Regulatory region
    }

    event UserWhitelisted(address indexed user, string userId);
    event UserBlacklisted(address indexed user, string reason);
    event UserRemoved(address indexed user);

    function whitelistUser(
        address user,
        string memory userId,
        uint256 validityPeriod,
        string memory region
    ) external onlyOwner {
        require(!blacklisted[user], "User is blacklisted");
        whitelisted[user] = true;
        kycData[user] = KYCData({
            userId: userId,
            verifiedAt: block.timestamp,
            expiresAt: block.timestamp + validityPeriod,
            region: region
        });
        emit UserWhitelisted(user, userId);
    }

    function blacklistUser(address user, string memory reason)
        external onlyOwner
    {
        blacklisted[user] = true;
        whitelisted[user] = false;
        emit UserBlacklisted(user, reason);
    }

    function isWhitelisted(address user) external view returns (bool) {
        return whitelisted[user] &&
               !blacklisted[user] &&
               kycData[user].expiresAt > block.timestamp;
    }
}
```

**Compliance Features:**

- ✅ On-chain whitelist verification
- ✅ Blacklist override (even if KYC verified)
- ✅ KYC expiration mechanism
- ✅ Regional compliance tracking
- ✅ Enforced in all token transfers

---

### 3. Token Trading (On-Chain) ✅

#### Uniswap V3 Integration

**Liquidity Pools Created:**

1. **WATCH/USDC** - Primary trading pair
   - Fee Tier: 0.3%
   - Initial Liquidity: 100,000 WATCH + 50,000 USDC
   - Price: $0.50 per WATCH

2. **WATCH/WETH** - Secondary pair
   - Fee Tier: 0.3%
   - Initial Liquidity: 50,000 WATCH + 10 WETH

#### Compliant DEX Trading

```solidity
contract ComplianceLayer {
    IKYCRegistry public kycRegistry;

    // Hook for Uniswap swaps
    function beforeSwap(address user) external view {
        require(
            kycRegistry.isWhitelisted(user),
            "User not KYC verified"
        );
    }
}
```

**Trading Options:**

1. **DEX Trading**: Direct Uniswap V3 swaps (WATCH ↔ USDC/WETH)
2. **P2P Marketplace**: List NFTs for sale with fixed price
3. **Auction System**: Bid on rare watch NFTs

---

### 4. Real-Time On-Chain Awareness (Indexer) ✅

#### Event Indexing System

**Architecture:**

```
Ethereum Node (Sepolia)
    │
    ├─→ WebSocket Connection
    │       │
    │       ├─→ Listen: Transfer events
    │       ├─→ Listen: KYC events
    │       ├─→ Listen: NFT mints/sales
    │       └─→ Listen: Swap events (Uniswap)
    │
    ▼
Indexer Service (Node.js)
    │
    ├─→ Process events
    ├─→ Update PostgreSQL database
    └─→ Emit WebSocket updates to frontend
    │
    ▼
Frontend (Real-time updates)
```

**Indexed Events:**

```typescript
// contracts/events.ts
const events = {
  WatchToken: [
    "Transfer(address,address,uint256)",
    "Approval(address,address,uint256)",
  ],
  WatchNFT: [
    "Transfer(address,address,uint256)",
    "NFTMinted(uint256,string,string,uint256)",
  ],
  KYCRegistry: [
    "UserWhitelisted(address,string)",
    "UserBlacklisted(address,string)",
    "UserRemoved(address)",
  ],
  Marketplace: [
    "NFTListed(uint256,address,uint256)",
    "NFTSold(uint256,address,address,uint256)",
    "ListingCancelled(uint256,address)",
  ],
  UniswapV3Pool: ["Swap(address,address,int256,int256,uint160,uint128,int24)"],
};
```

**Indexer Implementation:**

```typescript
// backend/indexer/EventIndexer.ts
import { ethers } from "ethers";
import cron from "node-cron";

class EventIndexer {
  private provider: ethers.JsonRpcProvider;
  private lastBlock: number;

  constructor() {
    this.provider = new ethers.JsonRpcProvider(process.env.SEPOLIA_RPC_URL);
    this.lastBlock = 0;
  }

  // Runs every minute
  startIndexing() {
    cron.schedule("*/1 * * * *", async () => {
      await this.indexLatestEvents();
    });
  }

  async indexLatestEvents() {
    const currentBlock = await this.provider.getBlockNumber();
    const events = await this.fetchEvents(this.lastBlock, currentBlock);

    for (const event of events) {
      await this.processEvent(event);
    }

    this.lastBlock = currentBlock;
  }

  async processEvent(event: ethers.Log) {
    // Parse event
    // Update database
    // Emit to WebSocket clients
  }
}
```

**Real-Time Frontend Updates:**

- User swaps on Uniswap directly → App shows updated balance within 1 minute
- NFT sold outside UI → Marketplace reflects new owner
- KYC status changed → User access updated immediately

---

### 5. Oracles ✅

#### Watch Price Oracle

**Purpose:** Provide on-chain price data for luxury watches to enable:

- Accurate NFT valuations
- Loan collateralization
- Insurance calculations
- Portfolio tracking

**Implementation:**

```solidity
contract WatchOracle is Ownable {
    struct PriceData {
        uint256 price;        // Price in USD (18 decimals)
        uint256 timestamp;
        string source;        // e.g., "Chrono24", "Expert Appraisal"
        uint256 confidence;   // 0-100 confidence score
    }

    // brand => model => PriceData
    mapping(string => mapping(string => PriceData)) public prices;

    // Authorized price updaters (can be Chainlink nodes)
    mapping(address => bool) public priceProviders;

    event PriceUpdated(
        string brand,
        string model,
        uint256 price,
        uint256 timestamp,
        string source
    );

    function updatePrice(
        string memory brand,
        string memory model,
        uint256 price,
        string memory source,
        uint256 confidence
    ) external {
        require(priceProviders[msg.sender], "Not authorized");

        prices[brand][model] = PriceData({
            price: price,
            timestamp: block.timestamp,
            source: source,
            confidence: confidence
        });

        emit PriceUpdated(brand, model, price, block.timestamp, source);
    }

    function getPrice(string memory brand, string memory model)
        external view returns (PriceData memory)
    {
        PriceData memory data = prices[brand][model];
        require(data.timestamp > 0, "Price not available");
        require(
            block.timestamp - data.timestamp < 7 days,
            "Price data stale"
        );
        return data;
    }

    // Aggregated collection value
    function getCollectionValue(string[] memory brands, string[] memory models)
        external view returns (uint256 totalValue)
    {
        for (uint i = 0; i < brands.length; i++) {
            totalValue += prices[brands[i]][models[i]].price;
        }
    }
}
```

**Oracle Data Sources:**

1. **API Integration**: Fetch from Chrono24, WatchBox APIs
2. **Manual Updates**: Expert appraisals for rare pieces
3. **Chainlink Integration** (Bonus): Decentralized price feeds

---

## 📂 Project Structure

```
LuxeWatch-Token/
│
├── contracts/                    # Solidity smart contracts
│   ├── token/
│   │   ├── WatchToken.sol       # ERC-20 fungible token
│   │   └── WatchNFT.sol         # ERC-721 NFT for watches
│   ├── compliance/
│   │   └── KYCRegistry.sol      # Whitelist/blacklist management
│   ├── marketplace/
│   │   └── WatchMarketplace.sol # NFT trading platform
│   ├── oracle/
│   │   └── WatchOracle.sol      # Price feed oracle
│   └── interfaces/
│       ├── IKYCRegistry.sol
│       └── IWatchOracle.sol
│
├── scripts/                      # Deployment scripts
│   ├── deploy.ts                # Main deployment script
│   ├── setup-liquidity.ts       # Uniswap pool setup
│   ├── seed-data.ts             # Test data seeding
│   └── verify.ts                # Contract verification
│
├── test/                         # Contract tests
│   ├── WatchToken.test.ts
│   ├── WatchNFT.test.ts
│   ├── KYCRegistry.test.ts
│   ├── Marketplace.test.ts
│   └── integration.test.ts
│
├── frontend/                     # Next.js frontend
│   ├── src/
│   │   ├── app/                 # Next.js 14 app router
│   │   │   ├── page.tsx         # Home page
│   │   │   ├── marketplace/     # NFT marketplace
│   │   │   ├── portfolio/       # User portfolio
│   │   │   ├── trade/           # Token trading
│   │   │   └── admin/           # Admin panel (KYC)
│   │   ├── components/
│   │   │   ├── WalletConnect.tsx
│   │   │   ├── NFTCard.tsx
│   │   │   ├── TradeInterface.tsx
│   │   │   └── KYCForm.tsx
│   │   ├── hooks/
│   │   │   ├── useContract.ts
│   │   │   ├── useKYC.ts
│   │   │   └── useIndexer.ts
│   │   ├── lib/
│   │   │   ├── contracts.ts     # Contract ABIs & addresses
│   │   │   └── ethers.ts        # Ethers setup
│   │   └── contexts/
│   │       └── Web3Context.tsx
│   └── public/
│       └── watch-images/        # Watch photos
│
├── backend/                      # Backend & Indexer
│   ├── src/
│   │   ├── indexer/
│   │   │   ├── EventIndexer.ts  # Main indexer
│   │   │   ├── EventProcessor.ts
│   │   │   └── BlockchainClient.ts
│   │   ├── api/
│   │   │   ├── routes/
│   │   │   │   ├── tokens.ts    # Token data endpoints
│   │   │   │   ├── nfts.ts      # NFT data
│   │   │   │   └── users.ts     # User KYC status
│   │   │   └── server.ts
│   │   ├── database/
│   │   │   ├── models/          # Prisma models
│   │   │   └── migrations/
│   │   └── services/
│   │       ├── OracleService.ts # Price updates
│   │       └── KYCService.ts    # KYC verification
│   └── prisma/
│       └── schema.prisma        # Database schema
│
├── deployments/                  # Deployed addresses
│   └── sepolia.json
│
├── hardhat.config.ts            # Hardhat configuration
├── package.json
├── tsconfig.json
├── .env.example
└── README.md                    # This file
```

---

## 🚀 Installation & Setup

### Prerequisites

- Node.js v18+ and npm/yarn
- MetaMask wallet
- Sepolia testnet ETH (from faucet)
- PostgreSQL (for indexer)

### 1. Clone Repository

```bash
git clone https://github.com/your-username/luxewatch-token.git
cd luxewatch-token
```

### 2. Install Dependencies

```bash
# Install root dependencies
npm install

# Install frontend dependencies
cd frontend
npm install
cd ..

# Install backend dependencies
cd backend
npm install
cd ..
```

### 3. Environment Setup

Create `.env` file in root:

```env
# Blockchain
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY
PRIVATE_KEY=your_private_key_here
ETHERSCAN_API_KEY=your_etherscan_api_key

# Uniswap
UNISWAP_V3_FACTORY=0x1F98431c8aD98523631AE4a59f267346ea31F984
UNISWAP_V3_ROUTER=0xE592427A0AEce92De3Edee1F18E0157C05861564
WETH_ADDRESS=0x7b79995e5f793A07Bc00c21412e50Ecae098E7f9

# Frontend
NEXT_PUBLIC_CHAIN_ID=11155111
NEXT_PUBLIC_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY

# Backend
DATABASE_URL=postgresql://user:password@localhost:5432/luxewatch
PORT=3001
```

Create `frontend/.env.local`:

```env
NEXT_PUBLIC_CHAIN_ID=11155111
NEXT_PUBLIC_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY
NEXT_PUBLIC_API_URL=http://localhost:3001
```

### 4. Database Setup

```bash
cd backend
npx prisma migrate dev
npx prisma generate
cd ..
```

---

## 📜 Smart Contracts

### Compile Contracts

```bash
npx hardhat compile
```

### Run Tests

```bash
npx hardhat test
npx hardhat coverage
```

### Deploy to Sepolia

```bash
# Deploy all contracts
npx hardhat run scripts/deploy.ts --network sepolia

# Setup Uniswap liquidity
npx hardhat run scripts/setup-liquidity.ts --network sepolia

# Verify contracts on Etherscan
npx hardhat run scripts/verify.ts --network sepolia
```

### Contract Addresses (Sepolia)

After deployment, addresses will be saved in `deployments/sepolia.json`:

```json
{
  "KYCRegistry": "0x...",
  "WatchToken": "0x...",
  "WatchNFT": "0x...",
  "WatchOracle": "0x...",
  "WatchMarketplace": "0x...",
  "UniswapV3Pool_WATCH_USDC": "0x..."
}
```

---

## 🎨 Frontend Application

### Start Development Server

```bash
cd frontend
npm run dev
```

Access at: `http://localhost:3000`

### Key Pages

1. **Home** (`/`)
   - Platform overview
   - Connect wallet button
   - Recent NFT listings
   - Token price chart

2. **Marketplace** (`/marketplace`)
   - Browse all watch NFTs
   - Filter by brand, price, condition
   - Buy/sell NFTs
   - Bid on auctions

3. **Trade** (`/trade`)
   - Swap WATCH tokens
   - Uniswap integration
   - Price charts
   - Transaction history

4. **Portfolio** (`/portfolio`)
   - Your WATCH token balance
   - Your NFTs
   - Transaction history
   - Total portfolio value

5. **Admin** (`/admin`)
   - KYC management
   - Whitelist users
   - Blacklist addresses
   - Mint new NFTs
   - Update oracle prices

### Build for Production

```bash
npm run build
npm run start
```

### Deploy to Vercel

```bash
vercel --prod
```

---

## 🔧 Backend & Indexer

### Start Backend Server

```bash
cd backend
npm run dev
```

Server runs on: `http://localhost:3001`

### API Endpoints

#### Token Endpoints

- `GET /api/tokens` - Get all token data
- `GET /api/tokens/:address/balance` - Get user balance
- `GET /api/tokens/price` - Get current WATCH price

#### NFT Endpoints

- `GET /api/nfts` - List all NFTs
- `GET /api/nfts/:tokenId` - Get specific NFT
- `GET /api/nfts/user/:address` - Get user's NFTs

#### User Endpoints

- `GET /api/users/:address/kyc` - Get KYC status
- `POST /api/users/kyc/request` - Request KYC verification
- `GET /api/users/:address/transactions` - Get transaction history

#### Oracle Endpoints

- `GET /api/oracle/price/:brand/:model` - Get watch price
- `POST /api/oracle/update` - Update price (admin only)

### Start Indexer

```bash
cd backend
npm run indexer
```

The indexer will:

- Connect to Sepolia node via WebSocket
- Listen for all contract events
- Update PostgreSQL database every minute
- Emit real-time updates to connected frontends

---

## 🧪 Testing

### Unit Tests

```bash
npx hardhat test
```

### Coverage Report

```bash
npx hardhat coverage
```

### Integration Tests

```bash
npx hardhat test test/integration.test.ts
```

### Frontend Tests

```bash
cd frontend
npm run test
```

### Test Scenarios

1. **KYC Workflow**
   - Admin whitelists user
   - User can receive tokens
   - Blacklisted user blocked from trading

2. **Token Trading**
   - Mint WATCH tokens
   - Add liquidity to Uniswap
   - Swap WATCH for USDC
   - Verify compliance checks

3. **NFT Lifecycle**
   - Mint watch NFT
   - List on marketplace
   - Purchase by whitelisted user
   - Transfer ownership

4. **Oracle Updates**
   - Update watch price
   - Verify data freshness
   - Test stale data rejection

---

## 🔒 Security Considerations

### Smart Contract Security

1. **Access Control**
   - OpenZeppelin `Ownable` for admin functions
   - Role-based access for oracle updaters
   - Multi-sig recommended for production

2. **Compliance Enforcement**
   - KYC checks in `_update()` hooks
   - Cannot bypass via DEX (integrated checks)
   - Blacklist overrides whitelist

3. **Reentrancy Protection**
   - OpenZeppelin `ReentrancyGuard`
   - Checks-Effects-Interactions pattern
   - No external calls before state updates

4. **Oracle Security**
   - Authorized providers only
   - Stale data detection (7-day max)
   - Confidence score tracking

### Frontend Security

- Never expose private keys
- Validate all user inputs
- Sanitize data from blockchain
- Use secure RPC endpoints (HTTPS/WSS)

### Backend Security

- Environment variables for secrets
- Database input sanitization
- Rate limiting on API endpoints
- CORS configuration

---

## 🎁 Bonus Features

### 1. Multi-Sig Wallet Support ⭐

**Implementation:**

- Gnosis Safe integration
- Admin operations require 2-of-3 signatures
- Protocol treasury controlled by multi-sig
- Enhanced security for high-value operations

```solidity
contract MultiSigAdmin {
    address[] public signers;
    uint256 public requiredSignatures = 2;

    mapping(bytes32 => mapping(address => bool)) public confirmations;

    function executeAdminAction(/* ... */) external {
        bytes32 txHash = keccak256(/* ... */);
        require(getConfirmationCount(txHash) >= requiredSignatures);
        // Execute action
    }
}
```

### 2. Gas Sponsoring (Meta-Transactions) ⭐

**Implementation:**

- ERC-2771 compliant contracts
- OpenZeppelin Defender Relayer
- Users sign messages off-chain
- Platform pays gas fees

**Benefits:**

- Improved UX (no gas for users)
- Onboard users without ETH
- Reduce friction in trading

```solidity
import "@openzeppelin/contracts/metatx/ERC2771Context.sol";

contract WatchToken is ERC20, ERC2771Context {
    constructor(address trustedForwarder)
        ERC2771Context(trustedForwarder)
    {}

    function _msgSender() internal view override returns (address) {
        return ERC2771Context._msgSender();
    }
}
```

### 3. Advanced Features

**Implemented:**

- 📊 Portfolio analytics dashboard
- 🔔 Price alerts and notifications
- 📱 Mobile-responsive design
- 🌍 Multi-language support (EN/FR)
- 📈 Historical price charts (24h, 7d, 30d)
- 🔍 Advanced search and filters
- 🏆 Rare watch badges and rankings

---

## 📊 Deployment Checklist

- [ ] Compile contracts: `npx hardhat compile`
- [ ] Run tests: `npx hardhat test`
- [ ] Deploy KYCRegistry
- [ ] Deploy WatchToken (with KYCRegistry address)
- [ ] Deploy WatchNFT (with KYCRegistry address)
- [ ] Deploy WatchOracle
- [ ] Deploy WatchMarketplace
- [ ] Setup Uniswap V3 pools (WATCH/USDC, WATCH/WETH)
- [ ] Add initial liquidity
- [ ] Verify contracts on Etherscan
- [ ] Update frontend contract addresses
- [ ] Deploy frontend to Vercel
- [ ] Start backend server
- [ ] Start indexer service
- [ ] Seed test data
- [ ] Whitelist test users
- [ ] Mint test NFTs
- [ ] Update oracle prices
- [ ] Test end-to-end workflows

---

## 👥 Team & Contributing

### Team Members

- **Your Name** - Smart Contracts & Architecture
- **Team Member 2** - Frontend Development
- **Team Member 3** - Backend & Indexer
- **Team Member 4** - Testing & Documentation

### Contributing Guidelines

1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open Pull Request

### Development Workflow

- Use feature branches
- Write tests for new features
- Update documentation
- Code review required before merge

---

## 📚 Resources & References

### Documentation

- [Ethereum](https://ethereum.org/developers)
- [Solidity](https://docs.soliditylang.org/)
- [Hardhat](https://hardhat.org/docs)
- [OpenZeppelin](https://docs.openzeppelin.com/)
- [Uniswap V3](https://docs.uniswap.org/protocol/introduction)
- [ethers.js](https://docs.ethers.org/)
- [Next.js](https://nextjs.org/docs)

### Tutorials Referenced

- ERC-20 token standard
- ERC-721 NFT standard
- Uniswap V3 integration
- Chainlink oracles
- Event indexing patterns

---

## 🐛 Common Issues & Solutions

### Issue: "Transaction reverted: User not KYC verified"

**Solution:** Ensure your wallet address is whitelisted via admin panel

### Issue: "Insufficient liquidity"

**Solution:** Run `scripts/setup-liquidity.ts` to add liquidity to pools

### Issue: "RPC Error: Too Many Requests"

**Solution:** Use dedicated RPC endpoint (Alchemy/Infura) instead of public nodes

### Issue: "Indexer not syncing"

**Solution:** Check WebSocket connection and database connectivity
