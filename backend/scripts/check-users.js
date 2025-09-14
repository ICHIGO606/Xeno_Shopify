require('dotenv').config();
const { sequelize, User } = require('../models');

async function checkUsers() {
  try {
    console.log('🔍 Checking users in database...');
    
    // Test database connection
    await sequelize.authenticate();
    console.log('✅ Database connection successful');
    
    // Get all users
    const users = await User.findAll();
    
    console.log('\n👥 Users in database:');
    if (users.length === 0) {
      console.log('No users found!');
    } else {
      users.forEach(user => {
        console.log(`- ID: ${user.id}, Email: ${user.email}, Tenant ID: ${user.tenantId}`);
        console.log(`  Password hash: ${user.password.substring(0, 20)}...`);
      });
    }
    
  } catch (error) {
    console.error('❌ Error checking users:', error.message);
  } finally {
    await sequelize.close();
  }
}

checkUsers();