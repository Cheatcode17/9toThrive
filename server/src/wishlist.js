const express = require('express');
const router = express.Router();
const { requireAuth } = require('./auth');
const prisma = require('./db');
const fs = require('fs');
const path = require('path');

const WISHLIST_FILE = path.join(__dirname, 'wishlist.json');

function loadWishlistFile() {
  try {
    if (fs.existsSync(WISHLIST_FILE)) {
      return JSON.parse(fs.readFileSync(WISHLIST_FILE, 'utf8'));
    }
  } catch {
    // empty
  }
  return {};
}

function saveWishlistFile(data) {
  try {
    fs.writeFileSync(WISHLIST_FILE, JSON.stringify(data, null, 2));
  } catch (e) {
    console.error('Wishlist file save error:', e);
  }
}

// GET /api/wishlist/items
// Get user's wishlist
router.get('/items', requireAuth, async (req, res) => {
  try {
    const userId = req.user.id;

    if (prisma && prisma.wishlistItem) {
      // DB mode
      const items = await prisma.wishlistItem.findMany({
        where: { userId },
        include: { product: true },
      });
      return res.json({ items });
    } else {
      // File fallback
      const wishlist = loadWishlistFile();
      const userWishlist = wishlist[userId] || [];
      return res.json({ items: userWishlist });
    }
  } catch (e) {
    console.error('Wishlist fetch error:', e);
    res.status(500).json({ error: e.message });
  }
});

// POST /api/wishlist/add/:productId
// Add product to wishlist
router.post('/add/:productId', requireAuth, async (req, res) => {
  try {
    const userId = req.user.id;
    const { productId } = req.params;

    if (prisma && prisma.wishlistItem) {
      // DB mode
      const product = await prisma.product.findUnique({
        where: { externalId: productId },
      });

      if (!product) {
        return res.status(404).json({ error: 'Product not found' });
      }

      // Check if already in wishlist
      const existing = await prisma.wishlistItem.findUnique({
        where: { userId_productId: { userId, productId: product.id } },
      });

      if (existing) {
        return res.json({ message: 'Already in wishlist' });
      }

      await prisma.wishlistItem.create({
        data: { userId, productId: product.id },
      });

      return res.status(201).json({ message: 'Added to wishlist' });
    } else {
      // File fallback
      const wishlist = loadWishlistFile();
      if (!wishlist[userId]) wishlist[userId] = [];
      if (!wishlist[userId].includes(productId)) {
        wishlist[userId].push(productId);
        saveWishlistFile(wishlist);
      }
      return res.status(201).json({ message: 'Added to wishlist' });
    }
  } catch (e) {
    console.error('Wishlist add error:', e);
    res.status(500).json({ error: e.message });
  }
});

// DELETE /api/wishlist/remove/:productId
// Remove product from wishlist
router.delete('/remove/:productId', requireAuth, async (req, res) => {
  try {
    const userId = req.user.id;
    const { productId } = req.params;

    if (prisma && prisma.wishlistItem) {
      // DB mode
      const product = await prisma.product.findUnique({
        where: { externalId: productId },
      });

      if (!product) {
        return res.status(404).json({ error: 'Product not found' });
      }

      await prisma.wishlistItem.deleteMany({
        where: { userId, productId: product.id },
      });

      return res.json({ message: 'Removed from wishlist' });
    } else {
      // File fallback
      const wishlist = loadWishlistFile();
      if (wishlist[userId]) {
        wishlist[userId] = wishlist[userId].filter((id) => id !== productId);
        saveWishlistFile(wishlist);
      }
      return res.json({ message: 'Removed from wishlist' });
    }
  } catch (e) {
    console.error('Wishlist remove error:', e);
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
