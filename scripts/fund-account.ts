import { ethers } from "hardhat";

/**
 * Script pour transférer de l'ETH depuis un compte Hardhat vers une adresse externe
 * Usage: npx hardhat run scripts/fund-account.ts --network localhost
 */

async function main() {
  // Récupère le premier compte Hardhat (qui a 10000 ETH)
  const [funder] = await ethers.getSigners();

  console.log("\n💰 Funding Account Script");
  console.log("================================");
  console.log(`Funder address: ${funder.address}`);
  console.log(
    `Funder balance: ${ethers.formatEther(await ethers.provider.getBalance(funder.address))} ETH\n`,
  );

  // REMPLACE CETTE ADRESSE PAR TON ADRESSE METAMASK (Account 1)
  const recipientAddress = "YOUR_METAMASK_ADDRESS_HERE";

  // Vérifie que l'adresse a été changée
  if (recipientAddress === "YOUR_METAMASK_ADDRESS_HERE") {
    console.error(
      "❌ ERROR: Please replace YOUR_METAMASK_ADDRESS_HERE with your actual MetaMask address!",
    );
    console.log(
      "\nOpen scripts/fund-account.ts and replace the recipientAddress value.\n",
    );
    process.exit(1);
  }

  // Montant à transférer (100 ETH)
  const amountInEth = "100";
  const amount = ethers.parseEther(amountInEth);

  console.log(`📤 Transferring ${amountInEth} ETH...`);
  console.log(`   From: ${funder.address}`);
  console.log(`   To:   ${recipientAddress}\n`);

  // Balance avant le transfert
  const balanceBefore = await ethers.provider.getBalance(recipientAddress);
  console.log(
    `Recipient balance before: ${ethers.formatEther(balanceBefore)} ETH`,
  );

  // Effectue le transfert
  const tx = await funder.sendTransaction({
    to: recipientAddress,
    value: amount,
  });

  console.log(`\n⏳ Transaction submitted: ${tx.hash}`);
  console.log("Waiting for confirmation...");

  await tx.wait();

  // Balance après le transfert
  const balanceAfter = await ethers.provider.getBalance(recipientAddress);
  console.log(`\n✅ Transfer successful!`);
  console.log(
    `Recipient balance after: ${ethers.formatEther(balanceAfter)} ETH`,
  );
  console.log(
    `Increase: +${ethers.formatEther(balanceAfter - balanceBefore)} ETH`,
  );
  console.log("\n🎉 Your MetaMask account is now funded!\n");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
