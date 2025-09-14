const sequelize = require('../config/database');
const Tenant = require('./Tenant');
const User = require('./User');
const Customer = require('./Customer');
const Product = require('./Product');
const Order = require('./Order');
const OrderItem = require('./OrderItem');
const Event = require('./Event');

// All associations are defined in their respective model files

// Function to sync all models with the database
const syncDatabase = async (force = false) => {
  try {
    await sequelize.sync({ force });
    console.log('Database synchronized successfully');
    return true;
  } catch (error) {
    console.error('Error synchronizing database:', error);
    return false;
  }
};

module.exports = {
  sequelize,
  Tenant,
  User,
  Customer,
  Product,
  Order,
  OrderItem,
  Event,
  syncDatabase,
};