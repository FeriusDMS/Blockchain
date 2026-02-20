// ============================================================
// ABIs alignées sur les vrais smart contracts Solidity
// ============================================================

// ---- WatchToken (ERC-20) ---- contracts/token/WatchToken.sol
export const WATCH_TOKEN_ABI = [
  // ERC-20 standard reads
  { type: "function", name: "name", inputs: [], outputs: [{ type: "string" }], stateMutability: "view" },
  { type: "function", name: "symbol", inputs: [], outputs: [{ type: "string" }], stateMutability: "view" },
  { type: "function", name: "decimals", inputs: [], outputs: [{ type: "uint8" }], stateMutability: "pure" },
  { type: "function", name: "totalSupply", inputs: [], outputs: [{ type: "uint256" }], stateMutability: "view" },
  { type: "function", name: "balanceOf", inputs: [{ name: "account", type: "address" }], outputs: [{ type: "uint256" }], stateMutability: "view" },
  { type: "function", name: "allowance", inputs: [{ name: "owner", type: "address" }, { name: "spender", type: "address" }], outputs: [{ type: "uint256" }], stateMutability: "view" },

  // ERC-20 standard writes
  { type: "function", name: "approve", inputs: [{ name: "spender", type: "address" }, { name: "amount", type: "uint256" }], outputs: [{ type: "bool" }], stateMutability: "nonpayable" },
  { type: "function", name: "transfer", inputs: [{ name: "to", type: "address" }, { name: "amount", type: "uint256" }], outputs: [{ type: "bool" }], stateMutability: "nonpayable" },
  { type: "function", name: "transferFrom", inputs: [{ name: "from", type: "address" }, { name: "to", type: "address" }, { name: "amount", type: "uint256" }], outputs: [{ type: "bool" }], stateMutability: "nonpayable" },

  // Custom reads
  { type: "function", name: "kycRegistry", inputs: [], outputs: [{ type: "address" }], stateMutability: "view" },
  { type: "function", name: "complianceEnabled", inputs: [], outputs: [{ type: "bool" }], stateMutability: "view" },
  { type: "function", name: "INITIAL_SUPPLY", inputs: [], outputs: [{ type: "uint256" }], stateMutability: "view" },
  { type: "function", name: "owner", inputs: [], outputs: [{ type: "address" }], stateMutability: "view" },

  // Custom writes (owner only)
  { type: "function", name: "mint", inputs: [{ name: "to", type: "address" }, { name: "amount", type: "uint256" }], outputs: [], stateMutability: "nonpayable" },
  { type: "function", name: "burn", inputs: [{ name: "amount", type: "uint256" }], outputs: [], stateMutability: "nonpayable" },
  { type: "function", name: "setKYCRegistry", inputs: [{ name: "_newRegistry", type: "address" }], outputs: [], stateMutability: "nonpayable" },
  { type: "function", name: "setComplianceEnabled", inputs: [{ name: "_enabled", type: "bool" }], outputs: [], stateMutability: "nonpayable" },

  // Events
  { type: "event", name: "Transfer", inputs: [{ name: "from", type: "address", indexed: true }, { name: "to", type: "address", indexed: true }, { name: "value", type: "uint256", indexed: false }] },
  { type: "event", name: "Approval", inputs: [{ name: "owner", type: "address", indexed: true }, { name: "spender", type: "address", indexed: true }, { name: "value", type: "uint256", indexed: false }] },
  { type: "event", name: "KYCRegistryUpdated", inputs: [{ name: "oldRegistry", type: "address", indexed: true }, { name: "newRegistry", type: "address", indexed: true }] },
  { type: "event", name: "ComplianceToggled", inputs: [{ name: "enabled", type: "bool", indexed: false }] },
] as const;

