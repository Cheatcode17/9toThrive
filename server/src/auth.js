const express = require('express');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { randomUUID } = require('crypto');
const prisma = require('./db');

const router = express.Router();
const USERS_FILE = path.join(__dirname, 'users.json');

const readUsers = () => {
  try {
    const raw = fs.readFileSync(USERS_FILE, 'utf8');
    return JSON.parse(raw || '[]');
  } catch (e) {
    return [];
  }
};

const writeUsers = (users) => {
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
};

const JWT_SECRET = process.env.JWT_SECRET || 'dev_jwt_secret';

// Register (DB if available, otherwise file)
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: 'email and password required' });

  if (prisma) {
    // using DB
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return res.status(409).json({ error: 'User exists' });
    const hashed = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({ data: { name: name || '', email, password: hashed } });
    const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '7d' });
    const safe = { id: user.id, name: user.name, email: user.email };
    return res.json({ user: safe, token });
  }

  // fallback to file
  const users = readUsers();
  if (users.find(u => u.email === email)) return res.status(409).json({ error: 'User exists' });

  const hashed = await bcrypt.hash(password, 10);
  const user = { id: randomUUID(), name: name || '', email, password: hashed, createdAt: new Date().toISOString() };
  users.push(user);
  writeUsers(users);

  const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '7d' });
  const safe = { id: user.id, name: user.name, email: user.email };
  res.json({ user: safe, token });
});

// Login (DB if available, otherwise file)
router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: 'email and password required' });

  if (prisma) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
    const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '7d' });
    const safe = { id: user.id, name: user.name, email: user.email };
    return res.json({ user: safe, token });
  }

  const users = readUsers();
  const user = users.find(u => u.email === email);
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });

  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return res.status(401).json({ error: 'Invalid credentials' });

  const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '7d' });
  const safe = { id: user.id, name: user.name, email: user.email };
  res.json({ user: safe, token });
});

// Middleware
async function requireAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header) return res.status(401).json({ error: 'Missing authorization' });
  const parts = header.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') return res.status(401).json({ error: 'Invalid authorization' });
  const token = parts[1];
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    if (prisma) {
      const user = await prisma.user.findUnique({ where: { id: payload.id } });
      if (!user) return res.status(401).json({ error: 'User not found' });
      req.user = { id: user.id, name: user.name, email: user.email };
      return next();
    }
    const users = readUsers();
    const user = users.find(u => u.id === payload.id);
    if (!user) return res.status(401).json({ error: 'User not found' });
    req.user = { id: user.id, name: user.name, email: user.email };
    next();
  } catch (e) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

// Me
router.get('/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});

module.exports = router;
// expose requireAuth for other routers
module.exports.requireAuth = requireAuth;
