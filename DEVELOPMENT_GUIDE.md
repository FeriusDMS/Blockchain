# 🛠️ Development Guide

Complete guide for developers working on LuxeWatch Token.

---

## 📦 Installation

### Prerequisites

```bash
# Check versions
node -v    # Should be v18+
npm -v     # Should be v9+
git --version
```

### Initial Setup

```bash
# Clone repository
git clone <your-repo-url>
cd Blockchain

# Install dependencies
npm install

# Setup environment
cp .env.example .env
# Edit .env with your values

# Install frontend dependencies
cd frontend
npm install
cd ..

# Install backend dependencies
cd backend
npm install
cd ..
```

---

## 🔧 Development Workflow

### Smart Contracts

#### Compile Contracts

```bash
npx hardhat compile
```

#### Run Tests

```bash
# All tests
npx hardhat test

# Specific test file
npx hardhat test test/WatchToken.test.ts

# With gas reporting
REPORT_GAS=true npx hardhat test

# Coverage report
npx hardhat coverage
```

#### Local Development

```bash
# Start local Hardhat network
npx hardhat node

# In another terminal, deploy locally
npx hardhat run scripts/deploy.ts --network localhost
```

#### Deploy to Sepolia

```bash
# Make sure .env has:
# - SEPOLIA_RPC_URL
# - PRIVATE_KEY
# - ETHERSCAN_API_KEY

# Deploy
npx hardhat run scripts/deploy.ts --network sepolia

# Verify on Etherscan
npx hardhat run scripts/verify.ts --network sepolia

# Seed test data
npx hardhat run scripts/seed-data.ts --network sepolia
```

#### Useful Hardhat Commands

```bash
# Clean artifacts
npx hardhat clean

# Get accounts
npx hardhat accounts

# Check contract size
npx hardhat size-contracts

# Console (interact with contracts)
npx hardhat console --network sepolia
```

### Frontend Development

#### Start Dev Server

```bash
cd frontend

# Make sure .env.local exists
cp .env.local.example .env.local
# Edit with contract addresses

# Start development server
npm run dev

# Open http://localhost:3000
```

#### Build for Production

```bash
cd frontend

# Build
npm run build

# Test production build locally
npm run start

# Open http://localhost:3000
```

#### Linting & Formatting

```bash
cd frontend

# Lint
npm run lint

# Fix lint errors
npm run lint --fix
```

#### Deploy to Vercel

```bash
cd frontend

# Install Vercel CLI
npm i -g vercel

# Deploy to preview
vercel

# Deploy to production
vercel --prod
```

### Backend Development

#### Setup Database

```bash
cd backend

# Make sure DATABASE_URL is set in .env

# Create database
createdb luxewatch

# Run migrations
npx prisma migrate dev

# Generate Prisma client
npx prisma generate

# Seed database (optional)
npx prisma db seed
```

#### Start Backend Server

```bash
cd backend

# Development mode (auto-reload)
npm run dev

# Production mode
npm run build
npm start
```

#### Start Indexer

```bash
cd backend

# Make sure these are set in .env:
# - SEPOLIA_RPC_URL
# - SEPOLIA_WSS_URL
# - All contract addresses

# Start indexer
npm run indexer
```

#### Database Management

```bash
cd backend

# Open Prisma Studio (GUI)
npx prisma studio

# View database
psql luxewatch

# Reset database
npx prisma migrate reset

# Create new migration
npx prisma migrate dev --name add_new_field
```

---

## 🧪 Testing

### Smart Contract Tests

#### Run All Tests

```bash
npx hardhat test
```

#### Run Specific Test

```bash
npx hardhat test test/WatchToken.test.ts
```

#### Test with Coverage

```bash
npx hardhat coverage
```

#### Gas Usage Report

```bash
REPORT_GAS=true npx hardhat test
```

### Frontend Tests (if implemented)

```bash
cd frontend
npm run test
```

