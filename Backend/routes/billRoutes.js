const express = require('express');
const router = express.Router();
const { saveBill, getBills } = require('../controllers/billController');
const { protect } = require('../middleware/authMiddleware');

// POST /api/bills  → save a bill
// GET  /api/bills  → get all bills
router.route('/')
  .post(protect, saveBill)
  .get(protect, getBills);

module.exports = router;