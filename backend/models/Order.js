const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Tenant = require('./Tenant');
const Customer = require('./Customer');

const Order = sequelize.define('Order', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  shopifyId: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  orderNumber: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  email: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  totalPrice: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  subtotalPrice: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
  },
  totalTax: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
  },
  totalDiscounts: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
  },
  currency: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  financialStatus: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  fulfillmentStatus: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  orderDate: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  metadata: {
    type: DataTypes.JSON,
    allowNull: true,
  },
  customerId: {
    type: DataTypes.INTEGER,
    references: {
      model: Customer,
      key: 'id',
    },
    allowNull: true,
  },
  tenantId: {
    type: DataTypes.INTEGER,
    references: {
      model: Tenant,
      key: 'id',
    },
    allowNull: false,
  },
}, {
  timestamps: true,
  indexes: [
    {
      unique: true,
      fields: ['shopifyId', 'tenantId'],
    },
  ],
});

// Define associations
Order.belongsTo(Tenant, { foreignKey: 'tenantId' });
Tenant.hasMany(Order, { foreignKey: 'tenantId' });

Order.belongsTo(Customer, { foreignKey: 'customerId' });
Customer.hasMany(Order, { foreignKey: 'customerId' });

module.exports = Order;