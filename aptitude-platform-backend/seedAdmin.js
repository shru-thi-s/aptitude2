/**
 * Seed Admin Script
 * Creates an initial admin user for the platform
 * 
 * Usage: node seedAdmin.js
 * 
 * Environment variables required:
 * - MONGODB_URI: MongoDB connection string
 * - ADMIN_EMAIL: Admin email (default: admin@aptitude.com)
 * - ADMIN_PASSWORD: Admin password (default: Admin@123456)
 * - ADMIN_NAME: Admin name (default: Platform Admin)
 */

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/User');

const seedAdmin = async () => {
  try {
    // Connect to MongoDB
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/aptitude-platform';
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB');

    // Admin credentials from environment or defaults
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@aptitude.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123456';
    const adminName = process.env.ADMIN_NAME || 'Platform Admin';

    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: adminEmail });
    
    if (existingAdmin) {
      if (existingAdmin.role === 'admin') {
        console.log('✓ Admin user already exists:', adminEmail);
      } else {
        // Upgrade existing user to admin
        existingAdmin.role = 'admin';
        await existingAdmin.save({ validateBeforeSave: false });
        console.log('✓ Upgraded existing user to admin:', adminEmail);
      }
    } else {
      // Create new admin user
      const admin = await User.create({
        name: adminName,
        email: adminEmail,
        password: adminPassword,
        role: 'admin',
        isActive: true
      });
      
      console.log('✓ Admin user created successfully!');
      console.log('  Email:', admin.email);
      console.log('  Name:', admin.name);
      console.log('  Role:', admin.role);
    }

    console.log('\n🔐 Admin credentials:');
    console.log('  Email:', adminEmail);
    console.log('  Password:', adminPassword);
    console.log('\n⚠️  Please change the password after first login!');

  } catch (error) {
    console.error('Error seeding admin:', error.message);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('\nDisconnected from MongoDB');
    process.exit(0);
  }
};

seedAdmin();
