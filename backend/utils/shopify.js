const Shopify = require('shopify-api-node');
const { Tenant } = require('../models');

/**
 * Create a Shopify API client for a specific tenant
 * @param {number} tenantId - The ID of the tenant
 * @returns {Promise<Shopify>} - A configured Shopify API client
 */
async function createShopifyClient(tenantId) {
  try {
    const tenant = await Tenant.findByPk(tenantId);
    
    if (!tenant) {
      throw new Error(`Tenant with ID ${tenantId} not found`);
    }
    
    if (!tenant.shopifyDomain || !tenant.shopifyAccessToken) {
      throw new Error(`Tenant ${tenantId} is missing Shopify credentials`);
    }
    
    return new Shopify({
      shopName: tenant.shopifyDomain,
      accessToken: tenant.shopifyAccessToken,
      apiVersion: '2023-10', // Update to the latest API version
    });
  } catch (error) {
    console.error('Error creating Shopify client:', error);
    throw error;
  }
}

/**
 * Fetch customers from Shopify for a specific tenant
 * @param {number} tenantId - The ID of the tenant
 * @param {Object} options - Query options (limit, since_id, etc.)
 * @returns {Promise<Array>} - Array of customer objects
 */
async function fetchCustomers(tenantId, options = {}) {
  const shopify = await createShopifyClient(tenantId);
  
  try {
    const customers = await shopify.customer.list({
      limit: 50,
      ...options,
    });
    
    return customers;
  } catch (error) {
    console.error('Error fetching customers from Shopify:', error);
    throw error;
  }
}

/**
 * Fetch products from Shopify for a specific tenant
 * @param {number} tenantId - The ID of the tenant
 * @param {Object} options - Query options (limit, since_id, etc.)
 * @returns {Promise<Array>} - Array of product objects
 */
async function fetchProducts(tenantId, options = {}) {
  const shopify = await createShopifyClient(tenantId);
  
  try {
    const products = await shopify.product.list({
      limit: 50,
      ...options,
    });
    
    return products;
  } catch (error) {
    console.error('Error fetching products from Shopify:', error);
    throw error;
  }
}

/**
 * Fetch orders from Shopify for a specific tenant
 * @param {number} tenantId - The ID of the tenant
 * @param {Object} options - Query options (limit, since_id, etc.)
 * @returns {Promise<Array>} - Array of order objects
 */
async function fetchOrders(tenantId, options = {}) {
  const shopify = await createShopifyClient(tenantId);
  
  try {
    const orders = await shopify.order.list({
      limit: 50,
      status: 'any',
      ...options,
    });
    
    return orders;
  } catch (error) {
    console.error('Error fetching orders from Shopify:', error);
    throw error;
  }
}

/**
 * Fetch abandoned checkouts from Shopify for a specific tenant
 * @param {number} tenantId - The ID of the tenant
 * @param {Object} options - Query options (limit, since_id, etc.)
 * @returns {Promise<Array>} - Array of abandoned checkout objects
 */
async function fetchAbandonedCheckouts(tenantId, options = {}) {
  const shopify = await createShopifyClient(tenantId);
  
  try {
    const checkouts = await shopify.checkout.list({
      limit: 50,
      status: 'open',
      ...options,
    });
    
    return checkouts;
  } catch (error) {
    console.error('Error fetching abandoned checkouts from Shopify:', error);
    throw error;
  }
}

module.exports = {
  createShopifyClient,
  fetchCustomers,
  fetchProducts,
  fetchOrders,
  fetchAbandonedCheckouts,
};