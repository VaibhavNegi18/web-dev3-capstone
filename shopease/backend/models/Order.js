const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
  {
    orderId: { type: String, unique: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: [
      {
        product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
        name: String,
        price: Number,
        quantity: { type: Number, required: true, min: 1 },
      },
    ],
    shippingAddress: { type: String, required: true },
    totalAmount: { type: Number, required: true },
    status: {
      type: String,
      enum: ['Pending', 'Shipped', 'Delivered', 'Cancelled'],
      default: 'Pending',
    },
  },
  { timestamps: true }
);

orderSchema.pre('validate', async function (next) {
  if (!this.orderId) {
    const last = await mongoose.model('Order').findOne().sort('-createdAt');
    const n = last && last.orderId ? parseInt(last.orderId.split('-')[1], 10) + 1 : 1001;
    this.orderId = `ORD-${n}`;
  }
  next();
});

module.exports = mongoose.model('Order', orderSchema);
