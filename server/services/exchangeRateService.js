/**
 * Exchange Rate Service - Fetches live rates from free APIs
 * Returns rates as "INR per 1 unit" - e.g. USD: 90.9 means 1 USD = 90.9 INR
 */

import fetch from 'node-fetch';

const RATE_APIS = [
  {
    name: 'Frankfurter',
    url: 'https://api.frankfurter.app/latest?from=INR&to=USD,EUR,GBP,JPY,AED,SAR,CHF,CAD,AUD,CNY,SGD',
    transform: (data) => {
      const rates = { INR: 1 };
      for (const [curr, value] of Object.entries(data.rates || {})) {
        rates[curr] = Math.round((1 / value) * 10000) / 10000;
      }
      return rates;
    },
  },
  {
    name: 'ExchangeRate-API',
    url: 'https://api.exchangerate-api.com/v4/latest/INR',
    transform: (data) => {
      const rates = {};
      for (const [curr, value] of Object.entries(data.rates || {})) {
        rates[curr] = curr === 'INR' ? 1 : Math.round((1 / value) * 10000) / 10000;
      }
      return rates;
    },
  },
];

// Static fallback when APIs are unavailable
const FALLBACK_RATES = {
  INR: 1, USD: 83.25, EUR: 90.5, GBP: 105.75, JPY: 0.58,
  AED: 22.67, SAR: 22.2, CHF: 94.5, CAD: 61.5, AUD: 54.2,
  CNY: 11.5, SGD: 62,
};

export async function fetchLiveRates() {
  for (const api of RATE_APIS) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 8000);
      const response = await fetch(api.url, { signal: controller.signal });
      clearTimeout(timeout);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      if (data && data.rates && Object.keys(data.rates).length > 0) {
        const rates = api.transform(data);
        if (rates && typeof rates === 'object') {
          return { base: 'INR', rates, date: (data.date || new Date().toISOString().slice(0, 10)) };
        }
      }
    } catch (err) {
      console.warn(`[ExchangeRate] ${api.name} failed:`, err?.message || err);
    }
  }
  console.warn('[ExchangeRate] Using fallback rates');
  return { base: 'INR', rates: { ...FALLBACK_RATES }, date: new Date().toISOString().slice(0, 10) };
}
