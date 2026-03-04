/**
 * Simple in-memory cache with TTL.
 * Keeps us from hammering OMDb/TMDb on repeated lookups.
 * In production you'd use Redis, but this is fine for a demo.
 */

const store = new Map();
const DEFAULT_TTL = 1000 * 60 * 30; // 30 minutes

export function get(key) {
  const entry = store.get(key);
  if (!entry) return null;

  // check if expired
  if (Date.now() > entry.expiresAt) {
    store.delete(key);
    return null;
  }
  return entry.data;
}

export function set(key, data, ttl = DEFAULT_TTL) {
  store.set(key, {
    data,
    expiresAt: Date.now() + ttl,
  });
}

export function clear() {
  store.clear();
}

export default { get, set, clear };
