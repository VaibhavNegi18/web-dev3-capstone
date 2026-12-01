const jwt = require('jsonwebtoken');
const User = require('../models/User');

const sign = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role, address: u.address });

exports.register = async (req, res, next) => {
  try {
    const { name, email, password, address } = req.body;
    if (!name || !email || !password) {
      res.status(400);
      throw new Error('Name, email and password are required');
    }
    if (await User.findOne({ email })) {
      res.status(400);
      throw new Error('Email already registered');
    }
    // role is always "user" here; admins are created via the seed script
    const user = await User.create({ name, email, password, address });
    res.status(201).json({
      success: true,
      message: 'Registered successfully',
      data: { user: publicUser(user), token: sign(user._id) },
    });
  } catch (err) { next(err); }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.matchPassword(password || ''))) {
      res.status(401);
      throw new Error('Invalid email or password');
    }
    res.json({
      success: true,
      message: 'Login successful',
      data: { user: publicUser(user), token: sign(user._id) },
    });
  } catch (err) { next(err); }
};

exports.getProfile = (req, res) =>
  res.json({ success: true, message: 'Profile fetched', data: publicUser(req.user) });

exports.updateProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    ['name', 'address'].forEach((f) => { if (req.body[f] !== undefined) user[f] = req.body[f]; });
    if (req.body.password) user.password = req.body.password;
    await user.save();
    res.json({ success: true, message: 'Profile updated', data: publicUser(user) });
  } catch (err) { next(err); }
};
