// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/IERC721.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "../interfaces/IKYCRegistry.sol";

/**
 * @title WatchMarketplace
 * @dev Marketplace for trading Watch NFTs between whitelisted users
 * @notice Supports fixed-price listings and offers
 */
contract WatchMarketplace is ReentrancyGuard, Ownable {
    
    // KYC Registry
    IKYCRegistry public kycRegistry;
    
    // Watch NFT contract
    IERC721 public watchNFT;
    
    // Platform fee (in basis points, e.g., 250 = 2.5%)
    uint256 public platformFee = 250; // 2.5%
    uint256 public constant MAX_PLATFORM_FEE = 1000; // 10% max
    
    // Listing structure
    struct Listing {
        address seller;
        uint256 price;
        bool active;
        uint256 listedAt;
    }
    
    // Offer structure
    struct Offer {
        address buyer;
        uint256 amount;
        uint256 expiration;
        bool active;
    }
    
    // Token ID => Listing
    mapping(uint256 => Listing) public listings;
    
    // Token ID => Buyer => Offer
    mapping(uint256 => mapping(address => Offer)) public offers;
    
    // Accumulated fees
    uint256 public accumulatedFees;
    
    // Events
    event NFTListed(
        uint256 indexed tokenId,
        address indexed seller,
        uint256 price,
        uint256 timestamp
    );
    
    event NFTSold(
        uint256 indexed tokenId,
        address indexed seller,
        address indexed buyer,
        uint256 price,
        uint256 fee
    );
    
    event ListingCancelled(uint256 indexed tokenId, address indexed seller);
    
    event ListingPriceUpdated(
        uint256 indexed tokenId,
        uint256 oldPrice,
        uint256 newPrice
    );
    
    event OfferMade(
        uint256 indexed tokenId,
        address indexed buyer,
        uint256 amount,
        uint256 expiration
    );
    
    event OfferAccepted(
        uint256 indexed tokenId,
        address indexed seller,
        address indexed buyer,
        uint256 amount
    );
    
    event OfferCancelled(uint256 indexed tokenId, address indexed buyer);
    
    event PlatformFeeUpdated(uint256 oldFee, uint256 newFee);
    
    /**
     * @dev Constructor
     * @param _kycRegistry KYC Registry address
     * @param _watchNFT Watch NFT contract address
     */
    constructor(address _kycRegistry, address _watchNFT) Ownable(msg.sender) {
        require(_kycRegistry != address(0), "Invalid KYC registry");
        require(_watchNFT != address(0), "Invalid NFT contract");
        
        kycRegistry = IKYCRegistry(_kycRegistry);
        watchNFT = IERC721(_watchNFT);
    }
    
    /**
     * @notice List NFT for sale
     * @param tokenId Token ID to list
     * @param price Sale price in wei
     */
    function listNFT(uint256 tokenId, uint256 price) external nonReentrant {
        require(price > 0, "Price must be positive");
        require(watchNFT.ownerOf(tokenId) == msg.sender, "Not token owner");
        require(
            kycRegistry.isWhitelisted(msg.sender),
            "Seller not KYC verified"
        );
        require(
            !kycRegistry.isBlacklisted(msg.sender),
            "Seller is blacklisted"
        );
        
        // Check approval
        require(
            watchNFT.getApproved(tokenId) == address(this) ||
            watchNFT.isApprovedForAll(msg.sender, address(this)),
            "Marketplace not approved"
        );
        
        listings[tokenId] = Listing({
            seller: msg.sender,
            price: price,
            active: true,
            listedAt: block.timestamp
        });
        
        emit NFTListed(tokenId, msg.sender, price, block.timestamp);
    }
    
    /**
     * @notice Buy listed NFT
     * @param tokenId Token ID to purchase
     */
    function buyNFT(uint256 tokenId) external payable nonReentrant {
        Listing memory listing = listings[tokenId];
        
        require(listing.active, "NFT not listed");
        require(msg.value >= listing.price, "Insufficient payment");
        require(
            kycRegistry.isWhitelisted(msg.sender),
            "Buyer not KYC verified"
        );
        require(
            !kycRegistry.isBlacklisted(msg.sender),
            "Buyer is blacklisted"
        );
        
        // Calculate fee
        uint256 fee = (listing.price * platformFee) / 10000;
        uint256 sellerAmount = listing.price - fee;
        
        // Mark as sold
        listings[tokenId].active = false;
        
        // Transfer NFT
        watchNFT.safeTransferFrom(listing.seller, msg.sender, tokenId);
        
        // Transfer payment
        accumulatedFees += fee;
        (bool success, ) = payable(listing.seller).call{value: sellerAmount}("");
        require(success, "Payment transfer failed");
        
        // Refund excess
        if (msg.value > listing.price) {
            (bool refundSuccess, ) = payable(msg.sender).call{
                value: msg.value - listing.price
            }("");
            require(refundSuccess, "Refund failed");
        }
        
        emit NFTSold(tokenId, listing.seller, msg.sender, listing.price, fee);
    }
    
    /**
     * @notice Cancel listing
     * @param tokenId Token ID to delist
     */
    function cancelListing(uint256 tokenId) external {
        Listing memory listing = listings[tokenId];
        
        require(listing.active, "NFT not listed");
        require(listing.seller == msg.sender, "Not the seller");
        
        listings[tokenId].active = false;
        
        emit ListingCancelled(tokenId, msg.sender);
    }
    
    /**
     * @notice Update listing price
     * @param tokenId Token ID to update
     * @param newPrice New price
     */
    function updateListingPrice(uint256 tokenId, uint256 newPrice) external {
        Listing storage listing = listings[tokenId];
        
        require(listing.active, "NFT not listed");
        require(listing.seller == msg.sender, "Not the seller");
        require(newPrice > 0, "Price must be positive");
        
        uint256 oldPrice = listing.price;
        listing.price = newPrice;
        
        emit ListingPriceUpdated(tokenId, oldPrice, newPrice);
    }
    
    /**
     * @notice Make offer on NFT
     * @param tokenId Token ID to offer on
     * @param expiration Offer expiration timestamp
     */
    function makeOffer(uint256 tokenId, uint256 expiration) 
        external 
        payable 
        nonReentrant 
    {
        require(msg.value > 0, "Offer must be positive");
        require(expiration > block.timestamp, "Invalid expiration");
        require(
            kycRegistry.isWhitelisted(msg.sender),
            "Buyer not KYC verified"
        );
        
        // Refund previous offer if exists
        Offer memory existingOffer = offers[tokenId][msg.sender];
        if (existingOffer.active) {
            (bool refundSuccess, ) = payable(msg.sender).call{
                value: existingOffer.amount
            }("");
            require(refundSuccess, "Refund failed");
        }
        
        // Store new offer
        offers[tokenId][msg.sender] = Offer({
            buyer: msg.sender,
            amount: msg.value,
            expiration: expiration,
            active: true
        });
        
        emit OfferMade(tokenId, msg.sender, msg.value, expiration);
    }
    
    /**
     * @notice Accept offer on your NFT
     * @param tokenId Token ID
     * @param buyer Buyer who made the offer
     */
    function acceptOffer(uint256 tokenId, address buyer) external nonReentrant {
        require(watchNFT.ownerOf(tokenId) == msg.sender, "Not token owner");
        
        Offer memory offer = offers[tokenId][buyer];
        require(offer.active, "No active offer");
        require(offer.expiration > block.timestamp, "Offer expired");
        require(
            kycRegistry.isWhitelisted(msg.sender),
            "Seller not KYC verified"
        );
        
        // Calculate fee
        uint256 fee = (offer.amount * platformFee) / 10000;
        uint256 sellerAmount = offer.amount - fee;
        
        // Mark offer as inactive
        offers[tokenId][buyer].active = false;
        
        // Cancel listing if active
        if (listings[tokenId].active) {
            listings[tokenId].active = false;
        }
        
        // Transfer NFT
        watchNFT.safeTransferFrom(msg.sender, buyer, tokenId);
        
        // Transfer payment
        accumulatedFees += fee;
        (bool success, ) = payable(msg.sender).call{value: sellerAmount}("");
        require(success, "Payment failed");
        
        emit OfferAccepted(tokenId, msg.sender, buyer, offer.amount);
    }
    
    /**
     * @notice Cancel offer
     * @param tokenId Token ID
     */
    function cancelOffer(uint256 tokenId) external nonReentrant {
        Offer memory offer = offers[tokenId][msg.sender];
        
        require(offer.active, "No active offer");
        
        offers[tokenId][msg.sender].active = false;
        
        // Refund
        (bool success, ) = payable(msg.sender).call{value: offer.amount}("");
        require(success, "Refund failed");
        
        emit OfferCancelled(tokenId, msg.sender);
    }
    
    /**
     * @notice Update platform fee
     * @param newFee New fee in basis points
     */
    function setPlatformFee(uint256 newFee) external onlyOwner {
        require(newFee <= MAX_PLATFORM_FEE, "Fee too high");
        
        uint256 oldFee = platformFee;
        platformFee = newFee;
        
        emit PlatformFeeUpdated(oldFee, newFee);
    }
    
    /**
     * @notice Withdraw accumulated fees
     */
    function withdrawFees() external onlyOwner nonReentrant {
        uint256 amount = accumulatedFees;
        require(amount > 0, "No fees to withdraw");
        
        accumulatedFees = 0;
        
        (bool success, ) = payable(owner()).call{value: amount}("");
        require(success, "Withdrawal failed");
    }
    
    /**
     * @notice Get listing details
     * @param tokenId Token ID
     * @return Listing struct
     */
    function getListing(uint256 tokenId) external view returns (Listing memory) {
        return listings[tokenId];
    }
    
    /**
     * @notice Get offer details
     * @param tokenId Token ID
     * @param buyer Buyer address
     * @return Offer struct
     */
    function getOffer(uint256 tokenId, address buyer) 
        external 
        view 
        returns (Offer memory) 
    {
        return offers[tokenId][buyer];
    }
}
