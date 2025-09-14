const { Customer, Product, Order, OrderItem, Event } = require('../models');
const shopifyUtils = require('../utils/shopify');

/**
 * Ingest customers from Shopify for a specific tenant
 * @param {number} tenantId - The ID of the tenant
 * @returns {Promise<Object>} - Results of the ingestion
 */
async function ingestCustomers(tenantId) {
  try {
    const customers = await shopifyUtils.fetchCustomers(tenantId);
    let created = 0;
    let updated = 0;
    
    for (const shopifyCustomer of customers) {
      const [customer, isNew] = await Customer.findOrCreate({
        where: { shopifyId: shopifyCustomer.id.toString(), tenantId },
        defaults: {
          email: shopifyCustomer.email,
          firstName: shopifyCustomer.first_name,
          lastName: shopifyCustomer.last_name,
          phone: shopifyCustomer.phone,
          ordersCount: shopifyCustomer.orders_count,
          totalSpent: shopifyCustomer.total_spent,
          metadata: JSON.stringify(shopifyCustomer),
          tenantId,
        },
      });
      
      if (!isNew) {
        // Update existing customer
        await customer.update({
          email: shopifyCustomer.email,
          firstName: shopifyCustomer.first_name,
          lastName: shopifyCustomer.last_name,
          phone: shopifyCustomer.phone,
          ordersCount: shopifyCustomer.orders_count,
          totalSpent: shopifyCustomer.total_spent,
          metadata: JSON.stringify(shopifyCustomer),
        });
        updated++;
      } else {
        created++;
      }
    }
    
    return { created, updated, total: customers.length };
  } catch (error) {
    console.error('Error ingesting customers:', error);
    throw error;
  }
}

/**
 * Ingest products from Shopify for a specific tenant
 * @param {number} tenantId - The ID of the tenant
 * @returns {Promise<Object>} - Results of the ingestion
 */
async function ingestProducts(tenantId) {
  try {
    const products = await shopifyUtils.fetchProducts(tenantId);
    let created = 0;
    let updated = 0;
    
    for (const shopifyProduct of products) {
      // Get the first variant for price information
      const variant = shopifyProduct.variants[0] || {};
      const image = shopifyProduct.images[0] || {};
      
      const [product, isNew] = await Product.findOrCreate({
        where: { shopifyId: shopifyProduct.id.toString(), tenantId },
        defaults: {
          title: shopifyProduct.title,
          description: shopifyProduct.body_html,
          productType: shopifyProduct.product_type,
          vendor: shopifyProduct.vendor,
          price: variant.price || 0,
          compareAtPrice: variant.compare_at_price || null,
          imageUrl: image.src || null,
          inventoryQuantity: variant.inventory_quantity || 0,
          tags: shopifyProduct.tags,
          metadata: JSON.stringify(shopifyProduct),
          tenantId,
        },
      });
      
      if (!isNew) {
        // Update existing product
        await product.update({
          title: shopifyProduct.title,
          description: shopifyProduct.body_html,
          productType: shopifyProduct.product_type,
          vendor: shopifyProduct.vendor,
          price: variant.price || 0,
          compareAtPrice: variant.compare_at_price || null,
          imageUrl: image.src || null,
          inventoryQuantity: variant.inventory_quantity || 0,
          tags: shopifyProduct.tags,
          metadata: JSON.stringify(shopifyProduct),
        });
        updated++;
      } else {
        created++;
      }
    }
    
    return { created, updated, total: products.length };
  } catch (error) {
    console.error('Error ingesting products:', error);
    throw error;
  }
}

/**
 * Ingest orders from Shopify for a specific tenant
 * @param {number} tenantId - The ID of the tenant
 * @returns {Promise<Object>} - Results of the ingestion
 */
