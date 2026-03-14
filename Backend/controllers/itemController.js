const Item = require('../models/Item');

// @desc    Get all items for a store
// @route   GET /api/items/:storeType
// @access  Private
const getItems = async (req, res) => {
  try {
    const { storeType } = req.params;
    const items = await Item.find({ storeType }).sort({ createdAt: -1 });

    // Map to frontend-friendly shape (itemId -> id)
    const formatted = items.map(item => ({
      id: item.itemId,
      name: item.name,
      type: item.type,
      flavour: item.flavour,
      brand: item.brand,
      colour: item.colour,
      manufacturer: item.manufacturer,
      description: item.description,
      cutlery: item.cutlery,
      size: item.size,
      price: item.price,
      quantity: item.quantity,
      mfgDate: item.mfgDate,
      expiry: item.expiry,
      purchaseDate: item.purchaseDate,
      _id: item._id
    }));

    res.json({ success: true, data: formatted });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get single item by itemId within a store
// @route   GET /api/items/:storeType/:itemId
// @access  Private
const getItemById = async (req, res) => {
  try {
    const { storeType, itemId } = req.params;
    const item = await Item.findOne({ storeType, itemId });

    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }

    res.json({
      success: true,
      data: {
        id: item.itemId,
        name: item.name,
        type: item.type,
        flavour: item.flavour,
        brand: item.brand,
        colour: item.colour,
        manufacturer: item.manufacturer,
        description: item.description,
        cutlery: item.cutlery,
        size: item.size,
        price: item.price,
        quantity: item.quantity,
        mfgDate: item.mfgDate,
        expiry: item.expiry,
        purchaseDate: item.purchaseDate
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Add new item to a store
// @route   POST /api/items/:storeType
// @access  Private
const addItem = async (req, res) => {
  try {
    const { storeType } = req.params;
    const { id, ...rest } = req.body;

    if (!id) {
      return res.status(400).json({ success: false, message: 'ID is required' });
    }

    // Check if item with same id already exists in this store
    const exists = await Item.findOne({ storeType, itemId: id });
    if (exists) {
      return res.status(400).json({ success: false, message: 'Item with this ID already exists' });
    }

    const item = await Item.create({ itemId: id, storeType, ...rest });

    res.status(201).json({
      success: true,
      message: 'Item added successfully',
      data: { id: item.itemId, ...rest }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Update item in a store
// @route   PUT /api/items/:storeType/:itemId
// @access  Private
const updateItem = async (req, res) => {
  try {
    const { storeType, itemId } = req.params;
    const { id, ...updateFields } = req.body;

    const item = await Item.findOne({ storeType, itemId });
    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }

    // Update only provided fields
    Object.keys(updateFields).forEach(key => {
      if (updateFields[key] !== undefined && updateFields[key] !== '') {
        item[key] = updateFields[key];
      }
    });

    await item.save();

    res.json({ success: true, message: 'Item updated successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Delete item from a store
// @route   DELETE /api/items/:storeType/:itemId
// @access  Private
const deleteItem = async (req, res) => {
  try {
    const { storeType, itemId } = req.params;

    const item = await Item.findOne({ storeType, itemId });
    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }

    await Item.deleteOne({ storeType, itemId });

    res.json({ success: true, message: 'Item deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { getItems, getItemById, addItem, updateItem, deleteItem };