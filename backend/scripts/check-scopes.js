require('dotenv').config();
const Shopify = require('shopify-api-node');

async function checkCurrentScopes() {
  try {
    console.log('Checking current API scopes and access token permissions...');
    
    const shopify = new Shopify({
      shopName: process.env.SHOPIFY_URL,
      accessToken: process.env.SHOPIFY_API_ADMIN,
      apiVersion: '2023-10'
    });

    // Try to access the access scope information
    console.log('\n🔍 Testing current access token permissions:');
    
    // Test customers endpoint (requires read_customers scope)
    try {
      await shopify.customer.list({ limit: 1 });
      console.log('✅ read_customers scope: PRESENT');
    } catch (error) {
      if (error.statusCode === 403) {
        console.log('❌ read_customers scope: MISSING');
      } else {
        console.log('⚠️  read_customers scope: UNKNOWN (error:', error.statusCode, ')');
      }
    }

    // Test products endpoint (requires read_products scope)
    try {
      await shopify.product.list({ limit: 1 });
      console.log('✅ read_products scope: PRESENT');
    } catch (error) {
      if (error.statusCode === 403) {
        console.log('❌ read_products scope: MISSING');
      } else {
        console.log('⚠️  read_products scope: UNKNOWN (error:', error.statusCode, ')');
      }
    }

    // Test orders endpoint (requires read_orders scope)
    try {
      await shopify.order.list({ limit: 1, status: 'any' });
      console.log('✅ read_orders scope: PRESENT');
    } catch (error) {
      if (error.statusCode === 403) {
        console.log('❌ read_orders scope: MISSING');
      } else {
        console.log('⚠️  read_orders scope: UNKNOWN (error:', error.statusCode, ')');
      }
    }

    // Test checkouts endpoint (requires read_checkouts scope)
    try {
      await shopify.checkout.list({ limit: 1 });
      console.log('✅ read_checkouts scope: PRESENT');
    } catch (error) {
      if (error.statusCode === 403) {
        console.log('❌ read_checkouts scope: MISSING');
      } else {
        console.log('⚠️  read_checkouts scope: UNKNOWN (error:', error.statusCode, ')');
      }
    }

    console.log('\n📋 Summary:');
    console.log('If you see "MISSING" for any scope, you need to:');
    console.log('1. Go to Shopify Partner Dashboard → Your App → Configuration');
    console.log('2. Add the missing scopes under "API permissions"');
    console.log('3. Reinstall the app on your store');
    console.log('4. Update your access token in the .env file');

  } catch (error) {
    console.error('Error checking scopes:', error.message);
  }
}

checkCurrentScopes();