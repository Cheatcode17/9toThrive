const express = require('express');
const auth = require('./auth');
const {
  isLowStock,
  isOutOfStock,
  decrementStock,
  incrementStock,
  createAlert,
  resolveAlert,
  getActiveAlerts,
  getInventoryStatus
} = require('./inventory');

const router = express.Router();

/**
 * GET /api/inventory/status
 * Get overall inventory status (dashboard view)
 */
router.get('/status', auth.requireAuth, async (req, res) => {
  try {
    const status = await getInventoryStatus();
    if (!status) {
      return res.status(503).json({ error: 'Inventory system not available' });
    }
    res.json(status);
  } catch (e) {
    console.error('Error fetching inventory status:', e);
    res.status(500).json({ error: 'Failed to fetch inventory status' });
  }
});

/**
 * GET /api/inventory/alerts
 * Get all active (unresolved) inventory alerts
 */
router.get('/alerts', auth.requireAuth, async (req, res) => {
  try {
    const alerts = await getActiveAlerts();
    res.json({ alerts });
  } catch (e) {
    console.error('Error fetching alerts:', e);
    res.status(500).json({ error: 'Failed to fetch alerts' });
  }
});

/**
 * GET /api/inventory/product/:productId
 * Check stock status for a specific product
 */
router.get('/product/:productId', async (req, res) => {
  try {
    const { productId } = req.params;
    const lowStock = await isLowStock(productId);
    const outOfStock = await isOutOfStock(productId);
    
    res.json({
      productId,
      lowStock,
      outOfStock,
      status: outOfStock ? 'out_of_stock' : lowStock ? 'low_stock' : 'in_stock'
    });
  } catch (e) {
    console.error('Error checking product inventory:', e);
    res.status(500).json({ error: 'Failed to check inventory' });
  }
});

/**
 * POST /api/inventory/alert/resolve/:alertId
 * Mark an inventory alert as resolved
 */
router.post('/alert/resolve/:alertId', auth.requireAuth, async (req, res) => {
  try {
    const { alertId } = req.params;
    const alert = await resolveAlert(alertId);
    
    if (!alert) {
      return res.status(404).json({ error: 'Alert not found' });
    }

    res.json({ alert, message: 'Alert resolved' });
  } catch (e) {
    console.error('Error resolving alert:', e);
    res.status(500).json({ error: 'Failed to resolve alert' });
  }
});

/**
 * POST /api/inventory/product/:productId/decrement
 * Manually decrement stock (admin only)
 */
router.post('/product/:productId/decrement', auth.requireAuth, async (req, res) => {
  try {
    const { productId } = req.params;
    const { quantity = 1 } = req.body || {};

    if (quantity < 1) {
      return res.status(400).json({ error: 'Quantity must be at least 1' });
    }

    const updated = await decrementStock(productId, quantity);
    
    if (!updated) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json({
      product: updated,
      message: `Stock decremented by ${quantity}`
    });
  } catch (e) {
    console.error('Error decrementing stock:', e);
    res.status(500).json({ error: 'Failed to decrement stock' });
  }
});

/**
 * POST /api/inventory/product/:productId/increment
 * Manually increment stock (admin only) - for returns or adjustments
 */
router.post('/product/:productId/increment', auth.requireAuth, async (req, res) => {
  try {
    const { productId } = req.params;
    const { quantity = 1 } = req.body || {};

    if (quantity < 1) {
      return res.status(400).json({ error: 'Quantity must be at least 1' });
    }

    const updated = await incrementStock(productId, quantity);
    
    if (!updated) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json({
      product: updated,
      message: `Stock incremented by ${quantity}`
    });
  } catch (e) {
    console.error('Error incrementing stock:', e);
    res.status(500).json({ error: 'Failed to increment stock' });
  }
});

module.exports = router;
