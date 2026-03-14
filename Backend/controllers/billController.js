const Bill = require('../models/Bill');

// @desc    Save a generated bill
// @route   POST /api/bills
// @access  Private
const saveBill = async (req, res) => {
  try {
    const { customerName, storeType, items, total } = req.body;

    if (!customerName || !items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Customer name and items are required' });
    }

    const bill = await Bill.create({ customerName, storeType, items, total });

    res.status(201).json({
      success: true,
      message: 'Bill saved successfully',
      data: bill
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get all bills (optional - for history)
// @route   GET /api/bills
// @access  Private
const getBills = async (req, res) => {
  try {
    const bills = await Bill.find().sort({ createdAt: -1 });
    res.json({ success: true, data: bills });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { saveBill, getBills };