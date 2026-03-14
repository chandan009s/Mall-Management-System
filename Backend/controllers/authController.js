const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Generate JWT token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN
  });
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ success: false, message: 'Please provide username and password' });
    }

    // Find user by uppercase username
    const user = await User.findOne({ username: username.toUpperCase() });

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    res.json({
      success: true,
      token: generateToken(user._id),
      username: user.username
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Seed default admin user (run once)
// @route   POST /api/auth/seed
// @access  Public (disable after first use in production)
const seedAdmin = async (req, res) => {
  try {
    const exists = await User.findOne({ username: 'ADMIN' });
    if (exists) {
      return res.json({ success: true, message: 'Admin already exists' });
    }

    const admin = new User({ username: 'ADMIN', password: 'admin123' });
    await admin.save();

    res.json({ success: true, message: 'Admin user created: ADMIN / admin123' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { loginUser, seedAdmin };