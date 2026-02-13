import { ethers } from "hardhat";

async function main() {
  const [signer] = await ethers.getSigners();
  const address = await signer.getAddress();
  const balance = await ethers.provider.getBalance(address);

  console.log("====================================");
  console.log("📍 Votre adresse de déploiement:");
  console.log("   ", address);
  console.log("====================================");
  console.log("💰 Balance:", ethers.formatEther(balance), "ETH");
  console.log("====================================");
  console.log("\n🔗 Voir sur Etherscan:");
  console.log("   https://sepolia.etherscan.io/address/" + address);
  console.log("====================================");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
