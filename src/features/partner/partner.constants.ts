/**
 * Partner Domain Constants
 *
 * Central source of truth for all partner-zone business configuration.
 * Following Configuration-over-Logic: No magic strings/numbers in logic files.
 */

// ─── Dashboard ────────────────────────────────────────────────

/** Time window in milliseconds for the partner dashboard (24 hours) */
export const DASHBOARD_TIME_WINDOW_MS = 24 * 60 * 60 * 1000

// ─── Incident Resolution ──────────────────────────────────────

/** Prefix used to mark resolved incidents in delayMessage */
export const INCIDENT_RESOLVED_PREFIX = '[RESUELTO]'
