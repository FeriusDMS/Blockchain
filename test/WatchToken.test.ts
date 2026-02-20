import { expect } from "chai";
import { ethers } from "hardhat";
import { loadFixture } from "@nomicfoundation/hardhat-network-helpers";

describe("WatchToken", function () {
  async function deployFixture() {
    const [owner, user1, user2] = await ethers.getSigners();

    // Deploy KYC Registry
    const KYCRegistry = await ethers.getContractFactory("KYCRegistry");
    const kycRegistry = await KYCRegistry.deploy();

    // Deploy Watch Token
    const WatchToken = await ethers.getContractFactory("WatchToken");
    const watchToken = await WatchToken.deploy(await kycRegistry.getAddress());

    return { watchToken, kycRegistry, owner, user1, user2 };
  }

  describe("Deployment", function () {
    it("Should set the correct name and symbol", async function () {
      const { watchToken } = await loadFixture(deployFixture);

      expect(await watchToken.name()).to.equal("LuxeWatch Token");
      expect(await watchToken.symbol()).to.equal("WATCH");
    });

    it("Should mint initial supply to owner", async function () {
      const { watchToken, owner } = await loadFixture(deployFixture);

      const balance = await watchToken.balanceOf(owner.address);
      expect(balance).to.equal(ethers.parseEther("1000000"));
    });
  });

  describe("Compliance", function () {
    it("Should block transfer to non-whitelisted user", async function () {
      const { watchToken, kycRegistry, owner, user1 } = await loadFixture(
        deployFixture,
      );

      // Whitelist owner
      await kycRegistry.whitelistUser(
        owner.address,
        "OWNER",
        365 * 24 * 60 * 60,
        "GLOBAL",
      );

      // Try to transfer to non-whitelisted user
      await expect(
        watchToken.transfer(user1.address, ethers.parseEther("100")),
      ).to.be.revertedWith("Recipient not KYC verified");
    });

    it("Should allow transfer between whitelisted users", async function () {
      const { watchToken, kycRegistry, owner, user1 } = await loadFixture(
        deployFixture,
      );

      // Whitelist both users
      await kycRegistry.whitelistUser(
        owner.address,
        "OWNER",
        365 * 24 * 60 * 60,
        "GLOBAL",
      );
      await kycRegistry.whitelistUser(
        user1.address,
        "USER1",
        365 * 24 * 60 * 60,
        "EU",
      );

      // Transfer should succeed
      await expect(
        watchToken.transfer(user1.address, ethers.parseEther("100")),
      ).to.changeTokenBalances(
        watchToken,
        [owner, user1],
        [ethers.parseEther("-100"), ethers.parseEther("100")],
      );
    });

    it("Should block transfer from blacklisted user", async function () {
      const { watchToken, kycRegistry, owner, user1 } = await loadFixture(
        deployFixture,
      );

      // Whitelist both
      await kycRegistry.whitelistUser(
        owner.address,
        "OWNER",
        365 * 24 * 60 * 60,
        "GLOBAL",
      );
      await kycRegistry.whitelistUser(
        user1.address,
        "USER1",
        365 * 24 * 60 * 60,
        "EU",
      );

      // Transfer some tokens
      await watchToken.transfer(user1.address, ethers.parseEther("100"));

      // Blacklist user1
      await kycRegistry.blacklistUser(user1.address, "Fraud");

      // Try to transfer from blacklisted user
      // Note: blacklistUser sets whitelisted=false AND isActive=false,
      // so isWhitelisted() returns false before isBlacklisted() is checked
      await expect(
        watchToken
          .connect(user1)
          .transfer(owner.address, ethers.parseEther("50")),
      ).to.be.revertedWith("Sender not KYC verified");
    });
  });

  describe("Admin Functions", function () {
    it("Should allow owner to mint new tokens", async function () {
      const { watchToken, kycRegistry, owner, user1 } = await loadFixture(
        deployFixture,
      );

      await kycRegistry.whitelistUser(
        user1.address,
        "USER1",
        365 * 24 * 60 * 60,
        "EU",
      );

      await watchToken.mint(user1.address, ethers.parseEther("1000"));
      expect(await watchToken.balanceOf(user1.address)).to.equal(
        ethers.parseEther("1000"),
      );
    });

    it("Should allow users to burn their tokens", async function () {
      const { watchToken, kycRegistry, owner } = await loadFixture(
        deployFixture,
      );

      await kycRegistry.whitelistUser(
        owner.address,
        "OWNER",
        365 * 24 * 60 * 60,
        "GLOBAL",
      );

      const initialBalance = await watchToken.balanceOf(owner.address);
      await watchToken.burn(ethers.parseEther("1000"));
      const finalBalance = await watchToken.balanceOf(owner.address);

      expect(finalBalance).to.equal(initialBalance - ethers.parseEther("1000"));
    });
  });
});
