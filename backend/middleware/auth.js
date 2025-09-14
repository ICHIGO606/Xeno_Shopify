const jwt = require('jsonwebtoken');
const { User, Tenant } = require('../models');

/**
 * Middleware to authenticate JWT token
 */
const authenticate = async (req, res, next) => {
  try {
    // Get token from header
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    
    const token = authHeader.split(' ')[1];
    
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Find user
    const user = await User.findByPk(decoded.userId);
    if (!user) {
      return res.status(401).json({ message: 'Invalid token' });
    }
    
    // Attach user and tenant info to request
    req.user = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      tenantId: user.tenantId,
    };
    
    next();
  } catch (error) {
    console.error('Authentication error:', error);
    return res.status(401).json({ message: 'Invalid token' });
  }
};

/**
 * Middleware to check if user is an admin
 */
const isAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }
  
  next();
};

/**
 * Middleware to ensure tenant isolation
 * This ensures a user can only access data from their own tenant
 */
const ensureTenantIsolation = (req, res, next) => {
  // If tenantId is specified in the request, ensure it matches the user's tenant
  if (req.params.tenantId && parseInt(req.params.tenantId) !== req.user.tenantId) {
    return res.status(403).json({ message: 'Access denied to this tenant\'s data' });
  }
  
  // If no tenantId is specified, add the user's tenantId to the request
  if (!req.params.tenantId) {
    req.params.tenantId = req.user.tenantId;
  }
  
  next();
};

module.exports = {
  authenticate,
  isAdmin,
  ensureTenantIsolation,
};