// ---- KYCRegistry ---- contracts/compliance/KYCRegistry.sol
export const KYC_REGISTRY_ABI = [
  // Read functions
  { type: "function", name: "isWhitelisted", inputs: [{ name: "user", type: "address" }], outputs: [{ type: "bool" }], stateMutability: "view" },
  { type: "function", name: "isBlacklisted", inputs: [{ name: "user", type: "address" }], outputs: [{ type: "bool" }], stateMutability: "view" },
  { type: "function", name: "whitelisted", inputs: [{ name: "", type: "address" }], outputs: [{ type: "bool" }], stateMutability: "view" },
  { type: "function", name: "blacklisted", inputs: [{ name: "", type: "address" }], outputs: [{ type: "bool" }], stateMutability: "view" },
  { type: "function", name: "isKYCExpired", inputs: [{ name: "user", type: "address" }], outputs: [{ type: "bool" }], stateMutability: "view" },
  { type: "function", name: "owner", inputs: [], outputs: [{ type: "address" }], stateMutability: "view" },
  {
    type: "function", name: "getKYCData", inputs: [{ name: "user", type: "address" }],
    outputs: [{
      type: "tuple", components: [
        { name: "userId", type: "string" },
        { name: "verifiedAt", type: "uint256" },
        { name: "expiresAt", type: "uint256" },
        { name: "region", type: "string" },
        { name: "isActive", type: "bool" },
      ],
    }],
    stateMutability: "view",
  },

  // Write functions (owner only) — REAL signatures matching Solidity
  {
    type: "function", name: "whitelistUser",
    inputs: [
      { name: "user", type: "address" },
      { name: "userId", type: "string" },
      { name: "validityPeriod", type: "uint256" },
      { name: "region", type: "string" },
    ],
    outputs: [], stateMutability: "nonpayable",
  },
  {
    type: "function", name: "whitelistBatch",
    inputs: [
      { name: "users", type: "address[]" },
      { name: "userIds", type: "string[]" },
      { name: "validityPeriod", type: "uint256" },
      { name: "regions", type: "string[]" },
    ],
    outputs: [], stateMutability: "nonpayable",
  },
  {
    type: "function", name: "blacklistUser",
    inputs: [{ name: "user", type: "address" }, { name: "reason", type: "string" }],
    outputs: [], stateMutability: "nonpayable",
  },
  {
    type: "function", name: "removeUser",
    inputs: [{ name: "user", type: "address" }],
    outputs: [], stateMutability: "nonpayable",
  },
  {
    type: "function", name: "extendKYC",
    inputs: [{ name: "user", type: "address" }, { name: "additionalTime", type: "uint256" }],
    outputs: [], stateMutability: "nonpayable",
  },

  // Events
  { type: "event", name: "UserWhitelisted", inputs: [{ name: "user", type: "address", indexed: true }, { name: "userId", type: "string", indexed: false }, { name: "region", type: "string", indexed: false }, { name: "expiresAt", type: "uint256", indexed: false }] },
  { type: "event", name: "UserBlacklisted", inputs: [{ name: "user", type: "address", indexed: true }, { name: "reason", type: "string", indexed: false }] },
  { type: "event", name: "UserRemoved", inputs: [{ name: "user", type: "address", indexed: true }] },
  { type: "event", name: "KYCUpdated", inputs: [{ name: "user", type: "address", indexed: true }, { name: "newExpiration", type: "uint256", indexed: false }] },
] as const;

