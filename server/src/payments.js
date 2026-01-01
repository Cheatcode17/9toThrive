const express = require('express');
const router = express.Router();
const { requireAuth } = require('./auth');
const prisma = require('./db');


const { randomUUID } = require('crypto');
const fs = require('fs');
const path = require('path');
const ORDERS_FILE = path.join(__dirname, 'orders.json');

// Payee bank details — configure these via environment variables in production
const PAYEE_ACCOUNT_NAME = process.env.PAYEE_ACCOUNT_NAME || 'Nwafor Chidinma Mercy';
const PAYEE_BANK = process.env.PAYEE_BANK || 'Guaranty trust bank';
const PAYEE_ACCOUNT_NUMBER = process.env.PAYEE_ACCOUNT_NUMBER || '0947435955';
// Dev/admin endpoint configuration
const ENABLE_DEV_ENDPOINTS = process.env.ENABLE_DEV_ENDPOINTS === 'true';
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || '';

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

// POST /api/payments/offline
// Create an order with status 'pending' and return bank payment instructions + reference
router.post('/offline', async (req, res) => {
  try {
    const { items, total, contact } = req.body || {};
    if (!items || !Array.isArray(items) || typeof total !== 'number') return res.status(400).json({ error: 'Invalid order payload' });

    // generate a stable external reference for customer to use in bank transfer
    const externalId = `ORD-${Date.now().toString(36)}-${Math.floor(Math.random() * 9000 + 1000)}`;

    // persist order (DB if available)
    if (prisma) {
      try {
        const order = await prisma.order.create({
          data: {
            externalId,
            items: JSON.stringify(items),
            total,
            status: 'pending',
            // optionally store contact info
            metadata: contact ? JSON.stringify(contact) : null,
          }
        });

        const instructions = {
          accountName: PAYEE_ACCOUNT_NAME,
          bank: PAYEE_BANK,
          accountNumber: PAYEE_ACCOUNT_NUMBER,
          reference: externalId,
          note: 'Please include the reference in your bank transfer description.'
        };

        return res.status(201).json({ order, instructions });
      } catch (e) {
        console.error('Prisma create offline order failed:', e);
        // fallthrough to file fallback
      }
    }

    // file-based fallback
    const list = readOrders();
    const order = {
      id: randomUUID(),
      externalId,
      items,
      total,
      status: 'pending',
      contact: contact || null,
      createdAt: new Date().toISOString(),
    };
    list.push(order);
    writeOrders(list);

    const instructions = {
      accountName: PAYEE_ACCOUNT_NAME,
      bank: PAYEE_BANK,
      accountNumber: PAYEE_ACCOUNT_NUMBER,
      reference: externalId,
      note: 'Please include the reference in your bank transfer description.'
    };

    return res.status(201).json({ order, instructions });
  } catch (e) {
    console.error('Offline payment error:', e);
    res.status(500).json({ error: e.message });
  }
});

// Stripe removed — no external payment provider included by default.

module.exports = router;

// Dev helper: mark an offline order paid by `externalId`.
// POST /api/payments/dev/mark-paid
// Body: { "externalId": "ORD-..." }
// This endpoint is intended for local testing only.
router.post('/dev/mark-paid', async (req, res) => {
  // protect dev endpoint: must enable dev endpoints and provide admin token
  if (!ENABLE_DEV_ENDPOINTS) return res.status(403).json({ error: 'Dev endpoints disabled' });
  const token = req.headers['x-admin-token'] || req.body?.adminToken;
  if (!ADMIN_TOKEN || token !== ADMIN_TOKEN) return res.status(401).json({ error: 'Invalid admin token' });
  try {
    const { externalId } = req.body || {};
    if (!externalId) return res.status(400).json({ error: 'externalId required' });

    if (prisma) {
      try {
        const order = await prisma.order.update({
          where: { externalId },
          data: { status: 'paid', paidAt: new Date() },
        });
        return res.json({ order });
      } catch (e) {
        console.error('Prisma mark-paid failed:', e);
        // fallthrough to file fallback
      }
    }

    // file fallback
    const list = readOrders();
    const idx = list.findIndex((o) => o.externalId === externalId);
    if (idx === -1) return res.status(404).json({ error: 'order not found' });
    list[idx].status = 'paid';
    list[idx].paidAt = new Date().toISOString();
    writeOrders(list);

    return res.json({ order: list[idx] });
  } catch (e) {
    console.error('Dev mark-paid error:', e);
    res.status(500).json({ error: e.message });
  }
});
