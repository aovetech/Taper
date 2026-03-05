/**
 * Restaurant Card UI Types
 * 
 * Frontend-only types for enriched display data.
 * These do NOT modify the Prisma schema — they extend existing types
 * with simulated delivery metadata for premium UI rendering.
 */

import { RestaurantWithDistance } from './restaurant.types'

/** Simulated delivery metadata for card display */
export interface DeliveryMeta {
    deliveryFee: string       // e.g. "1.50€" or "Gratis"
    estimatedTime: string     // e.g. "20-30 min"
    rating: number | null     // e.g. 4.6
    ratingCount: number       // e.g. 250
}

/** Restaurant card data: base data + delivery meta for UI */
export interface RestaurantCardData extends RestaurantWithDistance {
    deliveryMeta: DeliveryMeta
}

/**
 * Generate simulated delivery metadata from restaurant data.
 * Uses deterministic seeding from restaurant name to keep values stable.
 * 
 * In a real app, this would come from the backend/DB.
 */
export function generateDeliveryMeta(restaurant: RestaurantWithDistance): DeliveryMeta {
    // Simple deterministic hash from name for stable "random" values
    let hash = 0
    for (let i = 0; i < restaurant.name.length; i++) {
        hash = ((hash << 5) - hash) + restaurant.name.charCodeAt(i)
        hash |= 0
    }
    const absHash = Math.abs(hash)

    const fees = ['Gratis', '0.99€', '1.49€', '1.99€', '2.49€']
    const times = ['15-25 min', '20-30 min', '25-35 min', '30-40 min', '35-45 min']

    const feeIndex = absHash % fees.length
    const timeIndex = (absHash >> 3) % times.length

    // Rating between 3.8 and 5.0
    const rating = Math.round((3.8 + (absHash % 13) / 10) * 10) / 10
    const ratingCount = 50 + (absHash % 450)

    return {
        deliveryFee: fees[feeIndex],
        estimatedTime: times[timeIndex],
        rating: Math.min(rating, 5.0),
        ratingCount,
    }
}

/**
 * Enrich an array of restaurants with display metadata.
 * Pure function — no side effects.
 */
export function enrichRestaurantsForDisplay(
    restaurants: RestaurantWithDistance[]
): RestaurantCardData[] {
    return restaurants.map((r) => ({
        ...r,
        deliveryMeta: generateDeliveryMeta(r),
    }))
}
