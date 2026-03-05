/**
 * Restaurant Service Layer
 * 
 * Following SRP: Service only retrieves data, no business logic
 * Following Repository Pattern: Database access is isolated here
 * 
 * This is the CORE geospatial service that leverages PostGIS capabilities
 */

import prisma from '@/lib/db'
import { Prisma } from '@prisma/client'
import {
  Point,
  RestaurantWithDistance,
  RestaurantWithLocation,
  CreateRestaurantInput,
  RestaurantStatus,
} from './restaurant.types'

/** PostGIS geometry returned by ST_AsText (WKT string format) */
type PostGISGeometry = string | Record<string, unknown>

/**
 * Converts a PostGIS Point geometry to a TypeScript Point object
 * PostGIS returns geometry as WKB (Well-Known Binary) or EWKT (Extended Well-Known Text)
 */
function parsePostGISPoint(geom: PostGISGeometry): Point {
  // PostGIS ST_AsText returns format: "POINT(lng lat)"
  if (typeof geom === 'string') {
    const match = geom.match(/POINT\(([^ ]+) ([^ ]+)\)/)
    if (match) {
      return {
        lng: parseFloat(match[1]),
        lat: parseFloat(match[2]),
      }
    }
  }
  throw new Error('Invalid PostGIS Point format')
}

/**
 * Creates a PostGIS Point geometry from latitude and longitude
 * Format: ST_SetSRID(ST_MakePoint(longitude, latitude), 4326)
 * 
 * IMPORTANT: PostGIS uses (longitude, latitude) order, not (lat, lng)!
 */
export function createPostGISPoint(lat: number, lng: number): string {
  return `ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326)`
}

/**
 * Get restaurants within a specified radius of a location
 * 
 * This is the CORE geospatial function that leverages PostGIS capabilities:
 * - ST_DWithin: Efficiently finds points within a distance (uses spatial index)
 * - ST_Distance: Calculates actual distance between two points
 * - Geography type: Ensures accurate distance calculations on Earth's surface
 * 
 * @param lat - Latitude of the search center
 * @param lng - Longitude of the search center
 * @param radiusInKm - Search radius in kilometers
 * @param category - Optional category filter (uses PostgreSQL array contains)
 * @returns Array of restaurants sorted by distance (closest first)
 */
export async function getRestaurantsByLocation(
  lat: number,
  lng: number,
  radiusInKm: number,
  category?: string
): Promise<RestaurantWithDistance[]> {
  // Validate inputs
  if (lat < -90 || lat > 90) {
    throw new Error('Latitude must be between -90 and 90')
  }
  if (lng < -180 || lng > 180) {
    throw new Error('Longitude must be between -180 and 180')
  }
  if (radiusInKm <= 0) {
    throw new Error('Radius must be greater than 0')
  }

  /**
   * CRITICAL QUERY EXPLANATION:
   * 
   * 1. ST_SetSRID(ST_MakePoint($2, $1), 4326)::geography
   *    - Creates a point from lng, lat (note the order!)
   *    - Sets SRID to 4326 (WGS84 coordinate system)
   *    - Casts to geography for accurate Earth-surface calculations
   * 
   * 2. ST_DWithin(location::geography, point, $3 * 1000)
   *    - Checks if restaurant location is within radius
   *    - Multiplies by 1000 to convert km to meters
   *    - Uses spatial index (GIST) for performance
   * 
   * 3. ST_Distance(location::geography, point) / 1000
   *    - Calculates actual distance in meters, then converts to km
   *    - Returns accurate geodesic distance
   * 
   * 4. Category Filtering (when provided):
   *    - Uses PostgreSQL array contains operator (= ANY)
   *    - Checks if category exists in the categories array
   *    - Supports multi-tag filtering
   * 
   * 5. Gatekeeping: Only ACTIVE restaurants are returned
   *    - status = 'ACTIVE' filter ensures only verified partners are visible
   * 
   * 6. ORDER BY distance
   *    - Sorts results by proximity (closest first)
   */

  // Build the category filter condition using PostgreSQL array contains
  const categoryFilter = category && category !== 'all' && category !== 'custom_order'
    ? Prisma.sql`AND ${category}::text = ANY(categories)`
    : Prisma.empty

  const results = await prisma.$queryRaw<
    Array<{
      id: string
      name: string
      slug: string
      googlePlaceId: string | null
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
      location: string
      distance: number
      createdAt: Date
      updatedAt: Date
    }>
  >`
    SELECT 
      id,
      name,
      slug,
      "googlePlaceId",
      description,
      address,
      phone,
      "imageUrl",
      "isActive",
      status,
      "isVerified",
      "coverVideoUrl",
      categories,
      "promoImages",
      ST_AsText(location) as location,
      ST_Distance(
        location::geography,
        ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326)::geography
      ) / 1000 as distance,
      "createdAt",
      "updatedAt"
    FROM restaurants
    WHERE 
      "isActive" = true
      AND status = 'ACTIVE'
      AND ST_DWithin(
        location::geography,
        ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326)::geography,
        ${radiusInKm * 1000}
      )
      ${categoryFilter}
    ORDER BY distance ASC
  `

  // Transform results to include parsed location and typed distance
  return results.map((restaurant) => ({
    ...restaurant,
    location: parsePostGISPoint(restaurant.location),
    distanceInKm: Number(restaurant.distance.toFixed(2)),
  }))
}