// ---- WatchNFT (ERC-721) ---- contracts/token/WatchNFT.sol
export const WATCH_NFT_ABI = [
  // ERC-721 standard reads
  { type: "function", name: "name", inputs: [], outputs: [{ type: "string" }], stateMutability: "view" },
  { type: "function", name: "symbol", inputs: [], outputs: [{ type: "string" }], stateMutability: "view" },
  { type: "function", name: "tokenURI", inputs: [{ name: "tokenId", type: "uint256" }], outputs: [{ type: "string" }], stateMutability: "view" },
  { type: "function", name: "balanceOf", inputs: [{ name: "owner", type: "address" }], outputs: [{ type: "uint256" }], stateMutability: "view" },
  { type: "function", name: "ownerOf", inputs: [{ name: "tokenId", type: "uint256" }], outputs: [{ type: "address" }], stateMutability: "view" },
  { type: "function", name: "getApproved", inputs: [{ name: "tokenId", type: "uint256" }], outputs: [{ type: "address" }], stateMutability: "view" },
  { type: "function", name: "isApprovedForAll", inputs: [{ name: "owner", type: "address" }, { name: "operator", type: "address" }], outputs: [{ type: "bool" }], stateMutability: "view" },
  { type: "function", name: "totalSupply", inputs: [], outputs: [{ type: "uint256" }], stateMutability: "view" },
  { type: "function", name: "owner", inputs: [], outputs: [{ type: "address" }], stateMutability: "view" },
  { type: "function", name: "complianceEnabled", inputs: [], outputs: [{ type: "bool" }], stateMutability: "view" },
  { type: "function", name: "kycRegistry", inputs: [], outputs: [{ type: "address" }], stateMutability: "view" },

  // Watch metadata read
  {
    type: "function", name: "getWatchMetadata", inputs: [{ name: "tokenId", type: "uint256" }],
    outputs: [{
      type: "tuple", components: [
        { name: "brand", type: "string" },
        { name: "model", type: "string" },
        { name: "serialNumber", type: "string" },
        { name: "purchasePrice", type: "uint256" },
        { name: "appraisalValue", type: "uint256" },
        { name: "manufactureYear", type: "uint256" },
        { name: "condition", type: "string" },
        { name: "certificatesURI", type: "string" },
        { name: "mintedAt", type: "uint256" },
      ],
    }],
    stateMutability: "view",
  },

  // ERC-721 writes
  { type: "function", name: "approve", inputs: [{ name: "to", type: "address" }, { name: "tokenId", type: "uint256" }], outputs: [], stateMutability: "nonpayable" },
  { type: "function", name: "setApprovalForAll", inputs: [{ name: "operator", type: "address" }, { name: "approved", type: "bool" }], outputs: [], stateMutability: "nonpayable" },
  { type: "function", name: "transferFrom", inputs: [{ name: "from", type: "address" }, { name: "to", type: "address" }, { name: "tokenId", type: "uint256" }], outputs: [], stateMutability: "nonpayable" },
  {
    type: "function", name: "safeTransferFrom",
    inputs: [{ name: "from", type: "address" }, { name: "to", type: "address" }, { name: "tokenId", type: "uint256" }],
    outputs: [], stateMutability: "nonpayable",
  },

  // Custom writes (owner only)
  {
    type: "function", name: "mintWatch",
    inputs: [
      { name: "to", type: "address" },
      { name: "brand", type: "string" },
      { name: "model", type: "string" },
      { name: "serialNumber", type: "string" },
      { name: "purchasePrice", type: "uint256" },
      { name: "appraisalValue", type: "uint256" },
      { name: "manufactureYear", type: "uint256" },
      { name: "condition", type: "string" },
      { name: "certificatesURI", type: "string" },
      { name: "tokenURI", type: "string" },
    ],
    outputs: [{ type: "uint256" }], stateMutability: "nonpayable",
  },
  {
    type: "function", name: "updateWatchMetadata",
    inputs: [
      { name: "tokenId", type: "uint256" },
      { name: "appraisalValue", type: "uint256" },
      { name: "condition", type: "string" },
      { name: "certificatesURI", type: "string" },
    ],
    outputs: [], stateMutability: "nonpayable",
  },

  // Events
  { type: "event", name: "Transfer", inputs: [{ name: "from", type: "address", indexed: true }, { name: "to", type: "address", indexed: true }, { name: "tokenId", type: "uint256", indexed: true }] },
  { type: "event", name: "Approval", inputs: [{ name: "owner", type: "address", indexed: true }, { name: "approved", type: "address", indexed: true }, { name: "tokenId", type: "uint256", indexed: true }] },
  { type: "event", name: "WatchNFTMinted", inputs: [{ name: "tokenId", type: "uint256", indexed: true }, { name: "brand", type: "string", indexed: false }, { name: "model", type: "string", indexed: false }, { name: "serialNumber", type: "string", indexed: false }, { name: "appraisalValue", type: "uint256", indexed: false }] },
  { type: "event", name: "WatchMetadataUpdated", inputs: [{ name: "tokenId", type: "uint256", indexed: true }] },
] as const;

