import { expect } from "chai";
import { ethers } from "hardhat";
import { loadFixture } from "@nomicfoundation/hardhat-network-helpers";

describe("KYCRegistry", function () {
  async function deployKYCFixture() {
    const [owner, user1, user2] = await ethers.getSigners();

    const KYCRegistry = await ethers.getContractFactory("KYCRegistry");
    const kycRegistry = await KYCRegistry.deploy();

    return { kycRegistry, owner, user1, user2 };
  }

  describe("Deployment", function () {
    it("Should set the right owner", async function () {
      const { kycRegistry, owner } = await loadFixture(deployKYCFixture);
      expect(await kycRegistry.owner()).to.equal(owner.address);
    });
  });

  describe("Whitelisting", function () {
    it("Should whitelist a user", async function () {
      const { kycRegistry, owner, user1 } = await loadFixture(deployKYCFixture);

      await kycRegistry.whitelistUser(
        user1.address,
        "USER001",
        365 * 24 * 60 * 60, // 1 year
        "EU",
      );

      expect(await kycRegistry.isWhitelisted(user1.address)).to.be.true;
    });

    it("Should emit UserWhitelisted event", async function () {
      const { kycRegistry, user1 } = await loadFixture(deployKYCFixture);

      await expect(
        kycRegistry.whitelistUser(
          user1.address,
          "USER001",
          365 * 24 * 60 * 60,
          "EU",
        ),
      )
        .to.emit(kycRegistry, "UserWhitelisted")
        .withArgs(
          user1.address,
          "USER001",
          "EU",
          await ethers.provider
            .getBlock("latest")
            .then((b) => b!.timestamp + 365 * 24 * 60 * 60),
        );
    });

    it("Should fail if non-owner tries to whitelist", async function () {
      const { kycRegistry, user1, user2 } = await loadFixture(deployKYCFixture);

      await expect(
        kycRegistry
          .connect(user1)
          .whitelistUser(user2.address, "USER002", 365 * 24 * 60 * 60, "US"),
      ).to.be.revertedWithCustomError(
        kycRegistry,
        "OwnableUnauthorizedAccount",
      );
    });
  });

  describe("Blacklisting", function () {
    it("Should blacklist a user", async function () {
      const { kycRegistry, user1 } = await loadFixture(deployKYCFixture);

      // First whitelist
      await kycRegistry.whitelistUser(
        user1.address,
        "USER001",
        365 * 24 * 60 * 60,
        "EU",
      );
      expect(await kycRegistry.isWhitelisted(user1.address)).to.be.true;

      // Then blacklist
      await kycRegistry.blacklistUser(user1.address, "Fraudulent activity");
      expect(await kycRegistry.isWhitelisted(user1.address)).to.be.false;
      expect(await kycRegistry.isBlacklisted(user1.address)).to.be.true;
    });

    it("Should override whitelist status", async function () {
      const { kycRegistry, user1 } = await loadFixture(deployKYCFixture);

      await kycRegistry.whitelistUser(
        user1.address,
        "USER001",
        365 * 24 * 60 * 60,
        "EU",
      );
      await kycRegistry.blacklistUser(user1.address, "Test");

      expect(await kycRegistry.whitelisted(user1.address)).to.be.false;
      expect(await kycRegistry.blacklisted(user1.address)).to.be.true;
    });
  });

  describe("Batch Operations", function () {
    it("Should whitelist multiple users", async function () {
      const { kycRegistry, user1, user2 } = await loadFixture(deployKYCFixture);

      await kycRegistry.whitelistBatch(
        [user1.address, user2.address],
        ["USER001", "USER002"],
        365 * 24 * 60 * 60,
        ["EU", "US"],
      );

      expect(await kycRegistry.isWhitelisted(user1.address)).to.be.true;
      expect(await kycRegistry.isWhitelisted(user2.address)).to.be.true;
    });
  });
});
