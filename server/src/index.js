const express = require('express');
const cors = require('cors');
const products = require('./products.json');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());
// Serve uploaded files from server/uploads
const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
app.use('/uploads', express.static(uploadsDir));

// Health
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

const prisma = require('./db');

const { execFileSync } = require('child_process');

// GET /api/products with basic search/filter/pagination
app.get('/api/products', async (req, res) => {
  const { q, category, minPrice, maxPrice, minRating, inStock, sort, page = 1, pageSize = 20 } = req.query;

  // If Prisma is available and DB has products, use it
  if (prisma) {
    try {
      const where = {};
      if (q) {
        where.OR = [
          { name: { contains: q, mode: 'insensitive' } },
          { description: { contains: q, mode: 'insensitive' } }
        ];
      }
      if (category) where.category = category;
      if (minPrice) where.price = { gte: Number(minPrice) };
      if (maxPrice) where.price = Object.assign(where.price || {}, { lte: Number(maxPrice) });
      if (inStock === '1' || inStock === 'true') where.OR = where.OR || [], where.OR.push({ stock: { gt: 0 } });

      const take = Math.max(1, Number(pageSize));
      const skip = (Math.max(1, Number(page)) - 1) * take;

      const items = await prisma.product.findMany({ where, skip, take, include: { reviews: true } });
      const total = await prisma.product.count({ where });

      // apply rating and sorting in-memory if necessary
      let filtered = items;
      if (minRating) {
        filtered = filtered.filter(p => {
          const avg = p.reviews && p.reviews.length ? p.reviews.reduce((s,r) => s + r.rating, 0) / p.reviews.length : 0;
          return avg >= Number(minRating);
        });
      }
      if (sort === 'price_asc') filtered.sort((a,b) => a.price - b.price);
      else if (sort === 'price_desc') filtered.sort((a,b) => b.price - a.price);
      else if (sort === 'name') filtered.sort((a,b) => a.name.localeCompare(b.name));
      else if (sort === 'rating') filtered.sort((a,b) => {
        const aAvg = a.reviews && a.reviews.length ? a.reviews.reduce((s,r) => s + r.rating, 0) / a.reviews.length : 0;
        const bAvg = b.reviews && b.reviews.length ? b.reviews.reduce((s,r) => s + r.rating, 0) / b.reviews.length : 0;
        return bAvg - aAvg;
      });

      return res.json({ total, page: Number(page), pageSize: take, items: filtered });
    } catch (e) {
      console.error('DB query failed, falling back to file:', e);
    }
  }

  // Fallback to file-based products
  let list = products.slice();
  if (q) {
    const ql = q.toString().toLowerCase();
    list = list.filter(p => p.name.toLowerCase().includes(ql) || (p.description || '').toLowerCase().includes(ql));
  }
  if (category) list = list.filter(p => p.category === category);
  if (minPrice) list = list.filter(p => p.price >= Number(minPrice));
  if (maxPrice) list = list.filter(p => p.price <= Number(maxPrice));
  if (minRating) list = list.filter(p => {
    const avg = p.reviews && p.reviews.length ? p.reviews.reduce((s,r) => s + r.rating, 0) / p.reviews.length : 0;
    return avg >= Number(minRating);
  });
  if (inStock === '1' || inStock === 'true') list = list.filter(p => p.stock === undefined || p.stock > 0);

  if (sort === 'price_asc') list.sort((a,b) => a.price - b.price);
  else if (sort === 'price_desc') list.sort((a,b) => b.price - a.price);
  else if (sort === 'name') list.sort((a,b) => a.name.localeCompare(b.name));
  else if (sort === 'rating') list.sort((a,b) => {
    const aAvg = a.reviews && a.reviews.length ? a.reviews.reduce((s,r) => s + r.rating, 0) / a.reviews.length : 0;
    const bAvg = b.reviews && b.reviews.length ? b.reviews.reduce((s,r) => s + r.rating, 0) / b.reviews.length : 0;
    return bAvg - aAvg;
  });

  const total = list.length;
  const p = Math.max(1, Number(page));
  const ps = Math.max(1, Number(pageSize));
  const start = (p - 1) * ps;
  const pageItems = list.slice(start, start + ps);

  res.json({ total, page: p, pageSize: ps, items: pageItems });
});

// GET single product
app.get('/api/products/:id', async (req, res) => {
  if (prisma) {
    try {
      const p = await prisma.product.findUnique({ where: { externalId: req.params.id } });
      if (!p) return res.status(404).json({ error: 'Not found' });
      const reviews = await prisma.review.findMany({ where: { productId: p.id } });
      p.reviews = reviews;
      return res.json(p);
    } catch (e) {
      console.error('DB fetch failed, falling back to file:', e);
    }
  }
  const p = products.find(x => x.id === req.params.id);
  if (!p) return res.status(404).json({ error: 'Not found' });
  res.json(p);
});

// Mount auth routes
const authRouter = require('./auth');
app.use('/api/auth', authRouter);

// Orders
const ordersRouter = require('./orders');
app.use('/api/orders', ordersRouter);

// Payments (offline + Paystack integration)
const paymentsRouter = require('./payments');
app.use('/api/payments', paymentsRouter);

// Paystack integration
try {
  const paystackRouter = require('./paystack');
  app.use('/api/paystack', paystackRouter);
} catch (e) {
  console.log('Paystack router not available:', e.message);
}

// Reviews
const reviewsRouter = require('./reviews');
app.use('/api/products', reviewsRouter);

// Wishlist
const wishlistRouter = require('./wishlist');
app.use('/api/wishlist', wishlistRouter);

// Inventory Management
try {
  const inventoryRouter = require('./inventory-router');
  app.use('/api/inventory', inventoryRouter);
} catch (e) {
  console.log('Inventory router not available:', e.message);
}

// Users / Profile
const usersRouter = require('./users');
app.use('/api/users', usersRouter);

// Admin: Product management
try {
  const adminRouter = require('./admin');
  app.use('/api/admin', adminRouter);
} catch (e) {
  console.log('Admin router not available:', e.message);
}

// If Prisma client is available, ensure DB is seeded when empty
(async () => {
  if (prisma) {
    try {
      const count = await prisma.product.count();
      if (!count) {
        console.log('Database appears empty — running seed script...');
        // Run the seed script in a child Node process to ensure Prisma client is generated
        const seedPath = path.join(__dirname, '..', 'prisma', 'seed.js');
        try {
          execFileSync(process.execPath, [seedPath], { stdio: 'inherit' });
        } catch (e) {
          console.error('Seeding process failed:', e);
        }
      } else {
        console.log(`Database has ${count} products.`);
      }
    } catch (e) {
      console.error('Error checking DB state:', e);
    }
  }

  const PORT = process.env.PORT || 4000;
  const server = app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.log(`Port ${PORT} is in use. Trying port ${PORT + 1}...`);
      const altPort = PORT + 1;
      app.listen(altPort, () => console.log(`Server running on http://localhost:${altPort}`));
    } else {
      throw err;
    }
  });
})();
