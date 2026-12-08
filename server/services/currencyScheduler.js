/**
 * Daily Currency Rate Update Scheduler
 * Runs every day at 6:00 AM to update all currency rates from live API
 */

import cron from 'node-cron';
import { updateAllRates } from '../storage/currencyStore.js';
import { fetchLiveRates } from './exchangeRateService.js';

export async function updateAllCurrencyRates() {
  try {
    const { rates } = await fetchLiveRates();
    const result = await updateAllRates(rates);
    console.log(`[Scheduler] Updated ${result.updated} currency rate(s) at ${new Date().toISOString()}`);
    return result;
  } catch (err) {
    console.error('[Scheduler] Currency update failed:', err.message);
    return { updated: 0 };
  }
}

export function startCurrencyScheduler() {
  // Run every day at 6:00 AM (Asia/Kolkata)
  cron.schedule('0 6 * * *', updateAllCurrencyRates, {
    timezone: 'Asia/Kolkata',
  });
  console.log('[Scheduler] Daily currency rate update scheduled at 6:00 AM (Asia/Kolkata)');
}
