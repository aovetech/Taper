/**
 * Google Places Import Service
 * 
 * Following SRP: Service handles Google API calls and data transformation
 * Following Repository Pattern: Database access isolated
 */

import prisma from '@/lib/db'
import { createRestaurant } from '@/features/restaurant/restaurant.service'
import { hash } from 'bcryptjs'
import { GooglePlaceResult, ImportStats, ImportConfig } from './google-import.types'
import { refineCategories } from '@/features/restaurant/utils/category-utils'
import { RESTAURANT_CATEGORIES } from '@/features/restaurant/restaurant.constants'

const BAILEN_CONFIG: ImportConfig = {
    centerLat: 38.0897,
    centerLng: -3.7803,
    radiusMeters: 2000,
    placeTypes: [
        'restaurant', 'meal_takeaway', 'meal_delivery', 'bakery', 'cafe',
        'pharmacy', 'drugstore',
        'pet_store', 'veterinary_care',
        'florist',
        'clothing_store', // For baby/kids
        'electronics_store'
    ]
}

const GOOGLE_API_KEY = process.env.GOOGLE_PLACES_API_KEY || ''

if (!GOOGLE_API_KEY) {
    console.warn('⚠️ GOOGLE_PLACES_API_KEY is not set. Google Import features will fail.')
}

/**
 * Fetch places from Google Places API
 */
async function fetchGooglePlaces(type: string, config: ImportConfig): Promise<GooglePlaceResult[]> {
    const url = new URL('https://maps.googleapis.com/maps/api/place/nearbysearch/json')
    url.searchParams.set('location', `${config.centerLat},${config.centerLng}`)
    url.searchParams.set('radius', config.radiusMeters.toString())
    url.searchParams.set('type', type)
    url.searchParams.set('key', GOOGLE_API_KEY)

    try {
        const response = await fetch(url.toString())
        const data = await response.json()

        if (data.status !== 'OK' && data.status !== 'ZERO_RESULTS') {
            console.error(`Google API Error [${type}]:`, data.status, data.error_message)
            return []
        }

        return data.results || []
    } catch (error) {
        console.error(`Fetch error for type ${type}:`, error)
        return []
    }
}

/**
 * Generate URL-safe slug from restaurant name
 */
function generateSlug(name: string): string {
    return name
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '') // Remove diacritics
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .substring(0, 100) // Limit length
}

/**
 * Generate unique email for placeholder owner
 */
function generateOwnerEmail(slug: string): string {
    return `owner.${slug}@import.tupper.com`
}

/**
 * Get or create placeholder owner for imported restaurant
 */
async function getOrCreatePlaceholderOwner(
    restaurantName: string,
    slug: string,
    defaultPassword: string
): Promise<string> {
    const email = generateOwnerEmail(slug)

    let owner = await prisma.user.findUnique({
        where: { email }
    })

    if (!owner) {
        owner = await prisma.user.create({
            data: {
                email,
                name: `Dueño de ${restaurantName}`,
                password: defaultPassword,
                role: 'RESTAURANT',
                phone: 'PENDING_VERIFICATION'
            }
        })
    }

    return owner.id
}

/**
 * Check if restaurant already exists by Google Place ID or slug
 */
async function restaurantExists(placeId: string, slug: string): Promise<boolean> {
    const existing = await prisma.restaurant.findFirst({
        where: {
            OR: [
                { googlePlaceId: placeId },
                { slug: slug }
            ]
        }
    })

    return existing !== null
}

/**
 * Generate image URL from Google photo reference
 */
function getPhotoUrl(photoReference: string): string {
    return `https://maps.googleapis.com/maps/api/place/photo?maxwidth=800&photo_reference=${photoReference}&key=${GOOGLE_API_KEY}`
}

/**
 * Determine categories for a business based on Google Places types and name keywords
 * 
 * @param googleTypes - Array of Google Places types (e.g., ['restaurant', 'food'])
 * @param name - Business name for keyword detection
 * @returns Array of category IDs to assign
 */
function determineCategories(googleTypes: string[], name: string): string[] {
    const categories = new Set<string>()
    const nameLower = name.toLowerCase()

    // Import category configuration
    // Used directly from top-level import to avoid runtime require issues

    for (const category of RESTAURANT_CATEGORIES) {
        // Skip 'all' and special action categories
        if (category.id === 'all' || category.isSpecialAction) {
            continue
        }

        // Check Google Places type matching
        if (category.googleTypes && category.googleTypes.length > 0) {
            const hasMatchingType = category.googleTypes.some(
                (type: string) => googleTypes.includes(type)
            )
            if (hasMatchingType) {
                categories.add(category.id)
            }
        }

        // Check keyword matching in business name
        if (category.keywords && category.keywords.length > 0) {
            const hasMatchingKeyword = category.keywords.some((keyword: string) => {
                // Use regex word boundaries matches (e.g. "pet" matches "pet shop" but not "appetite")
                const regex = new RegExp(`\\b${keyword}\\b`, 'i')
                return regex.test(name)
            })
            if (hasMatchingKeyword) {
                categories.add(category.id)
            }
        }
    }

    return refineCategories(categories)
}

