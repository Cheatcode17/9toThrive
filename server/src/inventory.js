const prisma = require('./db');
const { sendInventoryAlert } = require('./email');

const ADMIN_EMAIL = process.env.VITE_ADMIN_EMAIL || 'admin@example.com';
const DEFAULT_MIN_THRESHOLD = 5;

/**
 * Check if a product is in low stock state
 */
async function isLowStock(productId) {
  if (!prisma) return false;
  try {
    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) return false;
    const threshold = product.minStockThreshold || DEFAULT_MIN_THRESHOLD;
    return product.stock !== null && product.stock > 0 && product.stock <= threshold;
  } catch (e) {
    console.error('Error checking low stock:', e);
    return false;
  }
}

/**
 * Check if a product is out of stock
 */
async function isOutOfStock(productId) {
  if (!prisma) return false;
  try {
    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) return false;
    return product.stock !== null && product.stock <= 0;
  } catch (e) {
    console.error('Error checking out of stock:', e);
    return false;
  }
}

/**
 * Decrement product stock after order is placed
 */
async function decrementStock(productId, quantity = 1) {
  if (!prisma) return null;
  try {
    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) {
      console.warn(`Product not found: ${productId}`);
      return null;
    }

    const newStock = Math.max(0, (product.stock || 0) - quantity);
    const updated = await prisma.product.update({
      where: { id: productId },
      data: { stock: newStock }
    });

    console.log(`Stock updated for ${product.name}: ${product.stock} -> ${newStock}`);

    // Check if we need to trigger an alert
    await checkAndCreateAlert(updated);

    return updated;
  } catch (e) {
    console.error('Error decrementing stock:', e);
    return null;
  }
}

/**
 * Increment product stock (e.g., for returns or manual adjustments)
 */
async function incrementStock(productId, quantity = 1) {
  if (!prisma) return null;
  try {
    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) {
      console.warn(`Product not found: ${productId}`);
      return null;
    }

    const newStock = (product.stock || 0) + quantity;
    const updated = await prisma.product.update({
      where: { id: productId },
      data: { stock: newStock }
    });

    console.log(`Stock restored for ${product.name}: ${product.stock} -> ${newStock}`);

    // If product was out of stock and now has stock, create a back-in-stock alert
    if ((product.stock || 0) <= 0 && newStock > 0) {
      await createAlert(productId, 'back_in_stock', 'info', product.name);
    }

    return updated;
  } catch (e) {
    console.error('Error incrementing stock:', e);
    return null;
  }
}

/**
 * Create an inventory alert
 */
async function createAlert(productId, type = 'low_stock', severity = 'warning', productName = null) {
  if (!prisma) return null;
  try {
    const product = productName ? null : await prisma.product.findUnique({ where: { id: productId } });
    const name = productName || product?.name || 'Unknown Product';

    // Check if alert already exists and is unresolved
    const existing = await prisma.inventoryAlert.findFirst({
      where: { productId, type, resolved: false }
    });

    if (existing) {
      console.log(`Alert already exists for ${name} (${type})`);
      return existing;
    }

    const alert = await prisma.inventoryAlert.create({
      data: { productId, type, severity, resolved: false }
    });

    console.log(`Created ${type} alert for product: ${name}`);

    // Send email notification to admin
    await sendInventoryAlert({
      email: ADMIN_EMAIL,
      productName: name,
      alertType: type,
      severity,
      stock: product?.stock
    }).catch(err => console.error('Alert email send failed (non-blocking):', err));

    return alert;
  } catch (e) {
    console.error('Error creating inventory alert:', e);
    return null;
  }
}

/**
 * Check product status and create alert if needed
 */
async function checkAndCreateAlert(product) {
  if (!prisma) return null;
  try {
    const threshold = product.minStockThreshold || DEFAULT_MIN_THRESHOLD;

    // Out of stock
    if (product.stock <= 0) {
      return await createAlert(product.id, 'out_of_stock', 'critical', product.name);
    }

    // Low stock
    if (product.stock <= threshold) {
      return await createAlert(product.id, 'low_stock', 'warning', product.name);
    }

    return null;
  } catch (e) {
    console.error('Error checking and creating alert:', e);
    return null;
  }
}

/**
 * Resolve an alert (mark as resolved)
 */
async function resolveAlert(alertId) {
  if (!prisma) return null;
  try {
    const alert = await prisma.inventoryAlert.update({
      where: { id: alertId },
      data: { resolved: true, resolvedAt: new Date() }
    });
    console.log(`Resolved inventory alert: ${alertId}`);
    return alert;
  } catch (e) {
    console.error('Error resolving alert:', e);
    return null;
  }
}

/**
 * Get all active (unresolved) inventory alerts
 */
async function getActiveAlerts() {
  if (!prisma) return [];
  try {
    const alerts = await prisma.inventoryAlert.findMany({
      where: { resolved: false },
      include: { product: true },
      orderBy: { createdAt: 'desc' }
    });
    return alerts;
  } catch (e) {
    console.error('Error fetching active alerts:', e);
    return [];
  }
}

/**
 * Get inventory status for dashboard
 */
async function getInventoryStatus() {
  if (!prisma) return null;
  try {
    const products = await prisma.product.findMany({ include: { inventoryAlerts: true } });
    
    const status = {
      total: products.length,
      inStock: products.filter(p => (p.stock || 0) > 0).length,
      lowStock: products.filter(p => {
        const threshold = p.minStockThreshold || DEFAULT_MIN_THRESHOLD;
        return (p.stock || 0) > 0 && (p.stock || 0) <= threshold;
      }).length,
      outOfStock: products.filter(p => (p.stock || 0) <= 0).length,
      activeAlerts: await getActiveAlerts()
    };

    return status;
  } catch (e) {
    console.error('Error fetching inventory status:', e);
    return null;
  }
}

module.exports = {
  isLowStock,
  isOutOfStock,
  decrementStock,
  incrementStock,
  createAlert,
  checkAndCreateAlert,
  resolveAlert,
  getActiveAlerts,
  getInventoryStatus
};
