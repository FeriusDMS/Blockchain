// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title KYCRegistry
 * @dev Manages KYC verification, whitelisting, and blacklisting of addresses
 * @notice This contract enforces compliance for token transfers
 */
contract KYCRegistry is Ownable {
    
    struct KYCData {
        string userId;          // Off-chain KYC provider identifier
        uint256 verifiedAt;     // Timestamp of KYC verification
        uint256 expiresAt;      // Expiration timestamp of KYC
        string region;          // Regulatory region (e.g., "EU", "US", "ASIA")
        bool isActive;          // Active status
    }
    
    // State variables
    mapping(address => bool) public whitelisted;
    mapping(address => bool) public blacklisted;
    mapping(address => KYCData) public kycData;
    
    // Events
    event UserWhitelisted(
        address indexed user, 
        string userId, 
        string region,
        uint256 expiresAt
    );
    event UserBlacklisted(address indexed user, string reason);
    event UserRemoved(address indexed user);
    event KYCUpdated(address indexed user, uint256 newExpiration);
    
    /**
     * @dev Constructor - sets the deployer as owner
     */
    constructor() Ownable(msg.sender) {}
    
    /**
     * @notice Whitelist a user after KYC verification
     * @param user Address to whitelist
     * @param userId Off-chain KYC identifier
     * @param validityPeriod Duration of KYC validity in seconds
     * @param region Regulatory region
     */
    function whitelistUser(
        address user,
        string memory userId,
        uint256 validityPeriod,
        string memory region
    ) external onlyOwner {
        require(user != address(0), "Invalid address");
        require(!blacklisted[user], "User is blacklisted");
        require(validityPeriod > 0, "Invalid validity period");
        
        whitelisted[user] = true;
        kycData[user] = KYCData({
            userId: userId,
            verifiedAt: block.timestamp,
            expiresAt: block.timestamp + validityPeriod,
            region: region,
            isActive: true
        });
        
        emit UserWhitelisted(user, userId, region, block.timestamp + validityPeriod);
    }
    
    /**
     * @notice Whitelist multiple users in batch
     * @param users Array of addresses to whitelist
     * @param userIds Array of KYC identifiers
     * @param validityPeriod Duration of KYC validity
     * @param regions Array of regions
     */
    function whitelistBatch(
        address[] memory users,
        string[] memory userIds,
        uint256 validityPeriod,
        string[] memory regions
    ) external onlyOwner {
        require(
            users.length == userIds.length && users.length == regions.length,
            "Array length mismatch"
        );
        
        for (uint256 i = 0; i < users.length; i++) {
            if (!blacklisted[users[i]] && users[i] != address(0)) {
                whitelisted[users[i]] = true;
                kycData[users[i]] = KYCData({
                    userId: userIds[i],
                    verifiedAt: block.timestamp,
                    expiresAt: block.timestamp + validityPeriod,
                    region: regions[i],
                    isActive: true
                });
                
                emit UserWhitelisted(
                    users[i], 
                    userIds[i], 
                    regions[i], 
                    block.timestamp + validityPeriod
                );
            }
        }
    }
    
    /**
     * @notice Blacklist a user (overrides whitelist)
     * @param user Address to blacklist
     * @param reason Reason for blacklisting
     */
    function blacklistUser(address user, string memory reason) external onlyOwner {
        require(user != address(0), "Invalid address");
        
        blacklisted[user] = true;
        whitelisted[user] = false;
        
        if (kycData[user].isActive) {
            kycData[user].isActive = false;
        }
        
        emit UserBlacklisted(user, reason);
    }
    
    /**
     * @notice Remove user from system (whitelist + KYC data)
     * @param user Address to remove
     */
    function removeUser(address user) external onlyOwner {
        require(user != address(0), "Invalid address");
        
        whitelisted[user] = false;
        blacklisted[user] = false;
        
        if (kycData[user].isActive) {
            kycData[user].isActive = false;
        }
        
        emit UserRemoved(user);
    }
    
    /**
     * @notice Extend KYC expiration for a user
     * @param user Address to update
     * @param additionalTime Additional seconds to add
     */
    function extendKYC(address user, uint256 additionalTime) external onlyOwner {
        require(whitelisted[user], "User not whitelisted");
        require(kycData[user].isActive, "KYC not active");
        
        kycData[user].expiresAt += additionalTime;
        
        emit KYCUpdated(user, kycData[user].expiresAt);
    }
    
    /**
     * @notice Check if address is whitelisted and KYC valid
     * @param user Address to check
     * @return bool True if whitelisted, not blacklisted, and KYC valid
     */
    function isWhitelisted(address user) external view returns (bool) {
        if (blacklisted[user]) {
            return false;
        }
        
        if (!whitelisted[user]) {
            return false;
        }
        
        KYCData memory data = kycData[user];
        
        // Check if KYC is active and not expired
        return data.isActive && data.expiresAt > block.timestamp;
    }
    
    /**
     * @notice Check if address is blacklisted
     * @param user Address to check
     * @return bool True if blacklisted
     */
    function isBlacklisted(address user) external view returns (bool) {
        return blacklisted[user];
    }
    
    /**
     * @notice Get KYC data for an address
     * @param user Address to query
     * @return KYCData struct
     */
    function getKYCData(address user) external view returns (KYCData memory) {
        return kycData[user];
    }
    
    /**
     * @notice Check if KYC is expired
     * @param user Address to check
     * @return bool True if expired
     */
    function isKYCExpired(address user) external view returns (bool) {
        return kycData[user].expiresAt <= block.timestamp;
    }
}
