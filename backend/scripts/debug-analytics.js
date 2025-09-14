require('dotenv').config();
const { Customer, Product, Order } = require('../models');

async function debugAnalytics() {
  try {
    console.log('🔍 Debugging analytics endpoint calculations...');
    
    const tenantId = 1; // Your tenant ID
    
    // Replicate the analytics endpoint logic
    const totalCustomers = await Customer.count({ where: { tenantId } });
    const totalOrders = await Order.count({ where: { tenantId } });
    const totalRevenue = await Order.sum('totalPrice', { where: { tenantId } });
    const totalProducts = await Product.count({ where: { tenantId } });
    
    // Check abandoned carts (events with type cart_abandoned)
    const { Event } = require('../models');
    const abandonedCarts = await Event.count({ 
      where: { 
        tenantId,
        eventType: 'cart_abandoned' 
      } 
    });
    
    console.log('\n📊 Analytics Endpoint Calculations:');
    console.log(`Total Customers: ${totalCustomers}`);
    console.log(`Total Orders: ${totalOrders}`);
    console.log(`Total Revenue: $${totalRevenue || 0}`);
    console.log(`Total Products: ${totalProducts}`);
    console.log(`Abandoned Carts: ${abandonedCarts}`);
    
    // Check if there are any issues with the queries
    console.log('\n🔎 Checking for potential issues:');
    
    // Check if tenantId filtering is working
    const allCustomers = await Customer.count();
    const filteredCustomers = await Customer.count({ where: { tenantId } });
    console.log(`Customers (all): ${allCustomers}, Customers (tenant ${tenantId}): ${filteredCustomers}`);
    
    const allProducts = await Product.count();
    const filteredProducts = await Product.count({ where: { tenantId } });
    console.log(`Products (all): ${allProducts}, Products (tenant ${tenantId}): ${filteredProducts}`);
    
    // Check if there are any orders at all
    const allOrders = await Order.count();
    console.log(`Total orders in database: ${allOrders}`);
    
    if (filteredCustomers === 0 && allCustomers > 0) {
      console.log('❌ ISSUE: Tenant filtering is not working for customers!');
    }
    
    if (filteredProducts === 0 && allProducts > 0) {
      console.log('❌ ISSUE: Tenant filtering is not working for products!');
    }
    
  } catch (error) {
    console.error('Error debugging analytics:', error);
  }
}

debugAnalytics();