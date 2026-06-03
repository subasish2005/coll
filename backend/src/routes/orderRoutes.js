const express = require("express");
const orderController = require("../controllers/orderController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", authMiddleware, orderController.placeOrder);
router.get("/", authMiddleware, orderController.getUserOrders);
router.get("/book/:stockId", orderController.getOrderBook);
router.delete("/:orderId", authMiddleware, orderController.cancelOrder);

module.exports = router;
