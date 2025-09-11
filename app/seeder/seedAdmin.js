// scripts/seedAdmin.js
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    const email = "admin@gmail.com";
    const passwordhash = "Admin@123"; 
    const existing = await User.findOne({ email, role: 'admin' });

    if (existing) {
      console.log("Admin already exists:", existing.email);
    } else {
      const password = await bcrypt.hash(passwordhash, 10);
      const admin = await User.create({
        role: 'admin',
        name: 'Super Admin',
        email,
        password
      });
      console.log("Admin created:", admin.email);
    }

    process.exit(0);
  } catch (err) {
    console.error("Seeder error:", err);
    process.exit(1);
  }
};

seedAdmin();
