'use strict';
Object.defineProperty(exports, '__esModule', { value: true });
exports.fetchDevToArticles = fetchDevToArticles;
const DEV_TO_API_URL = process.env.DEV_TO_API_URL;
const DEV_TO_API_KEY = process.env.DEV_TO_API_KEY;
/** Fetch articles for the configured dev.to user. Returns [] on failure. */
async function fetchDevToArticles(limit) {
  try {
    const url = DEV_TO_API_URL || 'https://dev.to/api/articles/me/all';
    const res = await fetch(url, {
      headers: {
        'api-key': DEV_TO_API_KEY || '',
        Accept: 'application/vnd.forem.api-v1+json',
      },
    });
    if (!res.ok) return [];
    const data = await res.json();
    const published = data.filter((a) => a.published);
    return limit ? published.slice(0, limit) : published;
  } catch {
    return [];
  }
}
