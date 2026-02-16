// ABI minimal pour WatchToken (ERC-20)
export const WATCH_TOKEN_ABI = [
  // Read functions
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function decimals() view returns (uint8)",
  "function totalSupply() view returns (uint256)",
  "function balanceOf(address) view returns (uint256)",
  "function allowance(address owner, address spender) view returns (uint256)",

  // Write functions
  "function approve(address spender, uint256 amount) returns (bool)",
  "function transfer(address to, uint256 amount) returns (bool)",
  "function transferFrom(address from, address to, uint256 amount) returns (bool)",

  // Events
  "event Transfer(address indexed from, address indexed to, uint256 value)",
  "event Approval(address indexed owner, address indexed spender, uint256 value)",
];

// ABI pour KYCRegistry
export const KYC_REGISTRY_ABI = [
  // Read functions
  "function isWhitelisted(address user) view returns (bool)",
  "function isBlacklisted(address user) view returns (bool)",

  // Write functions (Admin only)
  "function whitelistUser(address user, string userId, string region) returns (bool)",
  "function blacklistUser(address user) returns (bool)",
  "function removeFromWhitelist(address user) returns (bool)",

  // Events
  "event UserWhitelisted(address indexed user, string userId, string region)",
  "event UserBlacklisted(address indexed user)",
];
