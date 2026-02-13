// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "../interfaces/IKYCRegistry.sol";

/**
 * @title WatchToken
 * @dev ERC-20 token representing fractional ownership of luxury watch collections
 * @notice Transfers are restricted to KYC-verified addresses
 */
contract WatchToken is ERC20, Ownable {
    
    // KYC Registry reference
    IKYCRegistry public kycRegistry;
    
    // Token supply
    uint256 public constant INITIAL_SUPPLY = 1_000_000 * 10**18; // 1 million tokens
    
    // Compliance toggle (can be disabled in emergency)
    bool public complianceEnabled = true;
    
    // Events
    event KYCRegistryUpdated(address indexed oldRegistry, address indexed newRegistry);
    event ComplianceToggled(bool enabled);
    
    /**
     * @dev Constructor
     * @param _kycRegistry Address of KYC Registry contract
     */
    constructor(address _kycRegistry) ERC20("LuxeWatch Token", "WATCH") Ownable(msg.sender) {
        require(_kycRegistry != address(0), "Invalid KYC registry");
        kycRegistry = IKYCRegistry(_kycRegistry);
        
        // Mint initial supply to deployer
        _mint(msg.sender, INITIAL_SUPPLY);
    }
    
    /**
     * @notice Update KYC Registry address
     * @param _newRegistry New KYC Registry address
     */
    function setKYCRegistry(address _newRegistry) external onlyOwner {
        require(_newRegistry != address(0), "Invalid registry address");
        address oldRegistry = address(kycRegistry);
        kycRegistry = IKYCRegistry(_newRegistry);
        emit KYCRegistryUpdated(oldRegistry, _newRegistry);
    }
    
    /**
     * @notice Toggle compliance checks (emergency only)
     * @param _enabled True to enable, false to disable
     */
    function setComplianceEnabled(bool _enabled) external onlyOwner {
        complianceEnabled = _enabled;
        emit ComplianceToggled(_enabled);
    }
    
    /**
     * @dev Override _update to add KYC compliance checks
     * @param from Sender address
     * @param to Recipient address
     * @param amount Amount to transfer
     */
    function _update(address from, address to, uint256 amount) internal virtual override {
        // Skip checks for minting (from = 0) and burning (to = 0)
        if (from != address(0) && to != address(0) && complianceEnabled) {
            _checkCompliance(from, to);
        }
        
        super._update(from, to, amount);
    }
    
    /**
     * @dev Internal function to check KYC compliance
     * @param from Sender address
     * @param to Recipient address
     */
    function _checkCompliance(address from, address to) internal view {
        // Check sender is whitelisted
        require(
            kycRegistry.isWhitelisted(from),
            "Sender not KYC verified"
        );
        
        // Check sender is not blacklisted
        require(
            !kycRegistry.isBlacklisted(from),
            "Sender is blacklisted"
        );
        
        // Check recipient is whitelisted
        require(
            kycRegistry.isWhitelisted(to),
            "Recipient not KYC verified"
        );
        
        // Check recipient is not blacklisted
        require(
            !kycRegistry.isBlacklisted(to),
            "Recipient is blacklisted"
        );
    }
    
    /**
     * @notice Mint new tokens (owner only)
     * @param to Recipient address
     * @param amount Amount to mint
     */
    function mint(address to, uint256 amount) external onlyOwner {
        require(to != address(0), "Cannot mint to zero address");
        _mint(to, amount);
    }
    
    /**
     * @notice Burn tokens from own balance
     * @param amount Amount to burn
     */
    function burn(uint256 amount) external {
        _burn(msg.sender, amount);
    }
    
    /**
     * @notice Get token decimals
     * @return uint8 Number of decimals
     */
    function decimals() public pure override returns (uint8) {
        return 18;
    }
}
