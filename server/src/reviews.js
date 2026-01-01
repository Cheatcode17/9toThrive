const express = require('express');
const router = express.Router();
const { requireAuth } = require('./auth');
const prisma = require('./db');

// POST /api/products/:productId/reviews
// Submit a review for a product
router.post('/:productId/reviews', requireAuth, async (req, res) => {
  try {
    const { productId } = req.params;
    const { rating, text, author } = req.body;

    // Validate input
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }

    if (!text || text.trim().length < 5) {
      return res.status(400).json({ error: 'Review text must be at least 5 characters' });
    }

    if (prisma) {
      // Find product by externalId
      const product = await prisma.product.findUnique({
        where: { externalId: productId },
      });

      if (!product) {
        return res.status(404).json({ error: 'Product not found' });
      }

      // Create review
      const review = await prisma.review.create({
        data: {
          author: author || req.user?.name || 'Anonymous',
          rating: Math.round(rating),
          text: text.trim(),
          productId: product.id,
        },
      });

      return res.status(201).json(review);
    } else {
      // File fallback: not implemented for reviews
      return res.status(501).json({ error: 'Reviews not supported without database' });
    }
  } catch (e) {
    console.error('Review submission error:', e);
    res.status(500).json({ error: e.message });
  }
});

// GET /api/products/:productId/reviews
// Get reviews for a product
router.get('/:productId/reviews', async (req, res) => {
  try {
    const { productId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    if (prisma) {
      const product = await prisma.product.findUnique({
        where: { externalId: productId },
      });

      if (!product) {
        return res.status(404).json({ error: 'Product not found' });
      }

      const skip = (Math.max(1, Number(page)) - 1) * Number(limit);
      const reviews = await prisma.review.findMany({
        where: { productId: product.id },
        skip,
        take: Math.max(1, Number(limit)),
        orderBy: { createdAt: 'desc' },
      });

      const total = await prisma.review.count({ where: { productId: product.id } });

      return res.json({
        total,
        page: Number(page),
        limit: Number(limit),
        items: reviews,
      });
    } else {
      // File fallback
      return res.json({ total: 0, page: 1, limit, items: [] });
    }
  } catch (e) {
    console.error('Review fetch error:', e);
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