### Integration Tests

```bash
# Start local network
npx hardhat node

# Deploy contracts locally
npx hardhat run scripts/deploy.ts --network localhost

# Run integration tests
npx hardhat test test/integration.test.ts --network localhost
```

---

## 🐛 Debugging

### Smart Contract Debugging

#### Console Logging

```solidity
import "hardhat/console.sol";

contract MyContract {
    function myFunction() public {
        console.log("Debug value:", someVariable);
    }
}
```

#### Hardhat Console

```bash
npx hardhat console --network sepolia

> const Token = await ethers.getContractFactory("WatchToken")
> const token = await Token.attach("0x...")
> await token.balanceOf("0x...")
```

#### Transaction Tracing

```bash
# Get transaction receipt
npx hardhat run scripts/debug-tx.ts --network sepolia
```

### Frontend Debugging

#### Browser DevTools

- Open Chrome DevTools (F12)
- Check Console for errors
- Network tab for API calls
- MetaMask console for tx errors

#### React DevTools

```bash
# Install React DevTools extension
# Inspect component state and props
```

### Backend Debugging

#### Logs

```bash
# Backend logs
cd backend
npm run dev
# Check terminal output

# Indexer logs
npm run indexer
# Check for event processing
```

#### Database Inspection

```bash
cd backend
npx prisma studio
# Open http://localhost:5555
```

---

## 🔍 Common Issues & Solutions

### Issue: "Module not found"

```bash
# Solution: Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

### Issue: "Cannot connect to Sepolia"

```bash
# Check RPC URL
echo $SEPOLIA_RPC_URL

# Test connection
curl -X POST \
  -H "Content-Type: application/json" \
  --data '{"jsonrpc":"2.0","method":"eth_blockNumber","params":[],"id":1}' \
  $SEPOLIA_RPC_URL
```

### Issue: "Insufficient funds"

```bash
# Get Sepolia ETH from faucet
# https://sepoliafaucet.com/
# https://faucet.sepolia.dev/

# Check balance
npx hardhat run scripts/check-balance.ts --network sepolia
```

### Issue: "Transaction reverted: User not KYC verified"

```bash
# Whitelist your address
npx hardhat console --network sepolia

> const KYC = await ethers.getContractAt("KYCRegistry", "0x...")
> await KYC.whitelistUser(
    "0xYourAddress",
    "USER001",
    365 * 24 * 60 * 60,
    "GLOBAL"
  )
```

### Issue: "Indexer not syncing"

```bash
# Check WebSocket connection
cd backend
npm run indexer

# Look for connection errors
# Verify SEPOLIA_WSS_URL in .env
```

### Issue: "Frontend not connecting to MetaMask"

```bash
# Check:
1. MetaMask is installed
2. You're on Sepolia network
3. Site is connected to MetaMask
4. NEXT_PUBLIC_CHAIN_ID=11155111 in .env.local
```

### Issue: "Database connection error"

```bash
# Check PostgreSQL is running
pg_isready

# Test connection
psql -d luxewatch

# Reset if needed
cd backend
npx prisma migrate reset
```

---

## 📊 Monitoring

### Contract Events

```bash
# Watch for events in real-time
npx hardhat run scripts/watch-events.ts --network sepolia
```

### Gas Usage

```bash
# Check gas costs
REPORT_GAS=true npx hardhat test

# View gas report
cat gas-report.txt
```

### API Performance

```bash
# Test API endpoints
curl http://localhost:3001/api/stats
curl http://localhost:3001/api/nfts
curl http://localhost:3001/api/tokens
```

---

## 🚀 Deployment

### Deploy Everything

```bash
# 1. Deploy smart contracts
npx hardhat run scripts/deploy.ts --network sepolia

# 2. Update frontend .env.local with contract addresses

# 3. Update backend .env with contract addresses

# 4. Deploy frontend to Vercel
cd frontend
vercel --prod

