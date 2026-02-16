import { ethers } from "hardhat";

/**
 * Script pour whitelist une adresse dans le KYCRegistry
 * Usage: npx hardhat run scripts/whitelist-user.ts --network localhost
 */

async function main() {
  console.log("\n🔐 Whitelisting User Script");
  console.log("================================\n");

  // Récupère le deployer (owner du contrat)
  const [deployer] = await ethers.getSigners();
  console.log(`Signer address: ${deployer.address}`);
  console.log(
    `Signer balance: ${ethers.formatEther(await ethers.provider.getBalance(deployer.address))} ETH\n`,
  );

  // Charge l'adresse du contrat depuis deployments
  const fs = require("fs");
  const deploymentPath = "./deployments/localhost.json";

  if (!fs.existsSync(deploymentPath)) {
    console.error("❌ ERROR: No deployment found at", deploymentPath);
    console.log(
      "Please deploy contracts first: npx hardhat run scripts/deploy.ts --network localhost\n",
    );
    process.exit(1);
  }

  const deployment = JSON.parse(fs.readFileSync(deploymentPath, "utf8"));
  const kycRegistryAddress = deployment.contracts.KYCRegistry;

  console.log(`KYC Registry: ${kycRegistryAddress}\n`);

  // Connecte au contrat KYCRegistry
  const KYCRegistry = await ethers.getContractAt(
    "KYCRegistry",
    kycRegistryAddress,
  );

  // Adresse à whitelist (remplace par ton adresse MetaMask)
  const userAddress = "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266"; // Change cette adresse !
  const userId = "USER_1901";
  const region = "France";

  console.log("📝 Whitelisting user:");
  console.log(`   Address: ${userAddress}`);
  console.log(`   User ID: ${userId}`);
  console.log(`   Region:  ${region}\n`);

  // Vérifie le statut actuel
  const isWhitelistedBefore = await KYCRegistry.isWhitelisted(userAddress);
  console.log(
    `Status before: ${isWhitelistedBefore ? "✅ Whitelisted" : "❌ Not whitelisted"}`,
  );

  if (isWhitelistedBefore) {
    console.log("\n⚠️  User is already whitelisted!");
    console.log(
      "💡 To test again, you can blacklist first or use a different address.\n",
    );
    process.exit(0);
  }

  // Whitelist l'utilisateur
  console.log("\n⏳ Sending transaction...");
  const tx = await KYCRegistry.whitelistUser(userAddress, userId, region);
  console.log(`Transaction hash: ${tx.hash}`);

  console.log("⏳ Waiting for confirmation...");
  const receipt = await tx.wait();
  console.log(`✅ Transaction confirmed in block ${receipt.blockNumber}`);

  // Vérifie le nouveau statut
  const isWhitelistedAfter = await KYCRegistry.isWhitelisted(userAddress);
  console.log(
    `\nStatus after: ${isWhitelistedAfter ? "✅ Whitelisted" : "❌ Not whitelisted"}`,
  );

  if (isWhitelistedAfter) {
    console.log("\n🎉 SUCCESS! User is now whitelisted!");
    console.log("You can now use the swap and marketplace features.\n");
  } else {
    console.log(
      "\n❌ ERROR: User was not whitelisted. Check contract permissions.\n",
    );
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
