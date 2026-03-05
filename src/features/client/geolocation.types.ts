/**
 * Geolocation Types
 *
 * Explicit interfaces for the useGeolocation hook state.
 * Following Type Safety (100%): No `any` types allowed.
 */

/** Simple lat/lng coordinate pair */
export interface Coordinates {
    lat: number
    lng: number
}

/** Full state exposed by the useGeolocation hook */
export interface GeolocationState {
    /** Current coordinates (real or default fallback) */
    coordinates: Coordinates
    /** Human-readable error message, null if no error */
    error: string | null
    /** True while the browser API is being queried */
    isLoading: boolean
    /** True when using the DEFAULT_MAP_CENTER fallback */
    isUsingDefault: boolean
}
