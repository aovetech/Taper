/**
 * Type definitions for Google Places Import domain
 * 
 * Following DRY: Centralized types for Google API responses
 */

export interface GooglePlaceResult {
    place_id: string
    name: string
    vicinity?: string  // From nearbySearch
    formatted_address?: string  // From textSearch
    geometry: {
        location: {
            lat: number
            lng: number
        }
    }
    types: string[]
    photos?: {
        photo_reference: string
    }[]
    rating?: number
    user_ratings_total?: number
}

export interface ImportStats {
    totalFound: number
    created: number
    skipped: number
    errors: number
}

export interface ImportConfig {
    centerLat: number
    centerLng: number
    radiusMeters: number
    placeTypes: string[]
}
