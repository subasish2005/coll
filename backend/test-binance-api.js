const binanceService = require("./src/models/binanceService");

async function testPrices() {
    console.log("🚀 Testing Binance API Integration...\n");
    
    try {
        console.log("⏳ Fetching prices (this may take a moment)...\n");
        const prices = await binanceService.getPrices();
        
        console.log("\n✅ SUCCESS! Got prices from Binance API\n");
        console.log(`📊 Total prices fetched: ${prices.length}\n`);
        
        console.log("Sample prices:");
        prices.slice(0, 3).forEach((price) => {
            console.log(
                `  ${price.name.padEnd(15)} (${price.symbol}): $${price.price} (${price.change_percent > 0 ? "+" : ""}${price.change_percent.toFixed(2)}%)`
            );
        });
        
        console.log("\n📈 All fetched symbols:");
        prices.forEach((price) => {
            console.log(`  ✓ ${price.symbol}`);
        });
        
        console.log("\n✅ API integration is working correctly!");
        process.exit(0);
    } catch (err) {
        console.error("\n❌ ERROR: Failed to fetch prices");
        console.error(`Error: ${err.message}`);
        process.exit(1);
    }
}

testPrices();
