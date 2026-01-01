const express = require('express');
const fs = require('fs');
const path = require('path');
const jwt = require('jsonwebtoken');
const { randomUUID } = require('crypto');
const prisma = require('./db');
const auth = require('./auth');
const { sendOrderConfirmation } = require('./email');
const { decrementStock } = require('./inventory');

const router = express.Router();
const ORDERS_FILE = path.join(__dirname, 'orders.json');
const JWT_SECRET = process.env.JWT_SECRET || 'dev_jwt_secret';

function readOrders() {
  try {
    const raw = fs.readFileSync(ORDERS_FILE, 'utf8');
    return JSON.parse(raw || '[]');
  } catch (e) {
    return [];
  }
}
function writeOrders(list) {
  fs.writeFileSync(ORDERS_FILE, JSON.stringify(list, null, 2));
}

async function getUserIdFromHeader(req) {
  const header = req.headers.authorization;
  if (!header) return null;
  const parts = header.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') return null;
  try {
    const payload = jwt.verify(parts[1], JWT_SECRET);
    return payload.id;
  } catch (e) {
    return null;
  }
}

// Create order (guest or authenticated)
router.post('/', async (req, res) => {
  const { items, total, shipping, contact } = req.body || {};
  if (!items || !Array.isArray(items) || typeof total !== 'number') return res.status(400).json({ error: 'Invalid order payload' });

  const userId = await getUserIdFromHeader(req);
  // generate a stable external reference for customer-facing flows
  const externalId = `ORD-${Date.now().toString(36)}-${Math.floor(Math.random() * 9000 + 1000)}`;

  if (prisma) {
    try {
      const order = await prisma.order.create({
        data: {
          userId: userId || null,
          externalId,
          items: JSON.stringify(items),
          total: total,
          status: 'pending'
        }
      });

      // Decrement stock for each item in the order
      for (const item of items) {
        try {
          await decrementStock(item.productId || item.id, item.quantity || 1);
        } catch (err) {
          console.error(`Failed to decrement stock for product ${item.productId || item.id}:`, err);
          // Continue processing other items even if one fails
        }
      }

      return res.status(201).json({ order });
    } catch (e) {
      console.error('Prisma create order failed:', e);
      // fallthrough to file
    }
  }

  const list = readOrders();
  const order = {
    id: randomUUID(),
    externalId,
    userId: userId || null,
    items,
    total,
    status: 'pending',
    createdAt: new Date().toISOString()
  };
  list.push(order);
  writeOrders(list);

  // Send confirmation email if contact info provided
  if (contact && contact.email) {
    sendOrderConfirmation({
      email: contact.email,
      orderId: externalId,
      items,
      total,
      name: contact.name
    }).catch(err => console.error('Email send failed (non-blocking):', err));
  }

  res.status(201).json({ order });
});

// Get orders for authenticated user
router.get('/', auth.requireAuth, async (req, res) => {
  const userId = req.user.id;
  if (prisma) {
    try {
      const orders = await prisma.order.findMany({ where: { userId } });
      return res.json({ orders });
    } catch (e) {
      console.error('Prisma fetch orders failed:', e);
    }
  }

  const list = readOrders();
  const my = list.filter(o => o.userId === userId);
  res.json({ orders: my });
});

// Get single order (must own it)
router.get('/:id', auth.requireAuth, async (req, res) => {
  const userId = req.user.id;
  const id = req.params.id;
  if (prisma) {
    try {
      const order = await prisma.order.findUnique({ where: { id } });
      if (!order) return res.status(404).json({ error: 'Not found' });
      if (order.userId !== userId) return res.status(403).json({ error: 'Forbidden' });
      return res.json({ order });
    } catch (e) {
      console.error('Prisma fetch order failed:', e);
    }
  }

  const list = readOrders();
  const order = list.find(o => o.id === id);
  if (!order) return res.status(404).json({ error: 'Not found' });
  if (order.userId !== userId) return res.status(403).json({ error: 'Forbidden' });
  res.json({ order });
});

// Public lookup by externalId (used for external payment redirects)
router.get('/external/:externalId', async (req, res) => {
  const externalId = req.params.externalId;
  if (prisma) {
    try {
      const order = await prisma.order.findUnique({ where: { externalId } });
      if (!order) return res.status(404).json({ error: 'Not found' });
      return res.json({ order });
    } catch (e) {
      console.error('Prisma fetch order by externalId failed:', e);
    }
  }

  const list = readOrders();
  const order = list.find(o => o.externalId === externalId);
  if (!order) return res.status(404).json({ error: 'Not found' });
  res.json({ order });
});

module.exports = router;

// Admin: mark order paid (auth required)
// PUT /api/orders/:id/mark-paid
router.put('/:id/mark-paid', auth.requireAuth, async (req, res) => {
  const id = req.params.id;
  if (prisma) {
    try {
      const updated = await prisma.order.update({ where: { id }, data: { status: 'paid' } });
      return res.json({ order: updated });
    } catch (e) {
      console.error('Prisma mark-paid failed:', e);
      return res.status(500).json({ error: 'Failed to update order' });
    }
  }

  const list = readOrders();
  const idx = list.findIndex(o => o.id === id || o.externalId === id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  list[idx].status = 'paid';
  writeOrders(list);
  res.json({ order: list[idx] });
});