async function ingestOrders(tenantId) {
  try {
    const orders = await shopifyUtils.fetchOrders(tenantId);
    let created = 0;
    let updated = 0;
    
    for (const shopifyOrder of orders) {
      // Find or create customer for this order
      let customerId = null;
      if (shopifyOrder.customer) {
        const [customer] = await Customer.findOrCreate({
          where: { shopifyId: shopifyOrder.customer.id.toString(), tenantId },
          defaults: {
            email: shopifyOrder.customer.email,
            firstName: shopifyOrder.customer.first_name,
            lastName: shopifyOrder.customer.last_name,
            tenantId,
          },
        });
        customerId = customer.id;
      }
      
      // Create or update order
      const [order, isNew] = await Order.findOrCreate({
        where: { shopifyId: shopifyOrder.id.toString(), tenantId },
        defaults: {
          orderNumber: shopifyOrder.name,
          email: shopifyOrder.email,
          totalPrice: shopifyOrder.total_price,
          subtotalPrice: shopifyOrder.subtotal_price,
          totalTax: shopifyOrder.total_tax,
          totalDiscounts: shopifyOrder.total_discounts,
          currency: shopifyOrder.currency,
          financialStatus: shopifyOrder.financial_status,
          fulfillmentStatus: shopifyOrder.fulfillment_status,
          orderDate: new Date(shopifyOrder.created_at),
          metadata: JSON.stringify(shopifyOrder),
          customerId,
          tenantId,
        },
      });
      
      if (!isNew) {
        // Update existing order
        await order.update({
          orderNumber: shopifyOrder.name,
          email: shopifyOrder.email,
          totalPrice: shopifyOrder.total_price,
          subtotalPrice: shopifyOrder.subtotal_price,
          totalTax: shopifyOrder.total_tax,
          totalDiscounts: shopifyOrder.total_discounts,
          currency: shopifyOrder.currency,
          financialStatus: shopifyOrder.financial_status,
          fulfillmentStatus: shopifyOrder.fulfillment_status,
          orderDate: new Date(shopifyOrder.created_at),
          metadata: JSON.stringify(shopifyOrder),
          customerId,
        });
        updated++;
      } else {
        created++;
      }
      
      // Process line items
      if (shopifyOrder.line_items && shopifyOrder.line_items.length > 0) {
        for (const lineItem of shopifyOrder.line_items) {
          // Find product if it exists
          let productId = null;
          if (lineItem.product_id) {
            const product = await Product.findOne({
              where: { shopifyId: lineItem.product_id.toString(), tenantId },
            });
            if (product) {
              productId = product.id;
            }
          }
          
          // Create order item
          await OrderItem.findOrCreate({
            where: { shopifyLineItemId: lineItem.id.toString(), orderId: order.id },
            defaults: {
              title: lineItem.title,
              quantity: lineItem.quantity,
              price: lineItem.price,
              totalPrice: lineItem.price * lineItem.quantity,
              sku: lineItem.sku,
              variantTitle: lineItem.variant_title,
              metadata: JSON.stringify(lineItem),
              orderId: order.id,
              productId,
            },
          });
        }
      }
      
      // Update customer's last order date and orders count if needed
      if (customerId) {
        const customer = await Customer.findByPk(customerId);
        if (customer) {
          const customerOrders = await Order.count({ where: { customerId } });
          const totalSpent = await Order.sum('totalPrice', { where: { customerId } });
          
          await customer.update({
            ordersCount: customerOrders,
            totalSpent: totalSpent || 0,
            lastOrderDate: new Date(shopifyOrder.created_at),
          });
        }
      }
    }
    
    return { created, updated, total: orders.length };
  } catch (error) {
    console.error('Error ingesting orders:', error);
    throw error;
  }
}

/**
 * Ingest abandoned checkouts as events from Shopify for a specific tenant
 * @param {number} tenantId - The ID of the tenant
 * @returns {Promise<Object>} - Results of the ingestion
 */
async function ingestAbandonedCheckouts(tenantId) {
  try {
    const checkouts = await shopifyUtils.fetchAbandonedCheckouts(tenantId);
    let created = 0;
    
    for (const checkout of checkouts) {
      // Find customer if exists
      let customerId = null;
      if (checkout.customer) {
        const customer = await Customer.findOne({
          where: { shopifyId: checkout.customer.id.toString(), tenantId },
        });
        if (customer) {
          customerId = customer.id;
        }
      }
      
      // Create event for abandoned cart
      const [event, isNew] = await Event.findOrCreate({
        where: { 
          shopifyId: checkout.id.toString(), 
          eventType: 'cart_abandoned',
          tenantId 
        },
        defaults: {
          eventType: 'cart_abandoned',
          eventDate: new Date(checkout.created_at),
          value: checkout.total_price,
          metadata: JSON.stringify(checkout),
          customerId,
          tenantId,
        },
      });
      
      if (isNew) {
        created++;
      }
    }
    
    return { created, total: checkouts.length };
  } catch (error) {
    console.error('Error ingesting abandoned checkouts:', error);
    throw error;
  }
}

/**
 * Ingest all data from Shopify for a specific tenant
 * @param {number} tenantId - The ID of the tenant
 * @returns {Promise<Object>} - Results of the ingestion
 */
async function ingestAllData(tenantId) {
  try {
    const customers = await ingestCustomers(tenantId);
    const products = await ingestProducts(tenantId);
    const orders = await ingestOrders(tenantId);
    const abandonedCarts = await ingestAbandonedCheckouts(tenantId);
    
    return {
      customers,
      products,
      orders,
      abandonedCarts,
    };
  } catch (error) {
    console.error('Error ingesting all data:', error);
    throw error;
  }
}

module.exports = {
  ingestCustomers,
  ingestProducts,
  ingestOrders,
  ingestAbandonedCheckouts,
  ingestAllData,
};