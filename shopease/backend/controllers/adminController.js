const User = require('../models/User');
const Order = require('../models/Order');
const Product = require('../models/Product');

exports.getUsers = async (req, res, next) => {
  try {
    const users = await User.find().sort('-createdAt');
    res.json({ success: true, message: 'Users fetched', data: users });
  } catch (err) { next(err); }
};

exports.deleteUser = async (req, res, next) => {
  try {
    if (String(req.user._id) === req.params.id) { res.status(400); throw new Error('You cannot delete yourself'); }
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) { res.status(404); throw new Error('User not found'); }
    res.json({ success: true, message: 'User deleted', data: null });
  } catch (err) { next(err); }
};

exports.getAllOrders = async (req, res, next) => {
  try {
    const filter = req.query.status ? { status: req.query.status } : {};
    const orders = await Order.find(filter).populate('user', 'name email').sort('-createdAt');
    res.json({ success: true, message: 'Orders fetched', data: orders });
  } catch (err) { next(err); }
};

exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['Pending', 'Shipped', 'Delivered', 'Cancelled'].includes(status)) {
      res.status(400); throw new Error('Invalid status');
    }
    const order = await Order.findOneAndUpdate({ orderId: req.params.orderId }, { status }, { new: true });
    if (!order) { res.status(404); throw new Error('Order not found'); }
    res.json({ success: true, message: 'Order status updated', data: { orderId: order.orderId, status: order.status } });
  } catch (err) { next(err); }
};

exports.getStats = async (req, res, next) => {
  try {
    const [users, products, orders, revenue] = await Promise.all([
      User.countDocuments(),
      Product.countDocuments(),
      Order.countDocuments(),
      Order.aggregate([{ $match: { status: { $ne: 'Cancelled' } } }, { $group: { _id: null, total: { $sum: '$totalAmount' } } }]),
    ]);
    res.json({
      success: true,
      message: 'Stats fetched',
      data: { users, products, orders, revenue: revenue[0] ? revenue[0].total : 0 },
    });
  } catch (err) { next(err); }
};
