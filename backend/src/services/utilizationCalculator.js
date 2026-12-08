import { EngineHoursLog, DowntimeLog, UtilizationLog, FuelLog, Op } from '../models/index.js';

/**
 * Calculate daily utilization for an asset on a given date.
 * Aggregates data from EngineHoursLog and DowntimeLog to compute
 * operating hours, idle hours, down hours, and utilization percentage.
 *
 * @param {number} assetId - The asset to calculate for
 * @param {string} date - The date in YYYY-MM-DD format
 * @returns {Object} The created or updated UtilizationLog record
 */
export async function calculateDailyUtilization(assetId, date) {
  try {
    const dayStart = new Date(`${date}T00:00:00.000Z`);
    const dayEnd = new Date(`${date}T23:59:59.999Z`);

    // Get engine hours logs for the day
    const engineLogs = await EngineHoursLog.findAll({
      where: {
        assetId,
        recordedAt: { [Op.between]: [dayStart, dayEnd] },
      },
      order: [['recordedAt', 'ASC']],
    });

    let operatingHours = 0;
    let idleHours = 0;

    for (const log of engineLogs) {
      operatingHours += parseFloat(log.operatingHours || 0);
      idleHours += parseFloat(log.idleHours || 0);
    }

    // Get downtime logs overlapping this day
    const downtimeLogs = await DowntimeLog.findAll({
      where: {
        assetId,
        [Op.or]: [
          { startTime: { [Op.between]: [dayStart, dayEnd] } },
          { endTime: { [Op.between]: [dayStart, dayEnd] } },
          {
            startTime: { [Op.lte]: dayStart },
            [Op.or]: [
              { endTime: { [Op.gte]: dayEnd } },
              { endTime: null },
            ],
          },
        ],
      },
    });

    let downHours = 0;
    for (const dt of downtimeLogs) {
      if (dt.durationHours) {
        downHours += parseFloat(dt.durationHours);
      } else {
        const start = new Date(Math.max(new Date(dt.startTime).getTime(), dayStart.getTime()));
        const end = dt.endTime
          ? new Date(Math.min(new Date(dt.endTime).getTime(), dayEnd.getTime()))
          : dayEnd;
        downHours += (end - start) / (1000 * 60 * 60);
      }
    }

    // Cap downHours at 24
    downHours = Math.min(downHours, 24);

    // Get fuel consumed
    const fuelLogs = await FuelLog.findAll({
      where: {
        assetId,
        type: 'consumption',
        recordedAt: { [Op.between]: [dayStart, dayEnd] },
      },
    });

    let fuelConsumed = 0;
    for (const fl of fuelLogs) {
      fuelConsumed += parseFloat(fl.quantity || 0);
    }

    const totalAvailableHours = 24;
    const utilizationPercent = totalAvailableHours > 0
      ? Math.min(((operatingHours / totalAvailableHours) * 100), 100)
      : 0;

    // Upsert utilization log
    const [record, created] = await UtilizationLog.findOrCreate({
      where: { assetId, date },
      defaults: {
        assetId,
        date,
        operatingHours: operatingHours.toFixed(2),
        idleHours: idleHours.toFixed(2),
        downHours: downHours.toFixed(2),
        totalAvailableHours,
        utilizationPercent: utilizationPercent.toFixed(2),
        fuelConsumed: fuelConsumed.toFixed(2),
      },
    });

    if (!created) {
      await record.update({
        operatingHours: operatingHours.toFixed(2),
        idleHours: idleHours.toFixed(2),
        downHours: downHours.toFixed(2),
        totalAvailableHours,
        utilizationPercent: utilizationPercent.toFixed(2),
        fuelConsumed: fuelConsumed.toFixed(2),
      });
    }

    return record;
  } catch (err) {
    console.error('Utilization calculator error:', err);
    throw err;
  }
}

export default { calculateDailyUtilization };
