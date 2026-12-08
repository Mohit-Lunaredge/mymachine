import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { User, Role, RolePermission, Permission, Vessel, Company, UserCompany } from '../models/index.js';
import { Op } from 'sequelize';
import { authenticate } from '../middleware/auth.js';
import { verifyCrmToken } from '../lib/crm-sso.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'ship-pms-secret-key';
const JWT_EXPIRES = process.env.JWT_EXPIRES_IN || '7d';

function signToken(payload, expiresIn = JWT_EXPIRES) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn });
}

const userInclude = [
  {
    model: Role,
    as: 'role',
    include: [{ model: RolePermission, as: 'rolePerms', include: [{ model: Permission, as: 'permission' }] }],
  },
  { model: Vessel, as: 'vessel' },
  { model: Company, as: 'companies', through: { attributes: ['isDefault'] } },
];

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required.' });
    }
    const user = await User.findOne({ where: { email }, include: userInclude });
    if (!user || !user.isActive || user.deletedAt) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }
    if (!user.role) {
      return res.status(401).json({ error: 'User role not found. Please run: npm run db:seed' });
    }
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials.' });

    await user.update({ lastLoginAt: new Date() });

    const accessToken = signToken({ userId: user.id, role: user.role.code });
    const refreshToken = crypto.randomBytes(40).toString('hex');
    const refreshExpiry = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    await user.update({ refreshToken, refreshTokenExpiry: refreshExpiry });

    const permissions = (user.role.rolePerms || []).map((rp) => rp.permission?.code).filter(Boolean);

    const companies = (user.companies || []).map(c => ({
      id: c.id, name: c.name, code: c.code, isDefault: c.UserCompany?.isDefault || false,
    }));

    res.json({
      token: accessToken,
      refreshToken,
      expiresIn: 7 * 24 * 60 * 60,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        vessel: user.vessel,
        companyId: user.companyId,
        companies,
        permissions,
      },
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: err.message || 'Server error.' });
  }
});

/**
 * POST /auth/sso { token } — one-click sign-in from the WorkMeka Project CRM.
 * The CRM signs a 60-second, one-time token with CRM_SSO_SECRET. We verify it and
 * return exactly what /auth/login returns, for the account with that email.
 */
router.post('/sso', async (req, res) => {
  let claims;
  try {
    claims = verifyCrmToken(req.body?.token, { secret: process.env.CRM_SSO_SECRET, audience: 'mymachine' });
  } catch (e) {
    return res.status(401).json({ error: e.message });
  }
  try {
    const user = await User.findOne({ where: { email: claims.email.trim().toLowerCase() }, include: userInclude });
    if (!user || !user.isActive || user.deletedAt || !user.role) {
      return res.status(401).json({ error: `No active MyMachine account uses ${claims.email}.` });
    }
    await user.update({ lastLoginAt: new Date() });

    const accessToken = signToken({ userId: user.id, role: user.role.code });
    const refreshToken = crypto.randomBytes(40).toString('hex');
    await user.update({ refreshToken, refreshTokenExpiry: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) });

    const permissions = (user.role.rolePerms || []).map((rp) => rp.permission?.code).filter(Boolean);
    const companies = (user.companies || []).map(c => ({
      id: c.id, name: c.name, code: c.code, isDefault: c.UserCompany?.isDefault || false,
    }));
    res.json({
      token: accessToken,
      refreshToken,
      expiresIn: 7 * 24 * 60 * 60,
      user: { id: user.id, email: user.email, name: user.name, role: user.role, vessel: user.vessel, companyId: user.companyId, companies, permissions },
    });
  } catch (err) {
    console.error('SSO error:', err);
    res.status(500).json({ error: err.message || 'Server error.' });
  }
});

router.post('/refresh', async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(400).json({ error: 'Refresh token required.' });
    const user = await User.findOne({
      where: {
        refreshToken,
        refreshTokenExpiry: { [Op.gt]: new Date() },
        isActive: true,
        deletedAt: null,
      },
      include: userInclude,
    });
    if (!user) return res.status(401).json({ error: 'Invalid or expired refresh token.' });

    const accessToken = signToken({ userId: user.id, role: user.role.code });
    const permissions = (user.role.rolePerms || []).map((rp) => rp.permission?.code).filter(Boolean);

    const companies = (user.companies || []).map(c => ({
      id: c.id, name: c.name, code: c.code, isDefault: c.UserCompany?.isDefault || false,
    }));

    res.json({
      token: accessToken,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        vessel: user.vessel,
        companyId: user.companyId,
        companies,
        permissions,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/register', async (req, res) => {
  try {
    const { email, password, name, roleId } = req.body;
    if (!email || !password || !name) {
      return res.status(400).json({ error: 'Email, password, and name required.' });
    }
    const hash = await bcrypt.hash(password, 10);
    const workerRole = await Role.findOne({ where: { code: 'WORKER' } });
    const defaultRoleId = workerRole?.id || roleId || 1;
    const user = await User.create({ email, passwordHash: hash, name, roleId: roleId || defaultRoleId });
    const fullUser = await User.findByPk(user.id, {
      include: [{ model: Role, as: 'role' }, { model: Vessel, as: 'vessel' }],
    });
    const token = signToken({ userId: fullUser.id, role: fullUser.role.code });
    res.status(201).json({
      token,
      user: { id: fullUser.id, email: fullUser.email, name: fullUser.name, role: fullUser.role, vessel: fullUser.vessel },
    });
  } catch (err) {
    if (err.name === 'SequelizeUniqueConstraintError') return res.status(400).json({ error: 'Email already exists.' });
    res.status(500).json({ error: err.message });
  }
});

// Switch active company
router.post('/switch-company', authenticate, async (req, res) => {
  try {
    const { companyId } = req.body;
    if (!companyId) return res.status(400).json({ error: 'companyId required.' });

    const isSuperAdmin = req.user.role?.code === 'SUPER_ADMIN';
    const userCompanyIds = req.userCompanies.map(c => c.id);

    if (!isSuperAdmin && !userCompanyIds.includes(companyId)) {
      return res.status(403).json({ error: 'Not authorized for this company.' });
    }

    await User.update({ companyId }, { where: { id: req.user.id } });
    const accessToken = signToken({ userId: req.user.id, role: req.user.role.code });
    res.json({ token: accessToken, activeCompanyId: companyId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
