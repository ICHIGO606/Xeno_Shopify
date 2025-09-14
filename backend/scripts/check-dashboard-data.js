require('dotenv').config();
const { Customer, Product } = require('../models');

async function checkDashboardData() {
  try {
    console.log('🔍 Checking dashboard data in database...');
    
    // Check customers
    const customerCount = await Customer.count();
    const customers = await Customer.findAll({ 
      limit: 5,
      attributes: ['id', 'email', 'firstName', 'lastName', 'shopifyId', 'tenantId']
    });
    
    // Check products
    const productCount = await Product.count();
    const products = await Product.findAll({ 
      limit: 5,
      attributes: ['id', 'title', 'price', 'shopifyId', 'tenantId']
    });
    
    console.log(`\n📊 Database Counts:`);
    console.log(`Customers: ${customerCount}`);
    console.log(`Products: ${productCount}`);
    
    console.log(`\n👥 Sample Customers:`);
    customers.forEach(customer => {
      console.log(`- ${customer.email} (${customer.firstName} ${customer.lastName}) - Shopify ID: ${customer.shopifyId} - Tenant: ${customer.tenantId}`);
    });
    
    console.log(`\n🛍️ Sample Products:`);
    products.forEach(product => {
      console.log(`- ${product.title} - $${product.price} - Shopify ID: ${product.shopifyId} - Tenant: ${product.tenantId}`);
    });
    
    // Check if data has proper tenant IDs
    const tenantsWithCustomers = await Customer.count({ 
      distinct: true, 
      col: 'tenantId' 
    });
    const tenantsWithProducts = await Product.count({ 
      distinct: true, 
      col: 'tenantId' 
    });
    
    console.log(`\n🏢 Tenants with data:`);
    console.log(`Customers across ${tenantsWithCustomers} tenants`);
    console.log(`Products across ${tenantsWithProducts} tenants`);
    
  } catch (error) {
    console.error('Error checking dashboard data:', error);
  }
}

checkDashboardData();