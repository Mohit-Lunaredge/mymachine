import jwt from 'jsonwebtoken';
import { User, Role, RolePermission, Permission, Vessel, Company, UserCompany } from '../models/index.js';

const JWT_SECRET = process.env.JWT_SECRET || 'ship-pms-secret-key';

export async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;
    if (!token) {
      return res.status(401).json({ error: 'Authentication required.' });
    }
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findByPk(decoded.userId, {
      include: [
        {
          model: Role,
          as: 'role',
          include: [{ model: RolePermission, as: 'rolePerms', include: [{ model: Permission, as: 'permission' }] }],
        },
        { model: Vessel, as: 'vessel' },
        { model: Company, as: 'companies', through: { attributes: ['isDefault'] } },
      ],
    });
    if (!user || !user.isActive || user.deletedAt) {
      return res.status(401).json({ error: 'Invalid or inactive user.' });
    }
    req.user = user;
    req.companyId = user.companyId || null;
    req.userCompanies = (user.companies || []).map(c => ({ id: c.id, name: c.name, code: c.code, isDefault: c.UserCompany?.isDefault }));

    // Allow company switching via X-Company-Id header
    const headerCompanyId = req.headers['x-company-id'];
    if (headerCompanyId) {
      const requestedId = parseInt(headerCompanyId);
      const isSuperAdmin = user.role?.code === 'SUPER_ADMIN';
      const userCompanyIds = req.userCompanies.map(c => c.id);
      if (isSuperAdmin || userCompanyIds.includes(requestedId)) {
        req.companyId = requestedId;
      }
    }

    req.permissions = (user.role?.rolePerms || []).map((rp) => rp.permission?.code).filter(Boolean);
    next();
  } catch (err) {
    if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Invalid or expired token.' });
    }
    res.status(500).json({ error: err.message });
  }
}

export function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'Authentication required.' });
    const roleCode = req.user.role?.code || '';
    if (allowedRoles.includes(roleCode)) return next();
    res.status(403).json({ error: 'Insufficient permissions.' });
  };
}

export function requirePermission(...permissionCodes) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'Authentication required.' });
    const roleCode = req.user.role?.code || '';
    if (roleCode === 'SUPER_ADMIN' || roleCode === 'ADMIN') return next();
    const perms = req.permissions || [];
    const hasPerm = permissionCodes.some((p) => perms.includes(p));
    if (hasPerm) return next();
    res.status(403).json({ error: 'Permission denied.' });
  };
}
