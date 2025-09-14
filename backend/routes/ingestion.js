const express = require('express');
const dataIngestionService = require('../services/dataIngestion');
const { authenticate, ensureTenantIsolation } = require('../middleware/auth');

const router = express.Router();

// Apply authentication middleware to all routes
router.use(authenticate);

/**
 * @route POST /api/ingestion/customers
 * @desc Ingest customers from Shopify
 * @access Private
 */
router.post('/customers', ensureTenantIsolation, async (req, res) => {
  try {
    const tenantId = req.user.tenantId;
    const result = await dataIngestionService.ingestCustomers(tenantId);
    res.json(result);
  } catch (error) {
    console.error('Customer ingestion error:', error);
    res.status(500).json({ message: error.message });
  }
});

/**
 * @route POST /api/ingestion/products
 * @desc Ingest products from Shopify
 * @access Private
 */
router.post('/products', ensureTenantIsolation, async (req, res) => {
  try {
    const tenantId = req.user.tenantId;
    const result = await dataIngestionService.ingestProducts(tenantId);
    res.json(result);
  } catch (error) {
    console.error('Product ingestion error:', error);
    res.status(500).json({ message: error.message });
  }
});

/**
 * @route POST /api/ingestion/orders
 * @desc Ingest orders from Shopify
 * @access Private
 */
router.post('/orders', ensureTenantIsolation, async (req, res) => {
  try {
    const tenantId = req.user.tenantId;
    const result = await dataIngestionService.ingestOrders(tenantId);
    res.json(result);
  } catch (error) {
    console.error('Order ingestion error:', error);
    res.status(500).json({ message: error.message });
  }
});

/**
 * @route POST /api/ingestion/abandoned-carts
 * @desc Ingest abandoned carts from Shopify
 * @access Private
 */
router.post('/abandoned-carts', ensureTenantIsolation, async (req, res) => {
  try {
    const tenantId = req.user.tenantId;
    const result = await dataIngestionService.ingestAbandonedCheckouts(tenantId);
    res.json(result);
  } catch (error) {
    console.error('Abandoned cart ingestion error:', error);
    res.status(500).json({ message: error.message });
  }
});

/**
 * @route POST /api/ingestion/all
 * @desc Ingest all data from Shopify
 * @access Private
 */
router.post('/all', ensureTenantIsolation, async (req, res) => {
  try {
    const tenantId = req.user.tenantId;
    const result = await dataIngestionService.ingestAllData(tenantId);
    res.json(result);
  } catch (error) {
    console.error('Data ingestion error:', error);
    res.status(500).json({ message: error.message });
  }
});

/**
 * @route POST /api/ingestion/webhook
 * @desc Handle Shopify webhooks
 * @access Public (secured by Shopify HMAC verification)
 */
router.post('/webhook', async (req, res) => {
  try {
    // TODO: Implement Shopify webhook verification
    // For now, we'll just log the webhook and return success
    console.log('Received webhook:', req.body);
    res.status(200).send('OK');
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;