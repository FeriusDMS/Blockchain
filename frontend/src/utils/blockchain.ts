/**
 * Blockchain utility functions
 * Handles URLs and network-specific configurations
 */

const CHAIN_ID = Number(process.env.NEXT_PUBLIC_CHAIN_ID || 11155111);

/**
 * Get the block explorer URL for the current network
 */
export function getBlockExplorerUrl(): string {
  const explorers: Record<number, string> = {
    1: "https://etherscan.io",
    31337: "http://localhost:8545", // Hardhat localhost
    11155111: "https://sepolia.etherscan.io",
    5: "https://goerli.etherscan.io",
    137: "https://polygonscan.com",
    80001: "https://mumbai.polygonscan.com",
  };

  return explorers[CHAIN_ID] || "https://sepolia.etherscan.io";
}

/**
 * Get the transaction URL on block explorer
 */
export function getTxUrl(txHash: string): string {
  return `${getBlockExplorerUrl()}/tx/${txHash}`;
}

/**
 * Get the address URL on block explorer
 */
export function getAddressUrl(address: string): string {
  return `${getBlockExplorerUrl()}/address/${address}`;
}

/**
 * Get the token URL on block explorer
 */
export function getTokenUrl(tokenAddress: string): string {
  return `${getBlockExplorerUrl()}/token/${tokenAddress}`;
}

/**
 * Get the API URL (handles localhost vs production)
 */
export function getApiUrl(): string {
  return process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
}

/**
 * Format Ethereum address for display (0x1234...5678)
 */
export function formatAddress(address: string): string {
  if (!address) return "";
  return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
}
