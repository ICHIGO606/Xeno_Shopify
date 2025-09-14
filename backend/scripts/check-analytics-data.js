require('dotenv').config();
const { sequelize, Customer, Order, Product, Event } = require('../models');

async function checkAnalyticsData() {
  try {
    console.log('🔍 Checking analytics data in database...');
    
    // Test database connection
    await sequelize.authenticate();
    console.log('✅ Database connection successful');
    
    // Get counts for analytics data
    const totalCustomers = await Customer.count();
    const totalOrders = await Order.count();
    const totalProducts = await Product.count();
    const abandonedCarts = await Event.count({
      where: { eventType: 'cart_abandoned' }
    });
    
    console.log('\n📊 Database Analytics Data:');
    console.log(`Total Customers: ${totalCustomers}`);
    console.log(`Total Orders: ${totalOrders}`);
    console.log(`Total Products: ${totalProducts}`);
    console.log(`Abandoned Carts: ${abandonedCarts}`);
    
    // Check if we have any data at all
    if (totalCustomers === 0 && totalOrders === 0 && totalProducts === 0) {
      console.log('\n⚠️  WARNING: No data found in database!');
      console.log('This explains why the dashboard shows 0 for all metrics.');
      console.log('Please run data ingestion to sync data from Shopify.');
    } else {
      console.log('\n✅ Data found in database');
      console.log('The issue may be with the analytics API endpoints or frontend data fetching.');
    }
    
    // Check if we have tenant-specific data
    console.log('\n🔍 Checking for tenant-specific data...');
    const tenants = await Customer.findAll({
      attributes: ['tenantId'],
      group: ['tenantId']
    });
    
    console.log(`Found ${tenants.length} tenant(s) with data:`);
    tenants.forEach(tenant => {
      console.log(`- Tenant ID: ${tenant.tenantId}`);
    });
    
  } catch (error) {
    console.error('❌ Error checking analytics data:', error.message);
  } finally {
    await sequelize.close();
  }
}

checkAnalyticsData();