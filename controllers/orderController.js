// controllers/orderController.js

const Order = require("../models/Order");
const User = require("../models/User");
const Restaurant = require("../models/Restaurant"); 

exports.buyNow = async (req, res) => {
  try {
    let { userId, restaurantId, items } = req.body;

    //  Validate request
    if (!restaurantId || !items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "Restaurant ID and items are required" });
    }

    //  Find restaurant
    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) {
      return res.status(404).json({ message: "Restaurant not found" });
    }

    //  Calculate total & prepare order items
    let totalAmount = 0;
    const orderItems = [];

    for (const item of items) {
      const menuItem = restaurant.menu.find(
        (m) => m._id.toString() === item.itemId.toString()
      );

      if (!menuItem) {
        return res.status(400).json({ message: `Menu item not found: ${item.itemId}` });
      }

      const itemTotal = menuItem.price * (item.quantity || 1);
      totalAmount += itemTotal;

      orderItems.push({
        itemId: menuItem._id,
        itemName: menuItem.name,
        price: menuItem.price,
        quantity: item.quantity || 1,
      });
    }

    //  Create and save the main Order
    const order = new Order({
      userId: userId || null,
      restaurantId,
      restaurantName: restaurant.name,
      items: orderItems,
      totalAmount,
    });

    await order.save();

   
    if (userId) {
      const user = await User.findById(userId);
      if (!user) {
        return res.status(404).json({
          message: "User not found, but order placed successfully as guest",
        });
      }

      user.orders.push({
        orderId: order._id,
        restaurantName: restaurant.name,
        items: orderItems.map((i) => ({
          itemName: i.itemName,
          price: i.price,
          quantity: i.quantity,
        })),
        totalAmount,
        orderedAt: order.createdAt,
      });

      await user.save();
    }

    //  Success response
    res.status(201).json({
      message: "Order placed successfully",
      order: {
        id: order._id,
        restaurantName: restaurant.name,
        items: orderItems,
        totalAmount,
        createdAt: order.createdAt,
      },
    });
  } catch (err) {
    console.error("BuyNow error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};