/**


/**
 * Map Google Place result to Restaurant creation data
 * DRY: Shared by both nearby search and text search
 * 
 * @param place - Google Place API result
 * @param defaultPassword - Hashed password for placeholder owner
 * @returns Restaurant creation data
 */
async function mapGooglePlaceToRestaurant(
    place: GooglePlaceResult,
    defaultPassword: string
): Promise<{
    name: string
    slug: string
    googlePlaceId: string
    description: string
    address: string
    phone: string
    imageUrl: string
    location: { lat: number; lng: number }
    ownerId: string
    categories: string[]
    status: 'DRAFT'
}> {
    const slug = generateSlug(place.name)

    // Get or create owner
    const ownerId = await getOrCreatePlaceholderOwner(
        place.name,
        slug,
        defaultPassword
    )

    // Prepare image URL
    const imageUrl = place.photos && place.photos.length > 0
        ? getPhotoUrl(place.photos[0].photo_reference)
        : 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800'

    // Prepare description
    const description = place.rating
        ? `Importado de Google Maps. Valoración: ${place.rating}/5 (${place.user_ratings_total || 0} reseñas).`
        : 'Restaurante importado de Google Maps.'

    // Determine categories based on Google Places types and name
    const categories = determineCategories(place.types || [], place.name)

    // Smart address resolution: textSearch uses formatted_address (more complete), nearbySearch uses vicinity
    const address = place.formatted_address || place.vicinity || 'Dirección pendiente de revisar'

    return {
        name: place.name,
        slug,
        googlePlaceId: place.place_id,
        description,
        address,
        phone: '+34000000000', // Placeholder
        imageUrl,
        location: {
            lat: place.geometry.location.lat,
            lng: place.geometry.location.lng
        },
        ownerId,
        categories,
        status: 'DRAFT'
    }
}


/**
 * Main sync function: Import restaurants from Google Places
 */
export async function syncBailenRestaurants(): Promise<ImportStats> {
    const stats: ImportStats = {
        totalFound: 0,
        created: 0,
        skipped: 0,
        errors: 0
    }

    // Hash password once for all placeholder users
    const defaultPassword = await hash('123456', 10)

    // Fetch all place types in parallel
    const allPlacesMap = new Map<string, GooglePlaceResult>()

    await Promise.all(
        BAILEN_CONFIG.placeTypes.map(async (type) => {
            const results = await fetchGooglePlaces(type, BAILEN_CONFIG)
            results.forEach(place => {
                // Use Map to deduplicate by place_id
                allPlacesMap.set(place.place_id, place)
            })
        })
    )

    stats.totalFound = allPlacesMap.size

    // Process each unique place
    for (const place of allPlacesMap.values()) {
        try {
            const slug = generateSlug(place.name)

            // Check if already exists
            if (await restaurantExists(place.place_id, slug)) {
                stats.skipped++
                continue
            }

            // Map Google Place to Restaurant data
            const restaurantData = await mapGooglePlaceToRestaurant(place, defaultPassword)

            // Create restaurant using existing service
            await createRestaurant(restaurantData)

            stats.created++

        } catch (error) {
            console.error(`Error importing ${place.name}:`, error)
            stats.errors++
        }
    }

    return stats
}

/**
 * Search for a specific restaurant by name using Google Text Search
 * @param query - Business name to search for
 * @returns First matching result or null
 */
export async function findRestaurantByName(query: string): Promise<GooglePlaceResult | null> {
    const url = new URL('https://maps.googleapis.com/maps/api/place/textsearch/json')
    url.searchParams.set('query', query)
    url.searchParams.set('location', `${BAILEN_CONFIG.centerLat},${BAILEN_CONFIG.centerLng}`)
    url.searchParams.set('radius', BAILEN_CONFIG.radiusMeters.toString())
    url.searchParams.set('key', GOOGLE_API_KEY)

    try {
        const response = await fetch(url.toString())
        const data = await response.json()

        if (data.status !== 'OK' || !data.results || data.results.length === 0) {
            return null
        }

        return data.results[0] // Return first match
    } catch (error) {
        console.error('Text search error:', error)
        return null
    }
}

/**
 * Import a single restaurant from text search result
 * Uses UPSERT strategy: creates new or updates existing to repair incomplete data
 * 
 * @param query - Business name to search for
 * @returns Success status and restaurant data or error message
 */
export async function importSingleRestaurant(query: string): Promise<{
    success: boolean
    restaurant?: { name: string; id: string }
    isNew?: boolean
    error?: string
}> {
    const place = await findRestaurantByName(query)

    if (!place) {
        return { success: false, error: 'No se encontró ningún negocio con ese nombre' }
    }

    const defaultPassword = await hash('123456', 10)
    const restaurantData = await mapGooglePlaceToRestaurant(place, defaultPassword)

    // Import upsert function
    const { upsertRestaurantByGooglePlaceId } = require('@/features/restaurant/restaurant-upsert.service')

    const result = await upsertRestaurantByGooglePlaceId(restaurantData)

    return {
        success: true,
        isNew: result.isNew,
        restaurant: {
            name: restaurantData.name,
            id: result.id
        }
    }
}
