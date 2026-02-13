// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";
import "../interfaces/IKYCRegistry.sol";

/**
 * @title WatchNFT
 * @dev ERC-721 NFT representing individual luxury watches
 * @notice Each NFT represents a unique watch with metadata
 */
contract WatchNFT is ERC721URIStorage, Ownable {
    using Counters for Counters.Counter;
    
    Counters.Counter private _tokenIds;
    
    // KYC Registry reference
    IKYCRegistry public kycRegistry;
    
    // Watch metadata structure
    struct WatchMetadata {
        string brand;           // e.g., "Rolex"
        string model;           // e.g., "Submariner 116610LN"
        string serialNumber;    // Unique watch serial
        uint256 purchasePrice;  // Original purchase price (USD, 18 decimals)
        uint256 appraisalValue; // Current appraised value (USD, 18 decimals)
        uint256 manufactureYear; // Year of manufacture
        string condition;       // "Mint", "Excellent", "Good", "Fair"
        string certificatesURI; // IPFS hash of certificates/documents
        uint256 mintedAt;       // Timestamp of NFT creation
    }
    
    // Token ID => Watch metadata
    mapping(uint256 => WatchMetadata) public watchData;
    
    // Compliance toggle
    bool public complianceEnabled = true;
    
    // Events
    event WatchNFTMinted(
        uint256 indexed tokenId,
        string brand,
        string model,
        string serialNumber,
        uint256 appraisalValue
    );
    event WatchMetadataUpdated(uint256 indexed tokenId);
    event KYCRegistryUpdated(address indexed oldRegistry, address indexed newRegistry);
    event ComplianceToggled(bool enabled);
    
    /**
     * @dev Constructor
     * @param _kycRegistry Address of KYC Registry contract
     */
    constructor(address _kycRegistry) 
        ERC721("LuxeWatch NFT", "LWATCHNFT") 
        Ownable(msg.sender) 
    {
        require(_kycRegistry != address(0), "Invalid KYC registry");
        kycRegistry = IKYCRegistry(_kycRegistry);
    }
    
    /**
     * @notice Mint a new watch NFT
     * @param to Recipient address (must be whitelisted)
     * @param brand Watch brand
     * @param model Watch model
     * @param serialNumber Unique serial number
     * @param purchasePrice Original purchase price
     * @param appraisalValue Current appraisal value
     * @param manufactureYear Year manufactured
     * @param condition Watch condition
     * @param certificatesURI IPFS hash for documents
     * @param tokenURI IPFS hash for NFT metadata
     * @return uint256 Token ID of minted NFT
     */
    function mintWatch(
        address to,
        string memory brand,
        string memory model,
        string memory serialNumber,
        uint256 purchasePrice,
        uint256 appraisalValue,
        uint256 manufactureYear,
        string memory condition,
        string memory certificatesURI,
        string memory tokenURI
    ) external onlyOwner returns (uint256) {
        require(to != address(0), "Invalid recipient");
        require(bytes(brand).length > 0, "Brand required");
        require(bytes(model).length > 0, "Model required");
        require(bytes(serialNumber).length > 0, "Serial number required");
        
        // Increment token ID
        _tokenIds.increment();
        uint256 newTokenId = _tokenIds.current();
        
        // Mint NFT
        _safeMint(to, newTokenId);
        _setTokenURI(newTokenId, tokenURI);
        
        // Store metadata
        watchData[newTokenId] = WatchMetadata({
            brand: brand,
            model: model,
            serialNumber: serialNumber,
            purchasePrice: purchasePrice,
            appraisalValue: appraisalValue,
            manufactureYear: manufactureYear,
            condition: condition,
            certificatesURI: certificatesURI,
            mintedAt: block.timestamp
        });
        
        emit WatchNFTMinted(newTokenId, brand, model, serialNumber, appraisalValue);
        
        return newTokenId;
    }
    
    /**
     * @notice Update watch metadata (e.g., new appraisal)
     * @param tokenId Token ID to update
     * @param appraisalValue New appraisal value
     * @param condition New condition
     * @param certificatesURI Updated certificates URI
     */
    function updateWatchMetadata(
        uint256 tokenId,
        uint256 appraisalValue,
        string memory condition,
        string memory certificatesURI
    ) external onlyOwner {
        require(_ownerOf(tokenId) != address(0), "Token does not exist");
        
        WatchMetadata storage watch = watchData[tokenId];
        watch.appraisalValue = appraisalValue;
        watch.condition = condition;
        watch.certificatesURI = certificatesURI;
        
        emit WatchMetadataUpdated(tokenId);
    }
    
    /**
     * @notice Get watch metadata
     * @param tokenId Token ID to query
     * @return WatchMetadata struct
     */
    function getWatchMetadata(uint256 tokenId) external view returns (WatchMetadata memory) {
        require(_ownerOf(tokenId) != address(0), "Token does not exist");
        return watchData[tokenId];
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
     * @notice Toggle compliance checks
     * @param _enabled True to enable, false to disable
     */
    function setComplianceEnabled(bool _enabled) external onlyOwner {
        complianceEnabled = _enabled;
        emit ComplianceToggled(_enabled);
    }
    
    /**
     * @dev Override _update to add KYC compliance checks
     */
    function _update(address to, uint256 tokenId, address auth) 
        internal 
        virtual 
        override 
        returns (address) 
    {
        address from = _ownerOf(tokenId);
        
        // Check compliance for transfers (not minting/burning)
        if (from != address(0) && to != address(0) && complianceEnabled) {
            _checkCompliance(from, to);
        }
        
        return super._update(to, tokenId, auth);
    }
    
    /**
     * @dev Internal function to check KYC compliance
     */
    function _checkCompliance(address from, address to) internal view {
        require(
            kycRegistry.isWhitelisted(from),
            "Sender not KYC verified"
        );
        
        require(
            !kycRegistry.isBlacklisted(from),
            "Sender is blacklisted"
        );
        
        require(
            kycRegistry.isWhitelisted(to),
            "Recipient not KYC verified"
        );
        
        require(
            !kycRegistry.isBlacklisted(to),
            "Recipient is blacklisted"
        );
    }
    
    /**
     * @notice Get total number of minted tokens
     * @return uint256 Total supply
     */
    function totalSupply() external view returns (uint256) {
        return _tokenIds.current();
    }
    
    /**
     * @notice Batch mint multiple watches
     * @param recipients Array of recipient addresses
     * @param brands Array of brands
     * @param models Array of models
     * @param serialNumbers Array of serial numbers
     * @param appraisalValues Array of appraisal values
     * @param tokenURIs Array of token URIs
     */
    function batchMintWatches(
        address[] memory recipients,
        string[] memory brands,
        string[] memory models,
        string[] memory serialNumbers,
        uint256[] memory appraisalValues,
        string[] memory tokenURIs
    ) external onlyOwner {
        require(
            recipients.length == brands.length &&
            brands.length == models.length &&
            models.length == serialNumbers.length &&
            serialNumbers.length == appraisalValues.length &&
            appraisalValues.length == tokenURIs.length,
            "Array length mismatch"
        );
        
        for (uint256 i = 0; i < recipients.length; i++) {
            _tokenIds.increment();
            uint256 newTokenId = _tokenIds.current();
            
            _safeMint(recipients[i], newTokenId);
            _setTokenURI(newTokenId, tokenURIs[i]);
            
            watchData[newTokenId] = WatchMetadata({
                brand: brands[i],
                model: models[i],
                serialNumber: serialNumbers[i],
                purchasePrice: appraisalValues[i],
                appraisalValue: appraisalValues[i],
                manufactureYear: 2023,
                condition: "Excellent",
                certificatesURI: "",
                mintedAt: block.timestamp
            });
            
            emit WatchNFTMinted(
                newTokenId,
                brands[i],
                models[i],
                serialNumbers[i],
                appraisalValues[i]
            );
        }
    }
}
