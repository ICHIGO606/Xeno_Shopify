const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { User, Tenant } = require('../models');

/**
 * Register a new user
 * @param {Object} userData - User data including email, password, name, and tenantId
 * @returns {Promise<Object>} - Created user object (without password)
 */
async function registerUser(userData) {
  try {
    // Check if user already exists
    const existingUser = await User.findOne({ where: { email: userData.email } });
    if (existingUser) {
      throw new Error('User with this email already exists');
    }
    
    // Check if tenant exists
    const tenant = await Tenant.findByPk(userData.tenantId);
    if (!tenant) {
      throw new Error('Invalid tenant ID');
    }
    
    // Hash password
    const hashedPassword = await bcrypt.hash(userData.password, 10);
    
    // Create user
    const user = await User.create({
      email: userData.email,
      password: hashedPassword,
      name: userData.name,
      role: userData.role || 'user',
      tenantId: userData.tenantId,
    });
    
    // Return user without password
    const { password, ...userWithoutPassword } = user.get({ plain: true });
    return userWithoutPassword;
  } catch (error) {
    console.error('Error registering user:', error);
    throw error;
  }
}

/**
 * Login a user
 * @param {string} email - User email
 * @param {string} password - User password
 * @returns {Promise<Object>} - User data and JWT token
 */
async function loginUser(email, password) {
  try {
    // Find user
    const user = await User.findOne({ 
      where: { email },
      include: [{ model: Tenant }]
    });
    
    if (!user) {
      throw new Error('Invalid email or password');
    }
    
    // Check password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new Error('Invalid email or password');
    }
    
    // Generate JWT token
    const token = jwt.sign(
      { 
        userId: user.id, 
        email: user.email,
        role: user.role,
        tenantId: user.tenantId,
      },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );
    
    // Return user data and token
    const { password: _, ...userWithoutPassword } = user.get({ plain: true });
    return {
      user: userWithoutPassword,
      token,
    };
  } catch (error) {
    console.error('Error logging in user:', error);
    throw error;
  }
}

/**
 * Verify JWT token and get user data
 * @param {string} token - JWT token
 * @returns {Promise<Object>} - Decoded token data
 */
async function verifyToken(token) {
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return decoded;
  } catch (error) {
    console.error('Error verifying token:', error);
    throw new Error('Invalid token');
  }
}

/**
 * Create a new tenant
 * @param {Object} tenantData - Tenant data
 * @returns {Promise<Object>} - Created tenant
 */
async function createTenant(tenantData) {
  try {
    // Check if tenant with this domain already exists
    const existingTenant = await Tenant.findOne({
      where: { shopifyDomain: tenantData.shopifyDomain }
    });
    
    if (existingTenant) {
      throw new Error('Tenant with this Shopify domain already exists');
    }
    
    // Create tenant
    const tenant = await Tenant.create(tenantData);
    return tenant;
  } catch (error) {
    console.error('Error creating tenant:', error);
    throw error;
  }
}

module.exports = {
  registerUser,
  loginUser,
  verifyToken,
  createTenant,
};