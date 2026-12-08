/**
 * Multi-tenant scoping middleware and helpers.
 * SUPER_ADMIN users with no companyId can see all data.
 * All other users are scoped to their companyId.
 */

export function tenantScope(req, res, next) {
  const roleCode = req.user?.role?.code || '';
  if (roleCode === 'SUPER_ADMIN' && !req.companyId) {
    // Super admin without companyId can see everything
    req.tenantFilter = {};
  } else if (req.companyId) {
    req.tenantFilter = { companyId: req.companyId };
  } else {
    req.tenantFilter = {};
  }
  next();
}

/**
 * Returns a companyId filter object for use in Sequelize where clauses.
 * SUPER_ADMIN with no companyId returns {} (no filter).
 * Everyone else returns { companyId: <id> }.
 */
export function getCompanyFilter(req) {
  const roleCode = req.user?.role?.code || '';
  if (roleCode === 'SUPER_ADMIN' && !req.companyId) {
    return {};
  }
  if (req.companyId) {
    return { companyId: req.companyId };
  }
  return {};
}

export default tenantScope;
