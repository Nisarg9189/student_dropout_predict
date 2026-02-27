const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { authenticate } = require('../middleware/auth');
const mlModelRunningQueue = require('../queue/mlModelRunningQueue.js');

const generateToken = (userId) =>
  jwt.sign({ userId }, process.env.JWT_SECRET || 'fallback_secret', {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required.' });

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return res.status(401).json({ error: 'Invalid email or password.' });

    const valid = await user.comparePassword(password);
    if (!valid) return res.status(401).json({ error: 'Invalid email or password.' });

    await mlModelRunningQueue.add('mlModelRunning', {
      event: 'user_login',
      userId: user._id,
      timestamp: new Date(),
    }, {
      removeOnComplete: true,
      removeOnFail: true
    });

    const token = generateToken(user._id);
    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        school: user.school,
        avatar: user.avatar || user.name.split(' ').map(n => n[0]).join('').toUpperCase(),
      }
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role, school } = req.body;
    if (!name || !email || !password) return res.status(400).json({ error: 'All fields required.' });

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) return res.status(409).json({ error: 'Email already registered.' });

    const password_hash = await bcrypt.hash(password, 12);
    const user = await User.create({
      name, email, password_hash,
      role: role || 'teacher',
      school: school || 'Main Campus'
    });

    const token = generateToken(user._id);
    res.status(201).json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role }
    });
  } catch (err) {
    res.status(500).json({ error: 'Internal server error.' });
  }
});

// GET /api/auth/me
router.get('/me', authenticate, async (req, res) => {
  res.json({
    id: req.user._id,
    name: req.user.name,
    email: req.user.email,
    role: req.user.role,
    school: req.user.school,
    avatar: req.user.avatar || req.user.name.split(' ').map(n => n[0]).join('').toUpperCase(),
  });
});

// POST /api/auth/refresh
router.post('/refresh', authenticate, (req, res) => {
  res.json({ token: generateToken(req.user._id) });
});

module.exports = router;