// ---- WatchOracle ---- contracts/oracle/WatchOracle.sol
export const WATCH_ORACLE_ABI = [
  // Read functions
  {
    type: "function", name: "getPrice",
    inputs: [{ name: "brand", type: "string" }, { name: "model", type: "string" }],
    outputs: [{
      type: "tuple", components: [
        { name: "price", type: "uint256" },
        { name: "timestamp", type: "uint256" },
        { name: "source", type: "string" },
        { name: "confidence", type: "uint256" },
        { name: "exists", type: "bool" },
      ],
    }],
    stateMutability: "view",
  },
  {
    type: "function", name: "getLatestPrice",
    inputs: [{ name: "brand", type: "string" }, { name: "model", type: "string" }],
    outputs: [{ type: "uint256" }], stateMutability: "view",
  },
  {
    type: "function", name: "getPriceUnchecked",
    inputs: [{ name: "brand", type: "string" }, { name: "model", type: "string" }],
    outputs: [{ name: "price", type: "uint256" }, { name: "timestamp", type: "uint256" }, { name: "isStale", type: "bool" }],
    stateMutability: "view",
  },
  {
    type: "function", name: "isPriceStale",
    inputs: [{ name: "brand", type: "string" }, { name: "model", type: "string" }],
    outputs: [{ type: "bool" }], stateMutability: "view",
  },
  { type: "function", name: "isPriceProvider", inputs: [{ name: "provider", type: "address" }], outputs: [{ type: "bool" }], stateMutability: "view" },
  { type: "function", name: "owner", inputs: [], outputs: [{ type: "address" }], stateMutability: "view" },
  { type: "function", name: "STALENESS_THRESHOLD", inputs: [], outputs: [{ type: "uint256" }], stateMutability: "view" },

  // Write functions
  {
    type: "function", name: "updatePrice",
    inputs: [
      { name: "brand", type: "string" },
      { name: "model", type: "string" },
      { name: "price", type: "uint256" },
      { name: "source", type: "string" },
      { name: "confidence", type: "uint256" },
    ],
    outputs: [], stateMutability: "nonpayable",
  },
  {
    type: "function", name: "batchUpdatePrices",
    inputs: [
      { name: "brands", type: "string[]" },
      { name: "models", type: "string[]" },
      { name: "pricesArray", type: "uint256[]" },
      { name: "source", type: "string" },
      { name: "confidence", type: "uint256" },
    ],
    outputs: [], stateMutability: "nonpayable",
  },
  { type: "function", name: "addPriceProvider", inputs: [{ name: "provider", type: "address" }], outputs: [], stateMutability: "nonpayable" },
  { type: "function", name: "removePriceProvider", inputs: [{ name: "provider", type: "address" }], outputs: [], stateMutability: "nonpayable" },

  // Events
  { type: "event", name: "PriceUpdated", inputs: [{ name: "brand", type: "string", indexed: true }, { name: "model", type: "string", indexed: true }, { name: "price", type: "uint256", indexed: false }, { name: "timestamp", type: "uint256", indexed: false }, { name: "source", type: "string", indexed: false }, { name: "confidence", type: "uint256", indexed: false }] },
  { type: "event", name: "PriceProviderAdded", inputs: [{ name: "provider", type: "address", indexed: true }] },
  { type: "event", name: "PriceProviderRemoved", inputs: [{ name: "provider", type: "address", indexed: true }] },
] as const;

