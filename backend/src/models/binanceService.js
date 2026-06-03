const axios = require("axios");

const BINANCE_API = "https://api.binance.com/api/v3";

const cache = {
    prices: null,
    orderbooks: {},
    klines: {},
    lastUpdate: 0,
    cacheTTL: 5 * 60 * 1000 // 5 minutes
};

const isExpired = () => Date.now() - cache.lastUpdate > cache.cacheTTL;

const cryptoSymbols = [
    "BTCUSDT",
    "ETHUSDT",
    "BNBUSDT",
    "ADAUSDT",
    "SOLUSDT",
    "XRPUSDT",
    "DOGEUSDT",
    "POLKAUSDT",
    "MATICUSDT",
    "LITUSDT",
    "LINKUSDT",
    "UNIUSDT",
    "SUSHIUSDT",
    "AVAXUSDT",
    "FTMUSDT"
];

const symbolNameMap = {
    "BTCUSDT": "Bitcoin",
    "ETHUSDT": "Ethereum",
    "BNBUSDT": "Binance Coin",
    "ADAUSDT": "Cardano",
    "SOLUSDT": "Solana",
    "XRPUSDT": "XRP",
    "DOGEUSDT": "Dogecoin",
    "POLKAUSDT": "Polkadot",
    "MATICUSDT": "Polygon",
    "LITUSDT": "Litecoin",
    "LINKUSDT": "Chainlink",
    "UNIUSDT": "Uniswap",
    "SUSHIUSDT": "SushiSwap",
    "AVAXUSDT": "Avalanche",
    "FTMUSDT": "Fantom"
};

exports.getPrices = async () => {
    try {
        // Return cached if not expired
        if (cache.prices && !isExpired()) {
            console.log("📊 Using cached prices");
            return cache.prices;
        }

        console.log("🔄 Fetching fresh prices from Binance API...");
        const prices = [];
        const errors = [];

        // Fetch prices for each symbol individually
        for (const symbol of cryptoSymbols) {
            try {
                console.log(`📈 Fetching ${symbol}...`);
                const response = await axios.get(`${BINANCE_API}/ticker/24hr`, {
                    params: {
                        symbol: symbol
                    },
                    timeout: 10000
                });

                const ticker = response.data;
                prices.push({
                    symbol: ticker.symbol,
                    name: symbolNameMap[ticker.symbol] || ticker.symbol.replace("USDT", ""),
                    price: parseFloat(ticker.lastPrice),
                    change_percent: parseFloat(ticker.priceChangePercent),
                    change_24h: parseFloat(ticker.priceChange),
                    high_24h: parseFloat(ticker.highPrice),
                    low_24h: parseFloat(ticker.lowPrice),
                    volume_24h: parseFloat(ticker.volume),
                    quoteVolume: parseFloat(ticker.quoteAssetVolume),
                    bid: parseFloat(ticker.bidPrice),
                    ask: parseFloat(ticker.askPrice),
                    bidQty: parseFloat(ticker.bidQty),
                    askQty: parseFloat(ticker.askQty)
                });
            } catch (err) {
                errors.push(`${symbol}: ${err.message}`);
                console.warn(`⚠️  Failed to fetch ${symbol}: ${err.message}`);
            }
        }

        if (prices.length === 0) {
            console.error("❌ Failed to fetch any prices from Binance API");
            // Return cached data even if expired
            if (cache.prices) {
                console.log("🔄 Falling back to stale cache");
                return cache.prices;
            }
            throw new Error("Failed to fetch market prices and no cache available");
        }

        console.log(`✅ Successfully fetched ${prices.length}/${cryptoSymbols.length} prices`);
        if (errors.length > 0) {
            console.log(`⚠️  Failed symbols: ${errors.join(", ")}`);
        }

        cache.prices = prices;
        cache.lastUpdate = Date.now();
        return prices;
    } catch (err) {
        console.error("❌ Error fetching Binance prices:", err.message);
        // Return cached data even if expired
        if (cache.prices) {
            console.log("🔄 Falling back to stale cache");
            return cache.prices;
        }
        throw new Error("Failed to fetch market prices");
    }
};

exports.getOrderBook = async (symbol, limit = 20) => {
    try {
        // Use cache if available and not too old (30 seconds)
        if (cache.orderbooks[symbol] && Date.now() - cache.orderbooks[symbol].time < 30000) {
            return cache.orderbooks[symbol].data;
        }

        const response = await axios.get(`${BINANCE_API}/depth`, {
            params: {
                symbol: symbol,
                limit: limit
            },
            timeout: 10000
        });

        const orderBook = {
            bids: response.data.bids.map(([price, qty]) => ({
                price: parseFloat(price),
                quantity: parseFloat(qty)
            })),
            asks: response.data.asks.map(([price, qty]) => ({
                price: parseFloat(price),
                quantity: parseFloat(qty)
            }))
        };

        cache.orderbooks[symbol] = {
            data: orderBook,
            time: Date.now()
        };

        return orderBook;
    } catch (err) {
        console.error(`Error fetching order book for ${symbol}:`, err.message);
        throw new Error(`Failed to fetch order book for ${symbol}`);
    }
};

exports.getKlines = async (symbol, interval = "1h", limit = 100) => {
    try {
        const cacheKey = `${symbol}_${interval}`;
        
        // Use cache if available and not too old (1 minute)
        if (cache.klines[cacheKey] && Date.now() - cache.klines[cacheKey].time < 60000) {
            return cache.klines[cacheKey].data;
        }

        const response = await axios.get(`${BINANCE_API}/klines`, {
            params: {
                symbol: symbol,
                interval: interval,
                limit: limit
            },
            timeout: 10000
        });

        const klines = response.data.map(candle => ({
            time: candle[0],
            open: parseFloat(candle[1]),
            high: parseFloat(candle[2]),
            low: parseFloat(candle[3]),
            close: parseFloat(candle[4]),
            volume: parseFloat(candle[7])
        }));

        cache.klines[cacheKey] = {
            data: klines,
            time: Date.now()
        };

        return klines;
    } catch (err) {
        console.error(`Error fetching klines for ${symbol}:`, err.message);
        throw new Error(`Failed to fetch charts for ${symbol}`);
    }
};

exports.getMarketStats = async () => {
    try {
        const prices = await exports.getPrices();
        
        const topGainers = [...prices]
            .sort((a, b) => b.change_percent - a.change_percent)
            .slice(0, 5);
        
        const topLosers = [...prices]
            .sort((a, b) => a.change_percent - b.change_percent)
            .slice(0, 5);

        const totalVolume = prices.reduce((sum, p) => sum + p.quoteVolume, 0);
        const avgChange = prices.reduce((sum, p) => sum + p.change_percent, 0) / prices.length;

        return {
            topGainers,
            topLosers,
            totalVolume,
            avgChange,
            timestamp: new Date().toISOString()
        };
    } catch (err) {
        console.error("Error calculating market stats:", err.message);
        throw err;
    }
};

exports.getCryptoSymbols = () => cryptoSymbols;
