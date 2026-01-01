const express = require('express');
const fs = require('fs');
const path = require('path');
const { randomUUID } = require('crypto');
const prisma = require('./db');
const { requireAuth } = require('./auth');

const router = express.Router();
let upload = null;
try {
  const multer = require('multer');
  const uploadsDir = path.join(__dirname, '..', 'uploads');
  if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
  const storage = multer.diskStorage({
    destination: function (req, file, cb) {
      cb(null, uploadsDir);
    },
    filename: function (req, file, cb) {
      const ext = path.extname(file.originalname) || '';
      const name = path.basename(file.originalname, ext).replace(/[^a-z0-9_-]/gi, '_');
      cb(null, `${name}_${Date.now()}${ext}`);
    }
  });
  upload = multer({ storage });
} catch (e) {
  console.warn('multer not installed — upload endpoint will be unavailable');
}
const PRODUCTS_FILE = path.join(__dirname, 'products.json');

function readProducts() {
  try {
    return JSON.parse(fs.readFileSync(PRODUCTS_FILE, 'utf8') || '[]');
  } catch (e) {
    return [];
  }
}

function writeProducts(products) {
  fs.writeFileSync(PRODUCTS_FILE, JSON.stringify(products, null, 2));
}

// Middleware to check admin status (for now, any authenticated user can manage products)
// In production, add proper role-based access control
async function requireAdmin(req, res, next) {
  const header = req.headers.authorization;
  if (!header) return res.status(401).json({ error: 'Missing authorization' });
  // For now, just verify auth token exists; in production add role check
  next();
}

// GET all products (with optional analytics)
router.get('/products', requireAdmin, async (req, res) => {
  try {
    if (prisma) {
      const products = await prisma.product.findMany({ include: { reviews: true } });
      return res.json({ products });
    }
    const products = readProducts();
    res.json({ products });
  } catch (e) {
    console.error('Fetch products error:', e);
    res.status(500).json({ error: e.message });
  }
});

// GET product analytics/performance
router.get('/products/analytics', requireAdmin, async (req, res) => {
  try {
    if (prisma) {
      const products = await prisma.product.findMany({ include: { reviews: true } });
      const analytics = products.map(p => {
        const avgRating = p.reviews && p.reviews.length 
          ? (p.reviews.reduce((sum, r) => sum + r.rating, 0) / p.reviews.length).toFixed(2)
          : 0;
        return {
          id: p.id,
          name: p.name,
          price: p.price,
          stock: p.stock,
          reviewCount: p.reviews ? p.reviews.length : 0,
          avgRating: Number(avgRating),
          category: p.category,
        };
      });
      return res.json({ analytics });
    }
    const products = readProducts();
    const analytics = products.map(p => {
      const avgRating = p.reviews && p.reviews.length 
        ? (p.reviews.reduce((sum, r) => sum + r.rating, 0) / p.reviews.length).toFixed(2)
        : 0;
      return {
        id: p.id,
        name: p.name,
        price: p.price,
        stock: p.stock,
        reviewCount: p.reviews ? p.reviews.length : 0,
        avgRating: Number(avgRating),
        category: p.category,
      };
    });
    res.json({ analytics });
  } catch (e) {
    console.error('Analytics error:', e);
    res.status(500).json({ error: e.message });
  }
});

