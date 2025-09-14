require('dotenv').config();
const Shopify = require('shopify-api-node');

async function debugAPI() {
  try {
    console.log('🔍 Debugging Shopify API access...');
    
    const shopify = new Shopify({
      shopName: process.env.SHOPIFY_URL,
      accessToken: process.env.SHOPIFY_API_ADMIN,
      apiVersion: '2023-10'
    });

    console.log('\n📊 Testing basic API connectivity:');
    
    // Test shop info (should always work)
    try {
      const shop = await shopify.shop.get();
      console.log('✅ Shop info:', shop.name);
    } catch (error) {
      console.log('❌ Shop info failed:', error.message);
      return;
    }

    console.log('\n🔧 Testing specific endpoints:');
    
    // Test customers
    try {
      const customers = await shopify.customer.list({ limit: 1 });
      console.log('✅ Customers:', customers.length, 'found');
    } catch (error) {
      console.log('❌ Customers failed:', error.message);
      if (error.statusCode) console.log('   Status:', error.statusCode);
    }

    // Test products
    try {
      const products = await shopify.product.list({ limit: 1 });
      console.log('✅ Products:', products.length, 'found');
    } catch (error) {
      console.log('❌ Products failed:', error.message);
      if (error.statusCode) console.log('   Status:', error.statusCode);
      if (error.body) console.log('   Body:', error.body);
    }

    // Test orders
    try {
      const orders = await shopify.order.list({ limit: 1, status: 'any' });
      console.log('✅ Orders:', orders.length, 'found');
    } catch (error) {
      console.log('❌ Orders failed:', error.message);
      if (error.statusCode) console.log('   Status:', error.statusCode);
      if (error.body) console.log('   Body:', error.body);
    }

    // Test checkouts
    try {
      const checkouts = await shopify.checkout.list({ limit: 1 });
      console.log('✅ Checkouts:', checkouts.length, 'found');
    } catch (error) {
      console.log('❌ Checkouts failed:', error.message);
      if (error.statusCode) console.log('   Status:', error.statusCode);
      if (error.body) console.log('   Body:', error.body);
    }

    console.log('\n💡 If any endpoints fail with 403:');
    console.log('1. Check your app\'s API scopes in Shopify Partner Dashboard');
    console.log('2. Ensure you have: read_customers, read_products, read_orders, read_checkouts');
    console.log('3. Reinstall the app to get a new access token with proper permissions');

  } catch (error) {
    console.error('Debug error:', error.message);
  }
}

debugAPI();