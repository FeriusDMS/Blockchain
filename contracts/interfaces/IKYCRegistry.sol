// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title IKYCRegistry
 * @dev Interface for KYC Registry contract
 */
interface IKYCRegistry {
    /**
     * @notice Check if an address is whitelisted
     * @param user Address to check
     * @return bool True if whitelisted and KYC valid
     */
    function isWhitelisted(address user) external view returns (bool);
    
    /**
     * @notice Check if an address is blacklisted
     * @param user Address to check
     * @return bool True if blacklisted
     */
    function isBlacklisted(address user) external view returns (bool);
}
