require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Product = require('./models/Product');
const Order = require('./models/Order');

const products = [
  { name: 'Wireless Headphones', description: 'Bluetooth over-ear headphones', price: 2499, category: 'Electronics', stock: 25 },
  { name: 'Mechanical Keyboard', description: 'RGB backlit, blue switches', price: 3299, category: 'Electronics', stock: 15 },
  { name: 'Running Shoes', description: 'Lightweight daily trainers', price: 1999, category: 'Fashion', stock: 40 },
  { name: 'Backpack 30L', description: 'Water-resistant laptop backpack', price: 1499, category: 'Fashion', stock: 30 },
  { name: 'Steel Water Bottle', description: '1 litre insulated bottle', price: 599, category: 'Home', stock: 60 },
  { name: 'Desk Lamp', description: 'LED lamp with adjustable brightness', price: 899, category: 'Home', stock: 20 },
];

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Promise.all([User.deleteMany(), Product.deleteMany(), Order.deleteMany()]);
  await User.create({ name: 'Admin', email: 'admin@example.com', password: 'Admin@123', role: 'admin' });
  await User.create({ name: 'Demo User', email: 'user@example.com', password: 'User@123', address: 'Delhi, India' });
  await Product.insertMany(products);
  console.log('Seed complete.\nAdmin: admin@example.com / Admin@123\nUser:  user@example.com / User@123');
  process.exit(0);
})();
