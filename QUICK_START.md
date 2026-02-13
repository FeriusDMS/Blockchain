# 🚀 Quick Start Guide

This guide will help you set up and run the LuxeWatch Token platform.

## Prerequisites

- Node.js v18+
- npm or yarn
- PostgreSQL database
- MetaMask wallet
- Sepolia testnet ETH

## Step 1: Clone and Install

```bash
# Clone repository
git clone <your-repo-url>
cd Blockchain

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

## Step 2: Environment Setup

### Root `.env`

```bash
cp .env.example .env
# Edit .env and add:
# - SEPOLIA_RPC_URL (from Infura/Alchemy)
# - PRIVATE_KEY (deployer wallet)
# - ETHERSCAN_API_KEY
```

### Frontend `.env.local`

```bash
cd frontend
cp .env.local.example .env.local
# Edit and add RPC URL and API URL
```

### Backend `.env`

```bash
cd backend
cp .env.example .env
# Edit and add:
# - DATABASE_URL (PostgreSQL connection)
# - SEPOLIA_RPC_URL and WSS_URL
```

## Step 3: Database Setup

```bash
cd backend
npx prisma migrate dev
npx prisma generate
```

## Step 4: Deploy Smart Contracts

```bash
# Compile contracts
npx hardhat compile

# Run tests
npx hardhat test

# Deploy to Sepolia
npx hardhat run scripts/deploy.ts --network sepolia

# Seed test data
npx hardhat run scripts/seed-data.ts --network sepolia

# Verify on Etherscan
npx hardhat run scripts/verify.ts --network sepolia
```

**Important:** Note the deployed contract addresses from `deployments/sepolia.json`

## Step 5: Update Contract Addresses

Update the following files with deployed addresses:

- `frontend/.env.local`
- `backend/.env`

## Step 6: Start Backend

```bash
cd backend

# Start API server
npm run dev

# In another terminal, start indexer
npm run indexer
```

## Step 7: Start Frontend

```bash
cd frontend
npm run dev
```

Access at: `http://localhost:3000`

## Step 8: Setup Liquidity (Optional)

```bash
npx hardhat run scripts/setup-liquidity.ts --network sepolia
```

Then manually create Uniswap V3 pool via interface.

## Testing the Platform

1. **Connect Wallet**: Use MetaMask with Sepolia network
2. **Get Whitelisted**: Use admin panel to whitelist your address
3. **Get WATCH Tokens**: Request from deployer or swap on Uniswap
4. **Browse NFTs**: Check marketplace for available watches
5. **Trade**: Buy/sell NFTs or swap tokens

## Troubleshooting

### "User not KYC verified"

- Ensure your address is whitelisted via admin panel
- Check KYC status in your profile

### "Insufficient funds"

- Get Sepolia ETH from faucet: https://sepoliafaucet.com/
- Request WATCH tokens from deployer

### Indexer not syncing

- Check WebSocket connection in backend logs
- Verify contract addresses in backend `.env`
- Restart indexer service

### Frontend not connecting

- Ensure MetaMask is on Sepolia network
- Check RPC URL in `.env.local`
- Verify backend API is running

## Useful Commands

```bash
# Hardhat
npx hardhat compile
npx hardhat test
npx hardhat coverage
npx hardhat node  # Local network

# Frontend
npm run dev       # Development
npm run build     # Production build
npm run start     # Production server

# Backend
npm run dev       # Development
npm run indexer   # Start indexer
npm run db:migrate # Run migrations

# Vercel Deployment (Frontend)
vercel --prod
```

## Production Deployment

### Frontend (Vercel)

```bash
cd frontend
vercel --prod
```

### Backend (any Node.js host)

```bash
cd backend
npm run build
npm start
```

### PostgreSQL

Use managed database: Heroku Postgres, Supabase, or Railway

## Support

For issues, check:

- GitHub Issues
- README.md for detailed documentation
- Smart contract comments

---

**Happy Building! 🚀**
