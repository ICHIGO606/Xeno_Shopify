const express = require('express');
const { Op } = require('sequelize');
const { sequelize, Customer, Order, Product, OrderItem, Event } = require('../models');
const { authenticate, ensureTenantIsolation } = require('../middleware/auth');

const router = express.Router();

// Apply authentication middleware to all routes
router.use(authenticate);
router.use(ensureTenantIsolation);

/**
 * @route GET /api/analytics/summary
 * @desc Get summary statistics
 * @access Private
 */
router.get('/summary', async (req, res) => {
  try {
    const tenantId = req.user.tenantId;
    
    // Get total customers
    const totalCustomers = await Customer.count({
      where: { tenantId },
    });
    
    // Get total orders
    const totalOrders = await Order.count({
      where: { tenantId },
    });
    
    // Get total revenue
    const totalRevenue = await Order.sum('totalPrice', {
      where: { tenantId },
    });
    
    // Get total products
    const totalProducts = await Product.count({
      where: { tenantId },
    });
    
    // Get abandoned cart count
    const abandonedCarts = await Event.count({
      where: { 
        tenantId,
        eventType: 'cart_abandoned',
      },
    });
    
    res.json({
      totalCustomers,
      totalOrders,
      totalRevenue: totalRevenue || 0,
      totalProducts,
      abandonedCarts,
    });
  } catch (error) {
    console.error('Analytics summary error:', error);
    res.status(500).json({ message: error.message });
  }
});

/**
 * @route GET /api/analytics/orders
 * @desc Get orders by date range
 * @access Private
 */
router.get('/orders', async (req, res) => {
  try {
    const tenantId = req.user.tenantId;
    const { startDate, endDate } = req.query;
    
    let whereClause = { tenantId };
    
    // Add date range filter if provided
    if (startDate && endDate) {
      whereClause.orderDate = {
        [Op.between]: [new Date(startDate), new Date(endDate)],
      };
    } else if (startDate) {
      whereClause.orderDate = {
        [Op.gte]: new Date(startDate),
      };
    } else if (endDate) {
      whereClause.orderDate = {
        [Op.lte]: new Date(endDate),
      };
    }
    
    // Get orders
    const orders = await Order.findAll({
      where: whereClause,
      include: [
        {
          model: Customer,
          attributes: ['id', 'email', 'firstName', 'lastName'],
        },
      ],
      order: [['orderDate', 'DESC']],
    });
    
    res.json(orders);
  } catch (error) {
    console.error('Orders analytics error:', error);
    res.status(500).json({ message: error.message });
  }
});

/**
 * @route GET /api/analytics/top-customers
 * @desc Get top customers by spend
 * @access Private
 */
router.get('/top-customers', async (req, res) => {
  try {
    const tenantId = req.user.tenantId;
    const limit = parseInt(req.query.limit) || 5;
    
    // Get top customers
    const topCustomers = await Customer.findAll({
      where: { tenantId },
      order: [['totalSpent', 'DESC']],
      limit,
    });
    
    res.json(topCustomers);
  } catch (error) {
    console.error('Top customers analytics error:', error);
    res.status(500).json({ message: error.message });
  }
});

/**
 * @route GET /api/analytics/revenue-by-date
 * @desc Get revenue by date
 * @access Private
 */
router.get('/revenue-by-date', async (req, res) => {
  try {
    const tenantId = req.user.tenantId;
    const { startDate, endDate } = req.query;
    
    let whereClause = { tenantId };
    
    // Add date range filter if provided
    if (startDate && endDate) {
      whereClause.orderDate = {
        [Op.between]: [new Date(startDate), new Date(endDate)],
      };
    } else if (startDate) {
      whereClause.orderDate = {
        [Op.gte]: new Date(startDate),
      };
    } else if (endDate) {
      whereClause.orderDate = {
        [Op.lte]: new Date(endDate),
      };
    }
    
    // Get orders grouped by date
    const orders = await Order.findAll({
      where: whereClause,
      attributes: [
        [sequelize.fn('DATE', sequelize.col('orderDate')), 'date'],
        [sequelize.fn('SUM', sequelize.col('totalPrice')), 'revenue'],
        [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
      ],
      group: [sequelize.fn('DATE', sequelize.col('orderDate'))],
      order: [[sequelize.fn('DATE', sequelize.col('orderDate')), 'ASC']],
    });
    
    res.json(orders);
  } catch (error) {
    console.error('Revenue by date analytics error:', error);
    res.status(500).json({ message: error.message });
  }
});

/**
 * @route GET /api/analytics/product-performance
 * @desc Get product performance metrics
 * @access Private
 */
router.get('/product-performance', async (req, res) => {
  try {
    const tenantId = req.user.tenantId;
    
    // Get product performance
    const productPerformance = await Product.findAll({
      where: { tenantId },
      attributes: [
        'id',
        'title',
        'price',
        [sequelize.literal('(SELECT COUNT(*) FROM OrderItems WHERE OrderItems.productId = Product.id)'), 'orderCount'],
        [sequelize.literal('(SELECT SUM(OrderItems.quantity) FROM OrderItems WHERE OrderItems.productId = Product.id)'), 'unitsSold'],
        [sequelize.literal('(SELECT SUM(OrderItems.totalPrice) FROM OrderItems WHERE OrderItems.productId = Product.id)'), 'revenue'],
      ],
      order: [[sequelize.literal('revenue'), 'DESC']],
      limit: 10,
    });
    
    res.json(productPerformance);
  } catch (error) {
    console.error('Product performance analytics error:', error);
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;