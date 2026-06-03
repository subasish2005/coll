const binanceService = require("../models/binanceService");

const getPrices = async (req, res) => {
    try {
        const prices = await binanceService.getPrices();
        res.json(prices);
    } catch (err) {
        console.error("Get prices error:", err);
        res.status(500).json({ message: err.message });
    }
};

const getOrderBook = async (req, res) => {
    try {
        const { symbol } = req.params;
        const { limit } = req.query;

        if (!symbol) {
            return res.status(400).json({ message: "Symbol is required" });
        }

        const orderBook = await binanceService.getOrderBook(symbol, parseInt(limit) || 20);
        res.json(orderBook);
    } catch (err) {
        console.error("Get order book error:", err);
        res.status(500).json({ message: err.message });
    }
};

const getKlines = async (req, res) => {
    try {
        const { symbol, interval, limit } = req.query;

        if (!symbol) {
            return res.status(400).json({ message: "Symbol is required" });
        }

        const klines = await binanceService.getKlines(
            symbol,
            interval || "1h",
            parseInt(limit) || 100
        );
        res.json(klines);
    } catch (err) {
        console.error("Get klines error:", err);
        res.status(500).json({ message: err.message });
    }
};

const getMarketStats = async (req, res) => {
    try {
        const stats = await binanceService.getMarketStats();
        res.json(stats);
    } catch (err) {
        console.error("Get market stats error:", err);
        res.status(500).json({ message: err.message });
    }
};

const getCryptoSymbols = (req, res) => {
    try {
        const symbols = binanceService.getCryptoSymbols();
        res.json(symbols);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

module.exports = {
    getPrices,
    getOrderBook,
    getKlines,
    getMarketStats,
    getCryptoSymbols
};
