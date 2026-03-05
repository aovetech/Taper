/**
 * Restaurant Utility Functions
 *
 * Pure helper functions for the restaurant feature.
 * Following SRP: logic is extracted here, components stay "dumb".
 */

import {
    DISTANCE_THRESHOLD_KM_TO_METERS,
    METERS_IN_KM,
} from '../restaurant.constants'

/**
 * Formats a distance in kilometers into a human-friendly string.
 *
 * - Below DISTANCE_THRESHOLD_KM_TO_METERS (1 km): displays in meters (e.g. "40 m")
 * - At or above threshold: displays in km with one decimal (e.g. "1.2 km")
 *
 * @param distanceInKm - Distance value in kilometers (must be a number)
 * @returns Formatted distance string
 */
export function formatDistance(distanceInKm: number): string {
    if (distanceInKm < DISTANCE_THRESHOLD_KM_TO_METERS) {
        const meters = Math.round(distanceInKm * METERS_IN_KM)
        return `${meters} m`
    }

    return `${distanceInKm.toFixed(1)} km`
}
