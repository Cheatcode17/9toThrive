const express = require('express');
const router = express.Router();
const axios = require('axios');
const crypto = require('crypto');
const { requireAuth } = require('./auth');
const prisma = require('./db');
const fs = require('fs');
const path = require('path');

const ORDERS_FILE = path.join(__dirname, 'orders.json');
function readOrders() {
  try { return JSON.parse(fs.readFileSync(ORDERS_FILE, 'utf8') || '[]'); } catch (e) { return []; }
}
function writeOrders(list) { fs.writeFileSync(ORDERS_FILE, JSON.stringify(list, null, 2)); }

// Config
const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY || 'sk_test_0c1650e4473b79b3d5c7cbc375688fa8ddd47959';
const PAYSTACK_WEBHOOK_SECRET = process.env.PAYSTACK_WEBHOOK_SECRET || '';

if (!PAYSTACK_SECRET_KEY) console.log('Paystack: PAYSTACK_SECRET_KEY not set — initialize/verify will fail.');

// Initialize a Paystack transaction
// POST /api/paystack/initialize
// body: { email, amount, currency?, reference?, orderExternalId? }
router.post('/initialize', async (req, res) => {
  try {
    const { email, amount, reference, metadata } = req.body || {};
    if (!email || !amount) return res.status(400).json({ error: 'email and amount required' });

    // Paystack expects amount in kobo (NGN) or smallest currency unit
    const amt = Math.round(Number(amount) * 100);

    const payload = {
      email,
      amount: amt,
      reference: reference || undefined,
      metadata: metadata || undefined,
    };

    const resp = await axios.post('https://api.paystack.co/transaction/initialize', payload, {
      headers: { Authorization: `Bearer ${PAYSTACK_SECRET_KEY}` }
    });

    return res.json(resp.data);
  } catch (e) {
    console.error('Paystack initialize error:', e?.response?.data || e.message);
    res.status(500).json({ error: e?.response?.data || e.message });
  }
});

// Verify transaction by reference and mark order paid when possible
// GET /api/paystack/verify/:reference
router.get('/verify/:reference', async (req, res) => {
  try {
    const { reference } = req.params;
    if (!reference) return res.status(400).json({ error: 'reference required' });

    const resp = await axios.get(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
      headers: { Authorization: `Bearer ${PAYSTACK_SECRET_KEY}` }
    });

    const data = resp.data;

    // If successful, update order status if metadata contains order id
    if (data.status && data.data && data.data.status === 'success') {
      const meta = data.data.metadata || {};
      const orderId = meta.orderId || meta.externalId || meta.reference;
      if (orderId) {
        try {
          if (prisma) {
            await prisma.order.update({ where: { externalId: orderId }, data: { status: 'paid', paidAt: new Date(), metadata: JSON.stringify(data.data) } });
          } else {
            const list = readOrders();
            const idx = list.findIndex(o => o.externalId === orderId);
            if (idx !== -1) {
              list[idx].status = 'paid';
              list[idx].paidAt = new Date().toISOString();
              list[idx].payment = data.data;
              writeOrders(list);
            }
          }
        } catch (e) {
          console.error('Failed to mark order paid after verify:', e);
        }
      }
    }

    res.json(data);
  } catch (e) {
    console.error('Paystack verify error:', e?.response?.data || e.message);
    res.status(500).json({ error: e?.response?.data || e.message });
  }
});

// Webhook endpoint (Paystack signs requests with x-paystack-signature using your webhook secret)
// POST /api/paystack/webhook
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  try {
    const sig = req.headers['x-paystack-signature'] || '';

    // Determine raw body: prefer req.rawBody (if set by a global verify), else use the raw buffer from this route (req.body),
    // else fallback to stringified req.body. This makes the handler resilient when express.json() has already parsed the body.
    let rawBodyBuffer;
    if (req.rawBody) {
      rawBodyBuffer = Buffer.isBuffer(req.rawBody) ? req.rawBody : Buffer.from(req.rawBody);
    } else if (Buffer.isBuffer(req.body)) {
      rawBodyBuffer = req.body;
    } else {
      // fallback
      try {
        rawBodyBuffer = Buffer.from(JSON.stringify(req.body || {}));
      } catch (e) {
        rawBodyBuffer = Buffer.from('');
      }
    }

    if (PAYSTACK_WEBHOOK_SECRET) {
      const computed = crypto.createHmac('sha512', PAYSTACK_WEBHOOK_SECRET).update(rawBodyBuffer).digest('hex');
      if (computed !== sig) {
        console.error('Paystack webhook signature mismatch');
        return res.status(400).json({ error: 'Invalid signature' });
      }
    } else {
      console.log('Paystack webhook secret not set — skipping signature verification (dev)');
    }

    // Parse event from raw buffer if possible
    let event;
    try {
      event = JSON.parse(rawBodyBuffer.toString('utf8'));
    } catch (e) {
      // fallback to already-parsed body
      event = req.body;
    }
    console.log('Paystack webhook event:', event.event || event);

    // Handle successful charge events
    if (event.event === 'charge.success' || event.event === 'transfer.success') {
      const charge = event.data;
      const meta = charge.metadata || {};
      const orderId = meta.orderId || meta.externalId || meta.reference;
      if (orderId) {
        try {
          if (prisma) {
            await prisma.order.update({ where: { externalId: orderId }, data: { status: 'paid', paidAt: new Date(), metadata: JSON.stringify(charge) } });
          } else {
            const list = readOrders();
            const idx = list.findIndex(o => o.externalId === orderId);
            if (idx !== -1) {
              list[idx].status = 'paid';
              list[idx].paidAt = new Date().toISOString();
              list[idx].payment = charge;
              writeOrders(list);
            }
          }
        } catch (e) {
          console.error('Failed to update order from webhook:', e);
        }
      }
    }

    res.json({ received: true });
  } catch (e) {
    console.error('Paystack webhook handler error:', e);
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
