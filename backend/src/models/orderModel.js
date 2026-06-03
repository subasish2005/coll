const { run, get, all } = require("../db");

const placeOrder = async (userId, stockId, type, price, quantity) => {
    const result = await run(
        `INSERT INTO orders (user_id, stock_id, type, price, quantity) 
         VALUES (?, ?, ?, ?, ?)`,
        [userId, stockId, type, price, quantity]
    );
    return result.lastID;
};

const getOpenOrders = async (stockId) => {
    return all(
        `SELECT o.*, s.symbol, s.price FROM orders o
         JOIN stocks s ON o.stock_id = s.id
         WHERE o.stock_id = ? AND o.status IN ('OPEN', 'PARTIAL')
         ORDER BY o.price DESC, o.created_at ASC`,
        [stockId]
    );
};

const getUserOrders = async (userId) => {
    return all(
        `SELECT o.*, s.symbol FROM orders o
         JOIN stocks s ON o.stock_id = s.id
         WHERE o.user_id = ?
         ORDER BY o.created_at DESC`,
        [userId]
    );
};

const getOrderById = async (orderId) => {
    return get(`SELECT * FROM orders WHERE id = ?`, [orderId]);
};

const cancelOrder = async (orderId) => {
    await run(
        `UPDATE orders SET status = 'CANCELLED', updated_at = datetime('now') 
         WHERE id = ?`,
        [orderId]
    );
};

const updateOrderStatus = async (orderId, status, filledQuantity) => {
    await run(
        `UPDATE orders SET status = ?, filled_quantity = ?, updated_at = datetime('now') 
         WHERE id = ?`,
        [status, filledQuantity, orderId]
    );
};

const executeOrders = async (buyOrderId, sellOrderId, quantity, price) => {
    const result = await run(
        `INSERT INTO order_executions (buy_order_id, sell_order_id, quantity, price)
         VALUES (?, ?, ?, ?)`,
        [buyOrderId, sellOrderId, quantity, price]
    );
    return result.lastID;
};

module.exports = {
    placeOrder,
    getOpenOrders,
    getUserOrders,
    getOrderById,
    cancelOrder,
    updateOrderStatus,
    executeOrders
};
