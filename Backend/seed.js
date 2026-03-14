const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected');

    const exists = await User.findOne({ username: 'ADMIN' });
    if (exists) {
      console.log('Admin already exists');
      return;
    }

    const admin = new User({ username: 'ADMIN', password: 'admin123' });
    await admin.save();
    console.log('Admin user created: ADMIN / admin123');
  } catch (error) {
    console.error(error);
  } finally {
    mongoose.connection.close();
  }
};

seedAdmin();