// POST: Create a new product
router.post('/products', requireAdmin, async (req, res) => {
  try {
    const { name, price, originalPrice, description, category, stock, variants, image, badge, badgeText } = req.body;
    
    if (!name || !price) return res.status(400).json({ error: 'name and price required' });

    if (prisma) {
      const product = await prisma.product.create({
        data: {
          name,
          price: Number(price),
          originalPrice: originalPrice ? Number(originalPrice) : null,
          description: description || '',
          category: category || 'Uncategorized',
          stock: stock ? Number(stock) : 0,
          variants: variants || [],
          image: image || '/placeholder.svg',
          badge: badge || null,
          badgeText: badgeText || null,
        },
      });
      return res.status(201).json({ product });
    }

    // File-based fallback
    const products = readProducts();
    const newProduct = {
      id: 'p' + randomUUID().substring(0, 8),
      name,
      price: Number(price),
      originalPrice: originalPrice ? Number(originalPrice) : undefined,
      description: description || '',
      category: category || 'Uncategorized',
      stock: stock ? Number(stock) : 0,
      variants: variants || [],
      image: image || '/placeholder.svg',
      reviews: [],
      badge: badge || null,
      badgeText: badgeText || null,
    };
    products.push(newProduct);
    writeProducts(products);
    res.status(201).json({ product: newProduct });
  } catch (e) {
    console.error('Create product error:', e);
    res.status(500).json({ error: e.message });
  }
});

// PUT: Update a product
router.put('/products/:id', requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, price, originalPrice, description, category, stock, variants, image, badge, badgeText } = req.body;

    if (prisma) {
      const product = await prisma.product.update({
        where: { externalId: id },
        data: {
          name: name !== undefined ? name : undefined,
          price: price !== undefined ? Number(price) : undefined,
          originalPrice: originalPrice !== undefined ? Number(originalPrice) : undefined,
          description: description !== undefined ? description : undefined,
          category: category !== undefined ? category : undefined,
          stock: stock !== undefined ? Number(stock) : undefined,
          variants: variants !== undefined ? variants : undefined,
          image: image !== undefined ? image : undefined,
          badge: badge !== undefined ? badge : undefined,
          badgeText: badgeText !== undefined ? badgeText : undefined,
        },
      });
      return res.json({ product });
    }

    // File-based fallback
    const products = readProducts();
    const idx = products.findIndex(p => p.id === id);
    if (idx === -1) return res.status(404).json({ error: 'Product not found' });
    
    if (name !== undefined) products[idx].name = name;
    if (price !== undefined) products[idx].price = Number(price);
    if (originalPrice !== undefined) products[idx].originalPrice = Number(originalPrice);
    if (description !== undefined) products[idx].description = description;
    if (category !== undefined) products[idx].category = category;
    if (stock !== undefined) products[idx].stock = Number(stock);
    if (variants !== undefined) products[idx].variants = variants;
    if (image !== undefined) products[idx].image = image;
    if (badge !== undefined) products[idx].badge = badge;
    if (badgeText !== undefined) products[idx].badgeText = badgeText;

    writeProducts(products);
    res.json({ product: products[idx] });
  } catch (e) {
    console.error('Update product error:', e);
    res.status(500).json({ error: e.message });
  }
});

// DELETE: Remove a product
router.delete('/products/:id', requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    if (prisma) {
      await prisma.product.delete({ where: { externalId: id } });
      return res.json({ message: 'Product deleted' });
    }

    // File-based fallback
    const products = readProducts();
    const idx = products.findIndex(p => p.id === id);
    if (idx === -1) return res.status(404).json({ error: 'Product not found' });
    
    const removed = products.splice(idx, 1);
    writeProducts(products);
    res.json({ message: 'Product deleted', product: removed[0] });
  } catch (e) {
    console.error('Delete product error:', e);
    res.status(500).json({ error: e.message });
  }
});

// Image upload endpoint (only available when multer is installed)
if (upload) {
  router.post('/upload-image', requireAdmin, upload.single('image'), (req, res) => {
    try {
      if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
      const host = req.get('host');
      const protocol = req.protocol;
      const url = `${protocol}://${host}/uploads/${req.file.filename}`;
      res.json({ url });
    } catch (e) {
      console.error('Upload error:', e);
      res.status(500).json({ error: e.message });
    }
  });
} else {
  router.post('/upload-image', requireAdmin, (req, res) => {
    res.status(501).json({ error: 'File upload not available — multer not installed on server' });
  });
}

module.exports = router;
