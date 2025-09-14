const { Tenant } = require('../models');
require('dotenv').config(); // Load environment variables

async function updateTenantCredentials() {
  try {
    // Use the Shopify credentials from .env file
    const credentials = {
      shopifyDomain: process.env.SHOPIFY_URL, // Your Shopify domain
      shopifyAccessToken: process.env.SHOPIFY_API_ADMIN, // Your Admin API access token
      apiKey: process.env.SHOPIFY_API_KEY, // Your API key
      apiSecret: process.env.SHOPIFY_API_SECRET // Your API secret
    };

    const tenant = await Tenant.findByPk(1); // Update the default tenant
    
    if (tenant) {
      await tenant.update(credentials);
      console.log('✅ Tenant credentials updated successfully!');
      console.log('Updated credentials:');
      console.log({
        shopifyDomain: tenant.shopifyDomain,
        apiKey: tenant.apiKey,
        // Don't log sensitive data like access tokens and secrets
      });
    } else {
      console.log('❌ Tenant not found');
    }
  } catch (error) {
    console.error('Error updating credentials:', error);
  }
}

// Run the update
updateTenantCredentials()
  .then(() => {
    console.log('\n🔄 Restart your backend server for changes to take effect');
    process.exit(0);
  })
  .catch(error => {
    console.error('Update failed:', error);
    process.exit(1);
  });