const express = require("express");
const router = express.Router();
const { buyNow } = require("../controllers/orderController");

router.post("/buy", buyNow);

module.exports = router;