# 5. Deploy backend to production server
cd backend
npm run build
# Upload dist/ folder to server
# Run: npm start

# 6. Start indexer on server
npm run indexer
```

### Update Contracts

```bash
# ⚠️ Contracts are immutable!
# To update:

# Option 1: Deploy new contract
npx hardhat run scripts/deploy.ts --network sepolia

# Option 2: Use upgradeable contracts (advanced)
# Requires OpenZeppelin upgradeable pattern

# Option 3: Migration script
# Deploy new contracts
# Migrate data from old to new
```

---

## 📚 Useful Scripts

### Create Helper Scripts

#### scripts/check-balance.ts

```typescript
import { ethers } from "hardhat";

async function main() {
  const [signer] = await ethers.getSigners();
  const balance = await ethers.provider.getBalance(signer.address);
  console.log("Balance:", ethers.formatEther(balance), "ETH");
}

main();
```

#### scripts/whitelist-user.ts

```typescript
import { ethers } from "hardhat";

async function main() {
  const kycAddress = "0x..."; // From deployments/sepolia.json
  const userAddress = process.argv[2];

  const KYC = await ethers.getContractAt("KYCRegistry", kycAddress);

  const tx = await KYC.whitelistUser(
    userAddress,
    `USER_${Date.now()}`,
    365 * 24 * 60 * 60,
    "GLOBAL",
  );

  await tx.wait();
  console.log("User whitelisted:", userAddress);
}

main();
```

#### scripts/mint-nft.ts

```typescript
import { ethers } from "hardhat";

async function main() {
  const nftAddress = "0x...";
  const to = process.argv[2];

  const NFT = await ethers.getContractAt("WatchNFT", nftAddress);

  const tx = await NFT.mintWatch(
    to,
    "Rolex",
    "Submariner 116610LN",
    `SN${Date.now()}`,
    ethers.parseEther("15000"),
    ethers.parseEther("15000"),
    2020,
    "Excellent",
    "",
    "ipfs://...",
  );

  await tx.wait();
  console.log("NFT minted!");
}

main();
```

---

## 🎯 Best Practices

### Smart Contracts

- ✅ Use OpenZeppelin libraries
- ✅ Write tests for every function
- ✅ Use `ReentrancyGuard` for ETH transfers
- ✅ Emit events for all state changes
- ✅ Use `require` with clear error messages
- ✅ Document with NatSpec comments

### Frontend

- ✅ Handle loading states
- ✅ Show transaction confirmations
- ✅ Validate user inputs
- ✅ Use environment variables
- ✅ Handle wallet connection errors
- ✅ Mobile responsive design

### Backend

- ✅ Validate API inputs
- ✅ Use environment variables
- ✅ Log important events
- ✅ Handle database errors
- ✅ Rate limiting on endpoints
- ✅ CORS configuration

---

## 📖 Resources

### Documentation

- [Hardhat Docs](https://hardhat.org/docs)
- [Ethers.js Docs](https://docs.ethers.org/)
- [OpenZeppelin Docs](https://docs.openzeppelin.com/)
- [Next.js Docs](https://nextjs.org/docs)
- [Wagmi Docs](https://wagmi.sh/)
- [Prisma Docs](https://www.prisma.io/docs)

### Tools

- [Sepolia Faucet](https://sepoliafaucet.com/)
- [Etherscan Sepolia](https://sepolia.etherscan.io/)
- [Remix IDE](https://remix.ethereum.org/)
- [Tenderly](https://tenderly.co/) (debugging)
- [Hardhat VSCode](https://hardhat.org/hardhat-vscode)

---

## 🆘 Getting Help

1. **Check documentation** in README.md
2. **Search issues** in GitHub repo
3. **Check logs** for error messages
4. **Google the error** message
5. **Ask team members**
6. **Stack Overflow** for general questions
7. **Hardhat Discord** for tooling issues

---

**Happy Coding! 🚀**
