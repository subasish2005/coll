const orderModel = require("../models/orderModel");
const portfolioModel = require("../models/portfolioModel");
const transactionModel = require("../models/transactionModel");
const stockModel = require("../models/stockModel");
const { get, run } = require("../db");

const placeOrder = async (req, res) => {
    try {
        const userId = req.user.id;
        const { stockId, type, price, quantity } = req.body;

        if (!stockId || !type || !price || !quantity) {
            return res.status(400).json({ message: "Missing required fields" });
        }

        if (!["BUY", "SELL"].includes(type)) {
            return res.status(400).json({ message: "Type must be BUY or SELL" });
        }

        if (price <= 0 || quantity <= 0) {
            return res.status(400).json({ message: "Price and quantity must be positive" });
        }

        const orderId = await orderModel.placeOrder(userId, stockId, type, price, quantity);
        
        await matchOrders(stockId);

        const order = await orderModel.getOrderById(orderId);
        res.status(201).json(order);
    } catch (err) {
        console.error("Place order error:", err);
        res.status(500).json({ message: err.message });
    }
};

const getUserOrders = async (req, res) => {
    try {
        const userId = req.user.id;
        const orders = await orderModel.getUserOrders(userId);
        res.json(orders);
    } catch (err) {
        console.error("Get user orders error:", err);
        res.status(500).json({ message: err.message });
    }
};

const getOrderBook = async (req, res) => {
    try {
        const { stockId } = req.params;
        const orders = await orderModel.getOpenOrders(stockId);
        
        const buyOrders = orders
            .filter(o => o.type === "BUY")
            .reduce((acc, order) => {
                const existing = acc.find(o => o.price === order.price);
                if (existing) {
                    existing.quantity += order.quantity - order.filled_quantity;
                } else {
                    acc.push({ price: order.price, quantity: order.quantity - order.filled_quantity });
                }
                return acc;
            }, [])
            .sort((a, b) => b.price - a.price);

        const sellOrders = orders
            .filter(o => o.type === "SELL")
            .reduce((acc, order) => {
                const existing = acc.find(o => o.price === order.price);
                if (existing) {
                    existing.quantity += order.quantity - order.filled_quantity;
                } else {
                    acc.push({ price: order.price, quantity: order.quantity - order.filled_quantity });
                }
                return acc;
            }, [])
            .sort((a, b) => a.price - b.price);

        res.json({ buy: buyOrders, sell: sellOrders });
    } catch (err) {
        console.error("Get order book error:", err);
        res.status(500).json({ message: err.message });
    }
};

const cancelOrder = async (req, res) => {
    try {
        const { orderId } = req.params;
        const userId = req.user.id;

        const order = await orderModel.getOrderById(orderId);
        if (!order) {
            return res.status(404).json({ message: "Order not found" });
        }

        if (order.user_id !== userId) {
            return res.status(403).json({ message: "Unauthorized" });
        }

        if (order.status === "FILLED") {
            return res.status(400).json({ message: "Cannot cancel filled order" });
        }

        await orderModel.cancelOrder(orderId);
        res.json({ message: "Order cancelled" });
    } catch (err) {
        console.error("Cancel order error:", err);
        res.status(500).json({ message: err.message });
    }
};

const updatePortfolioFromExecution = async (buyOrder, sellOrder, matchQuantity, executionPrice) => {
    const stockId = buyOrder.stock_id;
    const buyerId = buyOrder.user_id;
    const sellerId = sellOrder.user_id;

    // Update buyer's portfolio - add shares
    const buyerHolding = await portfolioModel.getHolding(buyerId, stockId);
    if (buyerHolding) {
        const newQuantity = buyerHolding.quantity + matchQuantity;
        const newAvgPrice =
            (buyerHolding.avg_price * buyerHolding.quantity + executionPrice * matchQuantity) /
            newQuantity;
        await portfolioModel.updateHolding(buyerHolding.id, newQuantity, newAvgPrice);
    } else {
        await portfolioModel.createHolding(buyerId, stockId, matchQuantity, executionPrice);
    }

    // Update seller's portfolio - remove shares
    const sellerHolding = await portfolioModel.getHolding(sellerId, stockId);
    if (sellerHolding) {
        const newQuantity = sellerHolding.quantity - matchQuantity;
        if (newQuantity <= 0) {
            await portfolioModel.deleteHolding(sellerHolding.id);
        } else {
            await portfolioModel.updateHolding(sellerHolding.id, newQuantity, sellerHolding.avg_price);
        }
    }

    // Create transactions for both parties
    await transactionModel.createTransaction(buyerId, stockId, matchQuantity, executionPrice, "BUY");
    await transactionModel.createTransaction(sellerId, stockId, matchQuantity, executionPrice, "SELL");
};

const matchOrders = async (stockId) => {
    try {
        const orders = await orderModel.getOpenOrders(stockId);
        
        const buyOrders = orders.filter(o => o.type === "BUY" && o.status !== "FILLED");
        const sellOrders = orders.filter(o => o.type === "SELL" && o.status !== "FILLED");

        for (const buyOrder of buyOrders) {
            for (const sellOrder of sellOrders) {
                if (buyOrder.price >= sellOrder.price) {
                    const buyRemaining = buyOrder.quantity - buyOrder.filled_quantity;
                    const sellRemaining = sellOrder.quantity - sellOrder.filled_quantity;
                    const matchQuantity = Math.min(buyRemaining, sellRemaining);

                    const executionPrice = sellOrder.created_at < buyOrder.created_at 
                        ? sellOrder.price 
                        : buyOrder.price;

                    await orderModel.executeOrders(
                        buyOrder.id,
                        sellOrder.id,
                        matchQuantity,
                        executionPrice
                    );

                    // Update portfolio holdings for both buyer and seller
                    await updatePortfolioFromExecution(buyOrder, sellOrder, matchQuantity, executionPrice);

                    const newBuyFilled = buyOrder.filled_quantity + matchQuantity;
                    const newSellFilled = sellOrder.filled_quantity + matchQuantity;

                    const buyStatus = newBuyFilled === buyOrder.quantity 
                        ? "FILLED" 
                        : "PARTIAL";
                    const sellStatus = newSellFilled === sellOrder.quantity 
                        ? "FILLED" 
                        : "PARTIAL";

                    await orderModel.updateOrderStatus(buyOrder.id, buyStatus, newBuyFilled);
                    await orderModel.updateOrderStatus(sellOrder.id, sellStatus, newSellFilled);

                    if (buyStatus === "FILLED") break;
                }
            }
        }
    } catch (err) {
        console.error("Order matching error:", err);
    }
};

module.exports = {
    placeOrder,
    getUserOrders,
    getOrderBook,
    cancelOrder
};
