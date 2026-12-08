import { AlertRule, Alert, Notification, User, Op } from '../models/index.js';

/**
 * Evaluate alert rules for a given asset and telemetry reading.
 * Checks all active AlertRules matching the asset and ruleType,
 * evaluates conditions, and creates Alert + Notification records when triggered.
 *
 * @param {number} assetId - The asset being evaluated
 * @param {string} telemetryType - e.g. 'temperature', 'fuel_level', 'engine_hours', 'speed'
 * @param {number} value - The current telemetry value
 * @returns {Array} Array of created alerts
 */
export async function evaluateAlertRules(assetId, telemetryType, value) {
  const createdAlerts = [];

  try {
    // Find all active rules matching this asset and telemetry type
    const rules = await AlertRule.findAll({
      where: {
        isActive: true,
        ruleType: telemetryType,
        [Op.or]: [
          { assetId },
          { assetId: null }, // Global rules
        ],
        deletedAt: null,
      },
    });

    for (const rule of rules) {
      const conditions = rule.conditions || {};
      let triggered = false;

      // Evaluate conditions
      if (conditions.threshold !== undefined) {
        const operator = conditions.operator || 'gt';
        switch (operator) {
          case 'gt': triggered = value > conditions.threshold; break;
          case 'gte': triggered = value >= conditions.threshold; break;
          case 'lt': triggered = value < conditions.threshold; break;
          case 'lte': triggered = value <= conditions.threshold; break;
          case 'eq': triggered = value === conditions.threshold; break;
          case 'neq': triggered = value !== conditions.threshold; break;
          default: triggered = value > conditions.threshold;
        }
      }

      if (!triggered) continue;

      // Check cooldown - don't re-fire if a recent alert exists for this rule
      const cooldownMs = (rule.cooldownMinutes || 60) * 60 * 1000;
      const recentAlert = await Alert.findOne({
        where: {
          alertRuleId: rule.id,
          assetId,
          createdAt: { [Op.gte]: new Date(Date.now() - cooldownMs) },
        },
        order: [['createdAt', 'DESC']],
      });

      if (recentAlert) continue;

      // Create Alert
      const alert = await Alert.create({
        type: telemetryType,
        title: `Alert: ${rule.name}`,
        message: `${rule.name} triggered for asset ${assetId}. Value: ${value}, Threshold: ${conditions.threshold}`,
        entityType: 'Asset',
        entityId: assetId,
        severity: rule.severity || 'Medium',
        companyId: rule.companyId,
        assetId,
        alertRuleId: rule.id,
        status: 'active',
      });

      createdAlerts.push(alert);

      // Create Notifications for specified users
      const notifyUserIds = rule.notifyUserIds || [];
      const notifyRoles = rule.notifyRoles || [];

      let userIds = [...notifyUserIds];

      // If roles specified, find users with those roles in the same company
      if (notifyRoles.length > 0) {
        const roleUsers = await User.findAll({
          where: {
            companyId: rule.companyId,
            isActive: true,
            deletedAt: null,
          },
          include: [{
            association: 'role',
            where: { code: { [Op.in]: notifyRoles } },
          }],
        });
        userIds = [...new Set([...userIds, ...roleUsers.map(u => u.id)])];
      }

      // Create a notification for each user
      for (const userId of userIds) {
        await Notification.create({
          userId,
          type: 'alert',
          title: alert.title,
          message: alert.message,
          link: `/alerts/${alert.id}`,
          companyId: rule.companyId,
          category: 'alert',
          priority: rule.severity === 'critical' ? 'high' : 'medium',
          actionUrl: `/alerts/${alert.id}`,
        });
      }
    }
  } catch (err) {
    console.error('Alert engine error:', err);
  }

  return createdAlerts;
}

export default { evaluateAlertRules };
