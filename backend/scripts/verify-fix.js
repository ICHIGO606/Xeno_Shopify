require('dotenv').config();
const Shopify = require('shopify-api-node');

async function verifyFix() {
  console.log('🔍 Verifying API scope fix...');
  console.log('This script will test if all required API endpoints are working.');
  console.log('Run this AFTER you:\n1. Add the missing scopes in Shopify Partner Dashboard\n2. Reinstall the app\n3. Update your .env file with the new access token\n');

  const shopify = new Shopify({
    shopName: process.env.SHOPIFY_URL,
    accessToken: process.env.SHOPIFY_API_ADMIN,
    apiVersion: '2023-10'
  });

  const endpoints = [
    { name: 'Customers', method: () => shopify.customer.list({ limit: 1 }) },
    { name: 'Products', method: () => shopify.product.list({ limit: 1 }) },
    { name: 'Orders', method: () => shopify.order.list({ limit: 1, status: 'any' }) },
    { name: 'Checkouts', method: () => shopify.checkout.list({ limit: 1 }) }
  ];

  let allPassed = true;

  for (const endpoint of endpoints) {
    try {
      const result = await endpoint.method();
      console.log(`✅ ${endpoint.name}: ${result.length} items found`);
    } catch (error) {
      console.log(`❌ ${endpoint.name}: ${error.statusCode || 'Error'} - ${error.message}`);
      allPassed = false;
    }
  }

  if (allPassed) {
    console.log('\n🎉 SUCCESS! All API endpoints are working.');
    console.log('Your data synchronization should now work without 403 errors.');
  } else {
    console.log('\n⚠️  Some endpoints are still failing.');
    console.log('Please double-check that you:\n1. Added all required scopes\n2. Reinstalled the app\n3. Updated your access token in .env');
  }
}

verifyFix();