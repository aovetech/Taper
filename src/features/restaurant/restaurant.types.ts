/**
 * Type definitions for Restaurant domain
 * 
 * Centralized types following DRY principle
 */

export type RestaurantStatus = 'DRAFT' | 'ACTIVE' | 'ARCHIVED'

export interface Point {
    lat: number
    lng: number
}

export interface Restaurant {
    id: string
    name: string
    slug: string
    googlePlaceId: string | null  // Optional for manual restaurants
    description: string | null
    address: string
    phone: string
    imageUrl: string | null
    isActive: boolean
    status: RestaurantStatus
    isVerified: boolean
    coverVideoUrl: string | null
    categories: string[]
    promoImages: string[]
    ownerId: string
    createdAt: Date
    updatedAt: Date
}

export interface RestaurantWithDistance extends Omit<Restaurant, 'ownerId'> {
    location: Point
    distanceInKm: number
}

export interface RestaurantWithLocation extends Restaurant {
    location: Point
}

export interface CreateRestaurantInput {
    name: string
    slug: string
    googlePlaceId?: string
    description?: string
    address: string
    phone: string
    imageUrl?: string
    location: Point
    ownerId: string
    categories?: string[]  // Optional array of category IDs
    status?: RestaurantStatus  // Optional status (defaults to DRAFT)
    isVerified?: boolean  // Optional verification flag
    coverVideoUrl?: string  // Optional cover video for premium hero section
    promoImages?: string[]  // Optional promotional banner images
}