// ---- WatchMarketplace ---- contracts/marketplace/WatchMarketplace.sol
export const WATCH_MARKETPLACE_ABI = [
  // Read functions
  {
    type: "function", name: "getListing", inputs: [{ name: "tokenId", type: "uint256" }],
    outputs: [{
      type: "tuple", components: [
        { name: "seller", type: "address" },
        { name: "price", type: "uint256" },
        { name: "active", type: "bool" },
        { name: "listedAt", type: "uint256" },
      ],
    }],
    stateMutability: "view",
  },
  {
    type: "function", name: "getOffer", inputs: [{ name: "tokenId", type: "uint256" }, { name: "buyer", type: "address" }],
    outputs: [{
      type: "tuple", components: [
        { name: "buyer", type: "address" },
        { name: "amount", type: "uint256" },
        { name: "expiration", type: "uint256" },
        { name: "active", type: "bool" },
      ],
    }],
    stateMutability: "view",
  },
  { type: "function", name: "platformFee", inputs: [], outputs: [{ type: "uint256" }], stateMutability: "view" },
  { type: "function", name: "accumulatedFees", inputs: [], outputs: [{ type: "uint256" }], stateMutability: "view" },
  { type: "function", name: "owner", inputs: [], outputs: [{ type: "address" }], stateMutability: "view" },
  { type: "function", name: "kycRegistry", inputs: [], outputs: [{ type: "address" }], stateMutability: "view" },
  { type: "function", name: "watchNFT", inputs: [], outputs: [{ type: "address" }], stateMutability: "view" },

  // Write functions
  { type: "function", name: "listNFT", inputs: [{ name: "tokenId", type: "uint256" }, { name: "price", type: "uint256" }], outputs: [], stateMutability: "nonpayable" },
  { type: "function", name: "buyNFT", inputs: [{ name: "tokenId", type: "uint256" }], outputs: [], stateMutability: "payable" },
  { type: "function", name: "cancelListing", inputs: [{ name: "tokenId", type: "uint256" }], outputs: [], stateMutability: "nonpayable" },
  { type: "function", name: "updateListingPrice", inputs: [{ name: "tokenId", type: "uint256" }, { name: "newPrice", type: "uint256" }], outputs: [], stateMutability: "nonpayable" },
  { type: "function", name: "makeOffer", inputs: [{ name: "tokenId", type: "uint256" }, { name: "expiration", type: "uint256" }], outputs: [], stateMutability: "payable" },
  { type: "function", name: "acceptOffer", inputs: [{ name: "tokenId", type: "uint256" }, { name: "buyer", type: "address" }], outputs: [], stateMutability: "nonpayable" },
  { type: "function", name: "cancelOffer", inputs: [{ name: "tokenId", type: "uint256" }], outputs: [], stateMutability: "nonpayable" },
  { type: "function", name: "setPlatformFee", inputs: [{ name: "newFee", type: "uint256" }], outputs: [], stateMutability: "nonpayable" },
  { type: "function", name: "withdrawFees", inputs: [], outputs: [], stateMutability: "nonpayable" },

  // Events
  { type: "event", name: "NFTListed", inputs: [{ name: "tokenId", type: "uint256", indexed: true }, { name: "seller", type: "address", indexed: true }, { name: "price", type: "uint256", indexed: false }, { name: "timestamp", type: "uint256", indexed: false }] },
  { type: "event", name: "NFTSold", inputs: [{ name: "tokenId", type: "uint256", indexed: true }, { name: "seller", type: "address", indexed: true }, { name: "buyer", type: "address", indexed: true }, { name: "price", type: "uint256", indexed: false }, { name: "fee", type: "uint256", indexed: false }] },
  { type: "event", name: "ListingCancelled", inputs: [{ name: "tokenId", type: "uint256", indexed: true }, { name: "seller", type: "address", indexed: true }] },
  { type: "event", name: "ListingPriceUpdated", inputs: [{ name: "tokenId", type: "uint256", indexed: true }, { name: "oldPrice", type: "uint256", indexed: false }, { name: "newPrice", type: "uint256", indexed: false }] },
  { type: "event", name: "OfferMade", inputs: [{ name: "tokenId", type: "uint256", indexed: true }, { name: "buyer", type: "address", indexed: true }, { name: "amount", type: "uint256", indexed: false }, { name: "expiration", type: "uint256", indexed: false }] },
  { type: "event", name: "OfferAccepted", inputs: [{ name: "tokenId", type: "uint256", indexed: true }, { name: "seller", type: "address", indexed: true }, { name: "buyer", type: "address", indexed: true }, { name: "amount", type: "uint256", indexed: false }] },
  { type: "event", name: "OfferCancelled", inputs: [{ name: "tokenId", type: "uint256", indexed: true }, { name: "buyer", type: "address", indexed: true }] },
  { type: "event", name: "PlatformFeeUpdated", inputs: [{ name: "oldFee", type: "uint256", indexed: false }, { name: "newFee", type: "uint256", indexed: false }] },
] as const;
