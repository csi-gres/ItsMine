import { createClient } from '@supabase/supabase-js';

export const APP_CONFIG = {
  SUPABASE_URL: 'https://flalymcjyikdofwaklgn.supabase.co',
  SUPABASE_ANON_KEY:
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZsYWx5bWNqeWlrZG9md2FrbGduIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ3ODYwOTEsImV4cCI6MjA5MDM2MjA5MX0.czvFwanHvGcqrmsXyQIEixlhRlRJBMbiNbgeAIpUOHQ',
  CACHE_TTL_MS: 10 * 60 * 1000,
  SITE_URL: 'https://csi.griet.ac.in',
};

export const sb = createClient(APP_CONFIG.SUPABASE_URL, APP_CONFIG.SUPABASE_ANON_KEY);

/**
 * Tiny in-memory + sessionStorage cache, ported from the old utils.js `cache` helper.
 * Kept so pages migrated later can reuse the same cache.get/set calls.
 */
const memCache = new Map();

export const cache = {
  get(key) {
    const hit = memCache.get(key);
    if (hit && Date.now() - hit.t < APP_CONFIG.CACHE_TTL_MS) return hit.v;
    try {
      const raw = sessionStorage.getItem(`csi_cache_${key}`);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (Date.now() - parsed.t > APP_CONFIG.CACHE_TTL_MS) return null;
      memCache.set(key, parsed);
      return parsed.v;
    } catch {
      return null;
    }
  },
  set(key, value) {
    const entry = { t: Date.now(), v: value };
    memCache.set(key, entry);
    try {
      sessionStorage.setItem(`csi_cache_${key}`, JSON.stringify(entry));
    } catch {
      /* storage full / disabled — in-memory cache still works */
    }
  },
};
