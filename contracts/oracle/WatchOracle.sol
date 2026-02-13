// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title WatchOracle
 * @dev Provides on-chain price data for luxury watches
 * @notice Price data used for valuations, collateral, and portfolio tracking
 */
contract WatchOracle is Ownable {
    
    struct PriceData {
        uint256 price;          // Price in USD (18 decimals)
        uint256 timestamp;      // Last update timestamp
        string source;          // Data source (e.g., "Chrono24", "Expert Appraisal")
        uint256 confidence;     // Confidence score (0-100)
        bool exists;            // Flag to check if data exists
    }
    
    // brand => model => PriceData
    mapping(string => mapping(string => PriceData)) public prices;
    
    // Authorized price providers
    mapping(address => bool) public priceProviders;
    
    // Price staleness threshold (7 days)
    uint256 public constant STALENESS_THRESHOLD = 7 days;
    
    // Events
    event PriceUpdated(
        string indexed brand,
        string indexed model,
        uint256 price,
        uint256 timestamp,
        string source,
        uint256 confidence
    );
    event PriceProviderAdded(address indexed provider);
    event PriceProviderRemoved(address indexed provider);
    
    /**
     * @dev Constructor
     */
    constructor() Ownable(msg.sender) {
        // Add owner as default price provider
        priceProviders[msg.sender] = true;
        emit PriceProviderAdded(msg.sender);
    }
    
    /**
     * @notice Update price for a watch model
     * @param brand Watch brand (e.g., "Rolex")
     * @param model Watch model (e.g., "Submariner 116610LN")
     * @param price Price in USD (18 decimals)
     * @param source Data source identifier
     * @param confidence Confidence score (0-100)
     */
    function updatePrice(
        string memory brand,
        string memory model,
        uint256 price,
        string memory source,
        uint256 confidence
    ) external {
        require(priceProviders[msg.sender], "Not authorized price provider");
        require(bytes(brand).length > 0, "Brand required");
        require(bytes(model).length > 0, "Model required");
        require(price > 0, "Price must be positive");
        require(confidence <= 100, "Confidence must be 0-100");
        
        prices[brand][model] = PriceData({
            price: price,
            timestamp: block.timestamp,
            source: source,
            confidence: confidence,
            exists: true
        });
        
        emit PriceUpdated(brand, model, price, block.timestamp, source, confidence);
    }
    
    /**
     * @notice Batch update prices for multiple watches
     * @param brands Array of brands
     * @param models Array of models
     * @param pricesArray Array of prices
     * @param source Data source
     * @param confidence Confidence score
     */
    function batchUpdatePrices(
        string[] memory brands,
        string[] memory models,
        uint256[] memory pricesArray,
        string memory source,
        uint256 confidence
    ) external {
        require(priceProviders[msg.sender], "Not authorized");
        require(
            brands.length == models.length && models.length == pricesArray.length,
            "Array length mismatch"
        );
        
        for (uint256 i = 0; i < brands.length; i++) {
            if (bytes(brands[i]).length > 0 && bytes(models[i]).length > 0 && pricesArray[i] > 0) {
                prices[brands[i]][models[i]] = PriceData({
                    price: pricesArray[i],
                    timestamp: block.timestamp,
                    source: source,
                    confidence: confidence,
                    exists: true
                });
                
                emit PriceUpdated(
                    brands[i],
                    models[i],
                    pricesArray[i],
                    block.timestamp,
                    source,
                    confidence
                );
            }
        }
    }
    
    /**
     * @notice Get price for a watch model
     * @param brand Watch brand
     * @param model Watch model
     * @return PriceData struct
     */
    function getPrice(string memory brand, string memory model) 
        external 
        view 
        returns (PriceData memory) 
    {
        PriceData memory data = prices[brand][model];
        require(data.exists, "Price not available");
        require(
            block.timestamp - data.timestamp < STALENESS_THRESHOLD,
            "Price data stale"
        );
        return data;
    }
    
    /**
     * @notice Get latest price value only (reverts if stale)
     * @param brand Watch brand
     * @param model Watch model
     * @return uint256 Price in USD (18 decimals)
     */
    function getLatestPrice(string memory brand, string memory model) 
        external 
        view 
        returns (uint256) 
    {
        PriceData memory data = prices[brand][model];
        require(data.exists, "Price not available");
        require(
            block.timestamp - data.timestamp < STALENESS_THRESHOLD,
            "Price data stale"
        );
        return data.price;
    }
    
    /**
     * @notice Get price without staleness check (use carefully)
     * @param brand Watch brand
     * @param model Watch model
     * @return price Price value
     * @return timestamp Last update
     * @return isStale Whether data is stale
     */
    function getPriceUnchecked(string memory brand, string memory model)
        external
        view
        returns (uint256 price, uint256 timestamp, bool isStale)
    {
        PriceData memory data = prices[brand][model];
        require(data.exists, "Price not available");
        
        isStale = block.timestamp - data.timestamp >= STALENESS_THRESHOLD;
        return (data.price, data.timestamp, isStale);
    }
    
    /**
     * @notice Calculate total value of a watch collection
     * @param brands Array of watch brands
     * @param models Array of watch models
     * @return totalValue Sum of all watch values
     */
    function getCollectionValue(
        string[] memory brands,
        string[] memory models
    ) external view returns (uint256 totalValue) {
        require(brands.length == models.length, "Array length mismatch");
        
        for (uint256 i = 0; i < brands.length; i++) {
            PriceData memory data = prices[brands[i]][models[i]];
            if (data.exists && block.timestamp - data.timestamp < STALENESS_THRESHOLD) {
                totalValue += data.price;
            }
        }
        
        return totalValue;
    }
    
    /**
     * @notice Add authorized price provider
     * @param provider Address to authorize
     */
    function addPriceProvider(address provider) external onlyOwner {
        require(provider != address(0), "Invalid address");
        require(!priceProviders[provider], "Already authorized");
        
        priceProviders[provider] = true;
        emit PriceProviderAdded(provider);
    }
    
    /**
     * @notice Remove price provider
     * @param provider Address to remove
     */
    function removePriceProvider(address provider) external onlyOwner {
        require(priceProviders[provider], "Not a provider");
        
        priceProviders[provider] = false;
        emit PriceProviderRemoved(provider);
    }
    
    /**
     * @notice Check if address is authorized price provider
     * @param provider Address to check
     * @return bool True if authorized
     */
    function isPriceProvider(address provider) external view returns (bool) {
        return priceProviders[provider];
    }
    
    /**
     * @notice Check if price data is stale
     * @param brand Watch brand
     * @param model Watch model
     * @return bool True if stale or doesn't exist
     */
    function isPriceStale(string memory brand, string memory model) 
        external 
        view 
        returns (bool) 
    {
        PriceData memory data = prices[brand][model];
        if (!data.exists) return true;
        return block.timestamp - data.timestamp >= STALENESS_THRESHOLD;
    }
}
