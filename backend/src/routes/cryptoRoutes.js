const express = require("express");
const cryptoController = require("../controllers/cryptoController");

const router = express.Router();

router.get("/prices", cryptoController.getPrices);
router.get("/stats", cryptoController.getMarketStats);
router.get("/symbols", cryptoController.getCryptoSymbols);
router.get("/orderbook/:symbol", cryptoController.getOrderBook);
router.get("/klines", cryptoController.getKlines);

module.exports = router;
