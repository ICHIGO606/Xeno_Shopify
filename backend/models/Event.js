const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Tenant = require('./Tenant');
const Customer = require('./Customer');

const Event = sequelize.define('Event', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  eventType: {
    type: DataTypes.ENUM('cart_abandoned', 'checkout_started', 'product_viewed', 'custom'),
    allowNull: false,
  },
  shopifyId: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  eventDate: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
  },
  value: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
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
});

// Define associations
Event.belongsTo(Tenant, { foreignKey: 'tenantId' });
Tenant.hasMany(Event, { foreignKey: 'tenantId' });

Event.belongsTo(Customer, { foreignKey: 'customerId' });
Customer.hasMany(Event, { foreignKey: 'customerId' });

module.exports = Event;