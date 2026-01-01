const express = require("express");
const Restaurant = require("../models/Restaurant");
const Menu = require("../models/Menu");
const auth = require("../middleware/auth");

const router = express.Router();

// GET restaurant with menu (login required)
router.get("/", auth, async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({ owner: req.user.id });

    const menu = await Menu.find({ restaurant: restaurant._id });

    res.json({ restaurant, menu });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
