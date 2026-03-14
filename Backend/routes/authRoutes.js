const express = require('express');
const router = express.Router();
const { loginUser, seedAdmin } = require('../controllers/authController');

// POST /api/auth/login
router.post('/login', loginUser);

// POST /api/auth/seed  ← Run this ONCE to create ADMIN user in MongoDB
router.post('/seed', seedAdmin);

module.exports = router;