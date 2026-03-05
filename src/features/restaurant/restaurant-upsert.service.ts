/**
 * Restaurant Service Layer - Upsert Extension
 * 
 * Upsert function for Google Places import to handle data repair
 */

import prisma from '@/lib/db'
import { Prisma } from '@prisma/client'
import { CreateRestaurantInput } from './restaurant.types'

/**
 * Upsert restaurant: Create new or update existing by googlePlaceId
 * Used for Google Places import to repair incomplete data
 * 
 * @param data - Restaurant data with googlePlaceId
 * @returns Restaurant ID (new or existing)
 */
export async function upsertRestaurantByGooglePlaceId(
    data: CreateRestaurantInput
): Promise<{ id: string; isNew: boolean }> {
    const { location, googlePlaceId, categories, status, isVerified, coverVideoUrl, ...restaurantData } = data

    if (!googlePlaceId) {
        throw new Error('googlePlaceId is required for upsert operation')
    }

    // Check if restaurant exists
    const existing = await prisma.restaurant.findUnique({
        where: { googlePlaceId },
        select: { id: true }
    })

    if (existing) {
        // Update existing restaurant with fresh data from Google
        await prisma.$executeRaw`
            UPDATE restaurants
            SET 
                name = ${restaurantData.name},
                address = ${restaurantData.address},
                "imageUrl" = ${restaurantData.imageUrl ?? null},
                description = ${restaurantData.description ?? null},
                location = ST_SetSRID(ST_MakePoint(${location.lng}, ${location.lat}), 4326),
                categories = ${categories ? Prisma.sql`ARRAY[${Prisma.join(categories.map((c: string) => Prisma.sql`${c}`), ',')}]::text[]` : Prisma.sql`ARRAY[]::text[]`},
                "updatedAt" = NOW()
            WHERE "googlePlaceId" = ${googlePlaceId}
        `

        return { id: existing.id, isNew: false }
    }

    // Create new restaurant
    const result = await prisma.$queryRaw<Array<{ id: string }>>`
        INSERT INTO restaurants (
            id, name, slug, "googlePlaceId", description, address, phone, "imageUrl", location, categories, status, "isVerified", "coverVideoUrl", "ownerId", "createdAt", "updatedAt"
        ) VALUES (
            gen_random_uuid()::text,
            ${restaurantData.name},
            ${restaurantData.slug},
            ${googlePlaceId},
            ${restaurantData.description ?? null},
            ${restaurantData.address},
            ${restaurantData.phone},
            ${restaurantData.imageUrl ?? null},
            ST_SetSRID(ST_MakePoint(${location.lng}, ${location.lat}), 4326),
            ${categories ? Prisma.sql`ARRAY[${Prisma.join(categories.map((c: string) => Prisma.sql`${c}`), ',')}]::text[]` : Prisma.sql`ARRAY[]::text[]`},
            ${status ?? 'DRAFT'}::"RestaurantStatus",
            ${isVerified ?? false},
            ${coverVideoUrl ?? null},
            ${restaurantData.ownerId},
            NOW(),
            NOW()
        )
        RETURNING id
    `

    return { id: result[0].id, isNew: true }
}
