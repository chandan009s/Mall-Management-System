const express = require('express');
const router = express.Router();
const { getItems, getItemById, addItem, updateItem, deleteItem } = require('../controllers/itemController');
const { protect } = require('../middleware/authMiddleware');

// All item routes are protected (need login token)

// GET    /api/items/:storeType          → get all items in a store
// POST   /api/items/:storeType          → add new item to a store
router.route('/:storeType')
  .get(protect, getItems)
  .post(protect, addItem);

// GET    /api/items/:storeType/:itemId  → get one item by its ID
// PUT    /api/items/:storeType/:itemId  → update an item
// DELETE /api/items/:storeType/:itemId  → delete an item
router.route('/:storeType/:itemId')
  .get(protect, getItemById)
  .put(protect, updateItem)
  .delete(protect, deleteItem);

module.exports = router;