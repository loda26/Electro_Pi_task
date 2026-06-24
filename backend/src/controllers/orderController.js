import Order from "../models/Order.js";

export const placeOrder = async (req, res) => {
  console.log(req.body);

  try {
    const { items, totalPrice, paymentMethod, address, phone } = req.body;
    const order = await Order.create({
      user: req.user._id,
      items,
      totalPrice,
      paymentMethod,
      address,
      phone,
    });
    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({
      createdAt: -1,
    });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true },
    );
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
