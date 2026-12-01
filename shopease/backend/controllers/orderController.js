const Order = require('../models/Order');
const Product = require('../models/Product');

exports.createOrder = async (req, res, next) => {
  try {
    const { items, shippingAddress } = req.body;
    if (!Array.isArray(items) || items.length === 0 || !shippingAddress) {
      res.status(400);
      throw new Error('Items and shippingAddress are required');
    }

    const orderItems = [];
    let totalAmount = 0;
    for (const it of items) {
      const qty = Number(it.quantity);
      if (!qty || qty < 1) { res.status(400); throw new Error('Invalid quantity'); }
      const product = await Product.findById(it.productId);
      if (!product) { res.status(404); throw new Error(`Product not found: ${it.productId}`); }
      if (product.stock < qty) { res.status(400); throw new Error(`Insufficient stock for ${product.name}`); }
      // Price is always read from the database, never trusted from the client
      orderItems.push({ product: product._id, name: product.name, price: product.price, quantity: qty });
      totalAmount += product.price * qty;
    }

    for (const it of orderItems) {
      await Product.findByIdAndUpdate(it.product, { $inc: { stock: -it.quantity } });
    }

    const order = await Order.create({ user: req.user._id, items: orderItems, shippingAddress, totalAmount });
    res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      data: { orderId: order.orderId, status: order.status, totalAmount: order.totalAmount },
    });
  } catch (err) { next(err); }
};

exports.myOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort('-createdAt');
    res.json({ success: true, message: 'Orders fetched', data: orders });
  } catch (err) { next(err); }
};

exports.getOrder = async (req, res, next) => {
  try {
    const order = await Order.findOne({ orderId: req.params.orderId, user: req.user._id });
    if (!order) { res.status(404); throw new Error('Order not found'); }
    res.json({ success: true, message: 'Order fetched', data: order });
  } catch (err) { next(err); }
};

exports.cancelOrder = async (req, res, next) => {
  try {
    const order = await Order.findOne({ orderId: req.params.orderId, user: req.user._id });
    if (!order) { res.status(404); throw new Error('Order not found'); }
    if (order.status !== 'Pending') { res.status(400); throw new Error('Only pending orders can be cancelled'); }
    for (const it of order.items) {
      await Product.findByIdAndUpdate(it.product, { $inc: { stock: it.quantity } });
    }
    order.status = 'Cancelled';
    await order.save();
    res.json({ success: true, message: 'Order cancelled', data: { orderId: order.orderId, status: order.status } });
  } catch (err) { next(err); }
};
