import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import * as authStore from '../storage/authStore.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'ship-pms-secret-key';
const JWT_EXPIRES = process.env.JWT_EXPIRES_IN || '7d';

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required.' });
    }
    const user = await authStore.findByEmail(email);
    if (!user || !user.is_active) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials.' });

    await authStore.updateLastLogin(user.id);

    const token = jwt.sign(
      { userId: user.id, role: user.role_code },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES }
    );

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: { code: user.role_code, name: user.role_name },
        vessel: null,
      },
    });
  } catch (err) {
    console.error('[Auth] login error:', err);
    res.status(500).json({ error: err.message || 'Server error.' });
  }
});

router.post('/register', async (req, res) => {
  try {
    const { email, password, name, roleId } = req.body;
    if (!email || !password || !name) {
      return res.status(400).json({ error: 'Email, password, and name required.' });
    }
    const existing = await authStore.findByEmail(email);
    if (existing) return res.status(400).json({ error: 'Email already exists.' });

    const roleCode = roleId === 1 ? 'ADMIN' : roleId === 2 ? 'MANAGER' : roleId === 3 ? 'SUPERVISOR' : 'WORKER';
    const record = await authStore.create({ email, password, name, roleCode });
    if (!record) return res.status(500).json({ error: 'Failed to create user.' });

    const token = jwt.sign(
      { userId: record.id, role: record.role.code },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES }
    );

    res.status(201).json({
      token,
      user: { id: record.id, email: record.email, name: record.name, role: record.role, vessel: null },
    });
  } catch (err) {
    console.error('[Auth] register error:', err);
    res.status(500).json({ error: err.message || 'Server error.' });
  }
});

export default router;
