/**
 * Rider Domain Constants
 *
 * Central source of truth for all rider-related business configuration.
 * Following Configuration-over-Logic: No magic numbers in logic files.
 */

// ─── Earnings ─────────────────────────────────────────────────

/** Commission rate the rider earns per order (15% of total) */
export const RIDER_COMMISSION_RATE = 0.15

// ─── Batch Limits ─────────────────────────────────────────────

/** Maximum orders a rider can hold in a single delivery batch */
export const MAX_ORDERS_PER_BATCH = 99

// ─── Timer Thresholds ─────────────────────────────────────────

/** Minutes before an unassigned order triggers a "waiting" alert */
export const WAITING_THRESHOLD_MINUTES = 8

/** Target delivery time (minutes) before an alert is triggered */
export const DELIVERY_TARGET_MINUTES = 15

// ─── Feedback Templates ───────────────────────────────────────

/** Default feedback message sent by rider when notified about delay */
export const DEFAULT_RIDER_FEEDBACK_MESSAGE = 'Rider: Sigo en reparto, llego pronto.'

// ─── Placeholder Values ───────────────────────────────────────

/**
 * Placeholder on-time percentage until real SLA tracking is implemented.
 *
 * TODO: Replace with real calculation once delivery SLA tracking is in place.
 */
export const PLACEHOLDER_ON_TIME_PERCENTAGE = 98

// ─── Incident Reporting ───────────────────────────────────────

/** Prefix prepended to rider-reported incidents in Order.delayMessage */
export const RIDER_INCIDENT_PREFIX = '[Incidencia Rider]'

/**
 * Quick-action categories available in the rider support page.
 * Lookup table: label → { icon, color, bgColor } for UI rendering.
 * Adding a new category = one new entry here (Principle 7: Lookup Tables).
 */
export const RIDER_INCIDENT_CATEGORIES = [
    { icon: 'build', label: 'Avería Vehículo', color: 'text-orange-400', bgColor: 'bg-orange-400/10' },
    { icon: 'person_off', label: 'Cliente Ausente', color: 'text-yellow-400', bgColor: 'bg-yellow-400/10' },
    { icon: 'wrong_location', label: 'Dirección Incorrecta', color: 'text-red-400', bgColor: 'bg-red-400/10' },
    { icon: 'restaurant', label: 'Problema Restaurante', color: 'text-purple-400', bgColor: 'bg-purple-400/10' },
] as const

/** Type for a single incident category entry */
export type RiderIncidentCategory = typeof RIDER_INCIDENT_CATEGORIES[number]
