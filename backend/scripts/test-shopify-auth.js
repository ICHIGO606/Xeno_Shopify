require('dotenv').config();
const Shopify = require('shopify-api-node');

async function testShopifyAuth() {
  try {
    console.log('Testing Shopify API authentication...');
    
    const shopify = new Shopify({
      shopName: process.env.SHOPIFY_URL,
      accessToken: process.env.SHOPIFY_API_ADMIN,
      apiVersion: '2023-10'
    });

    console.log('Credentials configured:');
    console.log('- Shop:', process.env.SHOPIFY_URL);
    console.log('- API Key:', process.env.SHOPIFY_API_KEY);
    console.log('- Access Token:', process.env.SHOPIFY_API_ADMIN ? '*** (present)' : 'MISSING');
    console.log('- API Secret:', process.env.SHOPIFY_API_SECRET ? '*** (present)' : 'MISSING');

    // Test with a simple API call
    console.log('\nTesting API call...');
    const shopInfo = await shopify.shop.get();
    console.log('✅ Success! Shop name:', shopInfo.name);
    
    return true;
  } catch (error) {
    console.error('❌ Authentication failed:');
    console.error('Error:', error.message);
    
    if (error.statusCode === 403) {
      console.log('\n🔒 403 Forbidden - This usually means:');
      console.log('1. Access token is invalid or expired');
      console.log('2. App is not properly installed on the store');
      console.log('3. API credentials are incorrect');
      console.log('4. Required API scopes are missing');
    } else if (error.statusCode === 401) {
      console.log('\n🔐 401 Unauthorized - Invalid credentials');
    }
    
    return false;
  }
}

testShopifyAuth().then(success => {
  process.exit(success ? 0 : 1);
});