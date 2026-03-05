/**
 * Client Domain Constants
 *
 * Central source of truth for all client-zone business configuration.
 * Following Configuration-over-Logic: No magic numbers in logic files.
 */

// ─── Delay Reporting ──────────────────────────────────────────

/** Minutes a client must wait before being allowed to report a delay */
export const DELAY_THRESHOLD_MINUTES = 30

// ─── Polling ──────────────────────────────────────────────────

/** Order tracking polling interval in milliseconds (15 seconds) */
export const POLLING_INTERVAL_MS = 15_000

// ─── Geolocation ──────────────────────────────────────────────

/** Default map center (Bailén, Jaén) — used as fallback when GPS is denied */
export const DEFAULT_MAP_CENTER = { lat: 38.0897, lng: -3.7803 } as const

/** Default search radius in kilometers */
export const DEFAULT_SEARCH_RADIUS_KM = 5

/** Timeout for the browser geolocation API in milliseconds (10 seconds) */
export const GEOLOCATION_TIMEOUT_MS = 10_000

/** Maximum age of a cached geolocation position in milliseconds (5 minutes) */
export const GEOLOCATION_MAX_AGE_MS = 300_000
