// Adresses des contrats déployés sur Sepolia
// Ces adresses seront remplies après le déploiement

export const CONTRACTS = {
  // Mettre à jour après déploiement avec deployments/sepolia.json
  KYC_REGISTRY: process.env.NEXT_PUBLIC_KYC_REGISTRY || "",
  WATCH_TOKEN: process.env.NEXT_PUBLIC_WATCH_TOKEN || "",
  WATCH_NFT: process.env.NEXT_PUBLIC_WATCH_NFT || "",
  WATCH_ORACLE: process.env.NEXT_PUBLIC_WATCH_ORACLE || "",
  WATCH_MARKETPLACE: process.env.NEXT_PUBLIC_WATCH_MARKETPLACE || "",

  // Mock USDC pour démo (ou déployer votre propre ERC-20)
  USDC: process.env.NEXT_PUBLIC_USDC || "",

  // Uniswap V3 sur Sepolia (addresses officielles)
  UNISWAP_V3_ROUTER: "0xE592427A0AEce92De3Edee1F18E0157C05861564",
  UNISWAP_V3_FACTORY: "0x1F98431c8aD98523631AE4a59f267346ea31F984",
};

export const CHAIN_ID = Number(process.env.NEXT_PUBLIC_CHAIN_ID || 31337);
