const express = require('express');
const db = require('../config/db');
const { hashPassword, comparePassword } = require('../utils/password');
const { createToken } = require('../utils/tokens');
const { authenticate } = require('../middleware/auth');
const { randomUUID } = require('crypto');

const router = express.Router();

router.post('/signup', async (req, res) => {
  const { name, email, password, role, companyName } = req.body;

  if (!name || !email || !password || !role) {
    return res.status(400).json({ message: 'Name, email, password, and role are required.' });
  }

  if (!['developer', 'advertiser'].includes(role)) {
    return res.status(400).json({ message: 'You can only sign up as a developer or advertiser.' });
  }

  if (password.length < 8) {
    return res.status(400).json({ message: 'Password must be at least 8 characters long.' });
  }

  try {
    const existingUser = await db.query('SELECT id FROM users WHERE email = $1', [email.toLowerCase()]);
    if (existingUser.rows.length) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const user = {
      id: randomUUID(),
      name,
      email: email.toLowerCase(),
      role,
      companyName: companyName || '',
      emailVerified: false,
    };

    await db.query(
      `INSERT INTO users (id, name, email, password_hash, role, company_name)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [user.id, user.name, user.email, hashPassword(password), user.role, user.companyName]
    );

    const token = createToken(user);
    return res.status(201).json({ token, user });
  } catch (error) {
    return res.status(500).json({ message: 'Unable to create account right now.' });
  }
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required.' });
  }

  try {
    const { rows } = await db.query(
      'SELECT id, name, email, password_hash, role, company_name, email_verified FROM users WHERE email = $1',
      [email.toLowerCase()]
    );

    const user = rows[0];
    if (!user || !comparePassword(password, user.password_hash)) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = createToken({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      emailVerified: user.email_verified,
    });

    return res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        companyName: user.company_name,
        emailVerified: Boolean(user.email_verified),
      },
    });
  } catch (error) {
    return res.status(500).json({ message: 'Unable to sign in right now.' });
  }
});

router.get('/me', authenticate, async (req, res) => {
  return res.json({
    user: {
      ...req.user,
      emailVerified: Boolean(req.user.email_verified),
    },
  });
});

router.post('/logout', (_req, res) => res.json({ message: 'Logged out.' }));

module.exports = router;

