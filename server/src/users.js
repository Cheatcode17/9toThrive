const express = require('express');
const router = express.Router();
const { requireAuth } = require('./auth');
const prisma = require('./db');
const fs = require('fs');
const path = require('path');

const USERS_FILE = path.join(__dirname, 'users.json');

function loadUsersFile() {
  try {
    if (fs.existsSync(USERS_FILE)) {
      return JSON.parse(fs.readFileSync(USERS_FILE, 'utf8'));
    }
  } catch {
    // empty
  }
  return {};
}

// GET /api/users/profile
// Get current user profile and order history
router.get('/profile', requireAuth, async (req, res) => {
  try {
    const userId = req.user.id;

    if (prisma) {
      // DB mode
      const user = await prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      const orders = await prisma.order.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 10,
      });

      return res.json({
        id: user.id,
        email: user.email,
        name: user.name || '',
        createdAt: user.createdAt,
        orders,
      });
    } else {
      // File fallback
      const users = loadUsersFile();
      const user = users[userId];

      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      return res.json({
        id: userId,
        email: user.email,
        name: user.name || '',
        createdAt: user.createdAt || new Date().toISOString(),
        orders: user.orders || [],
      });
    }
  } catch (e) {
    console.error('Profile fetch error:', e);
    res.status(500).json({ error: e.message });
  }
});

// GET /api/users/profile/orders
// Get current user's order history (paginated)
router.get('/profile/orders', requireAuth, async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 10 } = req.query;

    if (prisma) {
      // DB mode
      const skip = (Math.max(1, Number(page)) - 1) * Number(limit);
      const orders = await prisma.order.findMany({
        where: { userId },
        skip,
        take: Math.max(1, Number(limit)),
        orderBy: { createdAt: 'desc' },
      });

      const total = await prisma.order.count({ where: { userId } });

      return res.json({
        total,
        page: Number(page),
        limit: Number(limit),
        items: orders,
      });
    } else {
      // File fallback
      const users = loadUsersFile();
      const user = users[userId];
      const orders = user?.orders || [];

      const start = (Math.max(1, Number(page)) - 1) * Number(limit);
      const items = orders.slice(start, start + Number(limit));

      return res.json({
        total: orders.length,
        page: Number(page),
        limit: Number(limit),
        items,
      });
    }
  } catch (e) {
    console.error('Orders fetch error:', e);
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