/**
 * Get a single restaurant by ID with its location
 */
export async function getRestaurantById(id: string): Promise<RestaurantWithLocation | null> {
  const result = await prisma.$queryRaw<
    Array<{
      id: string
      name: string
      slug: string
      googlePlaceId: string | null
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
      location: string
      ownerId: string
      createdAt: Date
      updatedAt: Date
    }>
  >`
    SELECT 
      id,
      name,
      slug,
      "googlePlaceId",
      description,
      address,
      phone,
      "imageUrl",
      "isActive",
      status,
      "isVerified",
      "coverVideoUrl",
      categories,
      "promoImages",
      ST_AsText(location) as location,
      "ownerId",
      "createdAt",
      "updatedAt"
    FROM restaurants
    WHERE id = ${id}
    LIMIT 1
  `

  if (result.length === 0) {
    return null
  }

  const restaurant = result[0]
  return {
    ...restaurant,
    location: parsePostGISPoint(restaurant.location),
  }
}

/**
 * Create a new restaurant with geospatial location and categories
 */
export async function createRestaurant(data: CreateRestaurantInput): Promise<number> {
  const { location, googlePlaceId, categories, status, isVerified, coverVideoUrl, ...restaurantData } = data

  // Use raw query to insert with PostGIS geometry and categories array
  const result = await prisma.$executeRaw`
    INSERT INTO restaurants (
      id, name, slug, "googlePlaceId", description, address, phone, "imageUrl", location, categories, status, "isVerified", "coverVideoUrl", "ownerId", "createdAt", "updatedAt"
    ) VALUES (
      gen_random_uuid()::text,
      ${restaurantData.name},
      ${restaurantData.slug},
      ${googlePlaceId ?? null},
      ${restaurantData.description ?? null},
      ${restaurantData.address},
      ${restaurantData.phone},
      ${restaurantData.imageUrl ?? null},
      ST_SetSRID(ST_MakePoint(${location.lng}, ${location.lat}), 4326),
      ${categories && categories.length > 0 ? Prisma.sql`ARRAY[${Prisma.join(categories.map((c: string) => Prisma.sql`${c}`), ',')}]::text[]` : Prisma.sql`ARRAY[]::text[]`},
      ${status ?? 'DRAFT'}::"RestaurantStatus",
      ${isVerified ?? false},
      ${coverVideoUrl ?? null},
      ${restaurantData.ownerId},
      NOW(),
      NOW()
    )
  `

  return result
}
