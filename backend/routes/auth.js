const express = require('express');
const authService = require('../services/auth');
const { authenticate, isAdmin } = require('../middleware/auth');

const router = express.Router();

/**
 * @route POST /api/auth/register
 * @desc Register a new user
 * @access Public
 */
router.post('/register', async (req, res) => {
  try {
    const { email, password, name, tenantId } = req.body;
    
    if (!email || !password || !name || !tenantId) {
      return res.status(400).json({ message: 'All fields are required' });
    }
    
    const user = await authService.registerUser({
      email,
      password,
      name,
      tenantId,
    });
    
    res.status(201).json(user);
  } catch (error) {
    console.error('Register error:', error);
    res.status(400).json({ message: error.message });
  }
});

/**
 * @route POST /api/auth/login
 * @desc Login a user
 * @access Public
 */
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }
    
    const result = await authService.loginUser(email, password);
    res.json(result);
  } catch (error) {
    console.error('Login error:', error);
    res.status(401).json({ message: error.message });
  }
});

/**
 * @route GET /api/auth/me
 * @desc Get current user info
 * @access Private
 */
router.get('/me', authenticate, (req, res) => {
  res.json(req.user);
});

/**
 * @route POST /api/auth/tenant
 * @desc Create a new tenant
 * @access Private/Admin
 */
router.post('/tenant', authenticate, isAdmin, async (req, res) => {
  try {
    const { name, shopifyDomain, shopifyAccessToken, apiKey, apiSecret } = req.body;
    
    if (!name || !shopifyDomain) {
      return res.status(400).json({ message: 'Name and Shopify domain are required' });
    }
    
    const tenant = await authService.createTenant({
      name,
      shopifyDomain,
      shopifyAccessToken,
      apiKey,
      apiSecret,
    });
    
    res.status(201).json(tenant);
  } catch (error) {
    console.error('Create tenant error:', error);
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;