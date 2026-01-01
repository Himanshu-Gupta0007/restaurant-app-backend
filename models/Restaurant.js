const mongoose = require("mongoose");

const menuSchema = new mongoose.Schema({
  name: String,
  price: Number,
});

const restaurantSchema = new mongoose.Schema({
  name: String,
  menu: [menuSchema],
});

module.exports = mongoose.model("Restaurant", restaurantSchema);
