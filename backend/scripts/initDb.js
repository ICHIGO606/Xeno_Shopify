const { syncDatabase } = require('../models');
const bcrypt = require('bcrypt');
const { Tenant, User } = require('../models');

const initializeDatabase = async () => {
  try {
    // Sync database - set force to true to drop and recreate tables
    // WARNING: This will delete all data in the database
    // In production, you should use migrations instead
    await syncDatabase(true);
    
    // Create a default tenant
    const defaultTenant = await Tenant.create({
      name: 'Demo Store',
      shopifyDomain: 'demo-store.myshopify.com',
      shopifyAccessToken: 'sample_token',
      apiKey: 'sample_api_key',
      apiSecret: 'sample_api_secret',
    });
    
    // Create a default admin user
    const hashedPassword = await bcrypt.hash('admin123', 10);
    await User.create({
      email: 'admin@example.com',
      password: hashedPassword,
      name: 'Admin User',
      role: 'admin',
      tenantId: defaultTenant.id,
    });
    
    console.log('Database initialized with default tenant and admin user');
  } catch (error) {
    console.error('Error initializing database:', error);
  }
};

// Run the initialization if this script is executed directly
if (require.main === module) {
  initializeDatabase()
    .then(() => {
      console.log('Database initialization completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Database initialization failed:', error);
      process.exit(1);
    });
}

module.exports = { initializeDatabase };