/**
 * Dynamic Maintenance Scheduling Engine
 * Calculates last_done, next_due, overdue based on interval types:
 * RUNNING_HOURS, DAYS, WEEKS, MONTHS, YEARS, CONDITION_BASED
 */

const INTERVAL_TYPES = ['RUNNING_HOURS', 'DAYS', 'WEEKS', 'MONTHS', 'YEARS', 'CONDITION_BASED'];

function addDays(date, days) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

function addMonths(date, months) {
  const d = new Date(date);
  d.setMonth(d.getMonth() + months);
  return d;
}

function addYears(date, years) {
  const d = new Date(date);
  d.setFullYear(d.getFullYear() + years);
  return d;
}

export function calculateNextDue(schedule, componentRunningHours = null) {
  const { intervalType, intervalValue, lastDoneAt, lastDoneHours } = schedule;
  const baseDate = lastDoneAt ? new Date(lastDoneAt) : new Date();
  const baseHours = lastDoneHours ? Number(lastDoneHours) : (componentRunningHours || 0);

  switch (intervalType) {
    case 'RUNNING_HOURS':
      return {
        nextDueAt: null,
        nextDueHours: baseHours + intervalValue,
        isOverdue: componentRunningHours !== null && componentRunningHours >= baseHours + intervalValue,
      };
    case 'DAYS':
      const nextDay = addDays(baseDate, intervalValue);
      return {
        nextDueAt: nextDay,
        nextDueHours: null,
        isOverdue: new Date() > nextDay,
      };
    case 'WEEKS':
      const nextWeek = addDays(baseDate, intervalValue * 7);
      return {
        nextDueAt: nextWeek,
        nextDueHours: null,
        isOverdue: new Date() > nextWeek,
      };
    case 'MONTHS':
      const nextMonth = addMonths(baseDate, intervalValue);
      return {
        nextDueAt: nextMonth,
        nextDueHours: null,
        isOverdue: new Date() > nextMonth,
      };
    case 'YEARS':
      const nextYear = addYears(baseDate, intervalValue);
      return {
        nextDueAt: nextYear,
        nextDueHours: null,
        isOverdue: new Date() > nextYear,
      };
    case 'CONDITION_BASED':
      return {
        nextDueAt: null,
        nextDueHours: null,
        isOverdue: false,
      };
    default:
      return { nextDueAt: null, nextDueHours: null, isOverdue: false };
  }
}

export function recalculateSchedule(schedule, component) {
  const componentHours = component?.runningHours ? Number(component.runningHours) : null;
  const result = calculateNextDue(schedule, componentHours);
  return {
    nextDueAt: result.nextDueAt,
    nextDueHours: result.nextDueHours,
    isOverdue: result.isOverdue,
  };
}

export { INTERVAL_TYPES };
