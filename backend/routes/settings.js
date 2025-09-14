const express = require('express');
const { Tenant } = require('../models');
const { authenticate, ensureTenantIsolation } = require('../middleware/auth');

const router = express.Router();

// Apply authentication middleware to all routes
router.use(authenticate);

/**
 * @route GET /api/settings/shopify
 * @desc Get current Shopify settings for the tenant
 * @access Private
 */
router.get('/shopify', ensureTenantIsolation, async (req, res) => {
  try {
    const tenantId = req.user.tenantId;
    
    const tenant = await Tenant.findByPk(tenantId, {
      attributes: ['shopifyDomain', 'shopifyAccessToken', 'apiKey', 'apiSecret']
    });
    
    if (!tenant) {
      return res.status(404).json({ message: 'Tenant not found' });
    }
    
    res.json({
      shopifyDomain: tenant.shopifyDomain,
      shopifyAccessToken: tenant.shopifyAccessToken,
      apiKey: tenant.apiKey,
      apiSecret: tenant.apiSecret
    });
  } catch (error) {
    console.error('Error fetching Shopify settings:', error);
    res.status(500).json({ message: error.message });
  }
});

/**
 * @route PUT /api/settings/shopify
 * @desc Update Shopify settings for the tenant
 * @access Private
 */
router.put('/shopify', ensureTenantIsolation, async (req, res) => {
  try {
    const tenantId = req.user.tenantId;
    const { shopifyDomain, shopifyAccessToken, apiKey, apiSecret } = req.body;
    
    if (!shopifyDomain) {
      return res.status(400).json({ message: 'Shopify domain is required' });
    }
    
    const tenant = await Tenant.findByPk(tenantId);
    
    if (!tenant) {
      return res.status(404).json({ message: 'Tenant not found' });
    }
    
    // Update tenant settings
    await tenant.update({
      shopifyDomain,
      shopifyAccessToken: shopifyAccessToken || tenant.shopifyAccessToken,
      apiKey: apiKey || tenant.apiKey,
      apiSecret: apiSecret || tenant.apiSecret
    });
    
    res.json({ 
      message: 'Shopify settings updated successfully',
      settings: {
        shopifyDomain: tenant.shopifyDomain,
        shopifyAccessToken: tenant.shopifyAccessToken,
        apiKey: tenant.apiKey,
        apiSecret: tenant.apiSecret
      }
    });
  } catch (error) {
    console.error('Error updating Shopify settings:', error);
    res.status(500).json({ message: error.message });
  }
});

/**
 * @route POST /api/settings/test-connection
 * @desc Test Shopify API connection with current settings
 * @access Private
 */
router.post('/test-connection', ensureTenantIsolation, async (req, res) => {
  try {
    const tenantId = req.user.tenantId;
    const tenant = await Tenant.findByPk(tenantId);
    
    if (!tenant || !tenant.shopifyDomain || !tenant.shopifyAccessToken) {
      return res.status(400).json({ 
        message: 'Shopify domain and access token are required for testing' 
      });
    }
    
    // Test connection by fetching basic shop info
    const Shopify = require('shopify-api-node');
    const shopify = new Shopify({
      shopName: tenant.shopifyDomain,
      accessToken: tenant.shopifyAccessToken,
      apiVersion: '2023-10'
    });
    
    const shopInfo = await shopify.shop.get();
    
    res.json({
      success: true,
      message: 'Connection successful',
      shop: {
        name: shopInfo.name,
        domain: shopInfo.domain,
        email: shopInfo.email
      }
    });
  } catch (error) {
    console.error('Shopify connection test failed:', error);
    
    if (error.statusCode === 401 || error.statusCode === 403) {
      res.status(400).json({
        success: false,
        message: 'Authentication failed. Please check your access token and domain.',
        error: error.message
      });
    } else {
      res.status(400).json({
        success: false,
        message: 'Connection failed. Please check your settings.',
        error: error.message
      });
    }
  }
});

module.exports = router;