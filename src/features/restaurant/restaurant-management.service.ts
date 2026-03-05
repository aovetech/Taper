/**
 * Restaurant Management Service Layer
 * 
 * Handles manual restaurant creation and updates (separate from Google import)
 * Following SRP: Service handles data operations only
 */

import prisma from '@/lib/db'
import { Prisma } from '@prisma/client'
import { RestaurantStatus } from './restaurant.types'

export interface ManualRestaurantInput {
    name: string
    slug: string
    description?: string
    address: string
    phone: string
    imageUrl?: string
    coverVideoUrl?: string
    location: { lat: number; lng: number }
    ownerId: string
    categories: string[]
    status?: RestaurantStatus
}

export interface ProductInput {
    name: string
    description?: string
    price: number
    imageUrl?: string
    category?: string
    isAvailable?: boolean
    // Offers & Bundles
    isFeatured?: boolean
    discountPrice?: number | null
    isBundle?: boolean
    bundleItemIds?: string[]
}

/**
 * Create a manual restaurant (without Google Place ID)
 * @param data - Restaurant data
 * @returns Restaurant ID
 */
export async function createManualRestaurant(data: ManualRestaurantInput): Promise<string> {
    const { location, categories, status, ...restaurantData } = data

    // Use raw query to insert with PostGIS geometry
    const result = await prisma.$queryRaw<Array<{ id: string }>>`
        INSERT INTO restaurants (
            id, name, slug, "googlePlaceId", description, address, phone, "imageUrl", 
            "coverVideoUrl", location, categories, status, "isVerified", "ownerId", 
            "createdAt", "updatedAt"
        ) VALUES (
            gen_random_uuid()::text,
            ${restaurantData.name},
            ${restaurantData.slug},
            NULL,  -- Manual restaurants have no Google Place ID
            ${restaurantData.description ?? null},
            ${restaurantData.address},
            ${restaurantData.phone},
            ${restaurantData.imageUrl ?? null},
            ${restaurantData.coverVideoUrl ?? null},
            ST_SetSRID(ST_MakePoint(${location.lng}, ${location.lat}), 4326),
            ${categories.length > 0 ? Prisma.sql`ARRAY[${Prisma.join(categories.map(c => Prisma.sql`${c}`), ',')}]::text[]` : Prisma.sql`ARRAY[]::text[]`},
            ${status ?? 'DRAFT'}::"RestaurantStatus",
            false,  -- Manual restaurants start unverified
            ${restaurantData.ownerId},
            NOW(),
            NOW()
        )
        RETURNING id
    `

    return result[0].id
}

/**
 * Update restaurant (works for both Google-imported and manual)
 * @param id - Restaurant ID
 * @param data - Partial restaurant data to update
 */
export async function updateRestaurant(
    id: string,
    data: Partial<{
        name: string
        description: string
        address: string
        phone: string
        imageUrl: string | null
        coverVideoUrl: string | null
        promoImages: string[]
        location: { lat: number; lng: number }
        categories: string[]
        status: RestaurantStatus
    }>
): Promise<void> {
    const updates: string[] = []
    const values: (string | number | string[] | null)[] = []

    if (data.name !== undefined) {
        updates.push(`name = $${values.length + 1}`)
        values.push(data.name)
    }
    if (data.description !== undefined) {
        updates.push(`description = $${values.length + 1}`)
        values.push(data.description)
    }
    if (data.address !== undefined) {
        updates.push(`address = $${values.length + 1}`)
        values.push(data.address)
    }
    if (data.phone !== undefined) {
        updates.push(`phone = $${values.length + 1}`)
        values.push(data.phone)
    }
    if (data.imageUrl !== undefined) {
        updates.push(`"imageUrl" = $${values.length + 1}`)
        values.push(data.imageUrl)
    }
    if (data.coverVideoUrl !== undefined) {
        updates.push(`"coverVideoUrl" = $${values.length + 1}`)
        values.push(data.coverVideoUrl)
    }
    if (data.status !== undefined) {
        updates.push(`status = $${values.length + 1}::"RestaurantStatus"`)
        values.push(data.status)
    }
    if (data.location !== undefined) {
        updates.push(`location = ST_SetSRID(ST_MakePoint($${values.length + 1}, $${values.length + 2}), 4326)`)
        values.push(data.location.lng, data.location.lat)
    }
    if (data.categories !== undefined) {
        updates.push(`categories = $${values.length + 1}::text[]`)
        values.push(data.categories)
    }
    if (data.promoImages !== undefined) {
        updates.push(`"promoImages" = $${values.length + 1}::text[]`)
        values.push(data.promoImages)
    }

    if (updates.length === 0) return

    updates.push(`"updatedAt" = NOW()`)
    values.push(id)

    const query = `
        UPDATE restaurants 
        SET ${updates.join(', ')}
        WHERE id = $${values.length}
    `

    await prisma.$executeRawUnsafe(query, ...values)
}

/**
 * Delete restaurant
 * @param id - Restaurant ID
 */
export async function deleteRestaurant(id: string): Promise<void> {
    await prisma.restaurant.delete({
        where: { id }
    })
}



/**
 * Create product for a restaurant
 * @param restaurantId - Restaurant ID
 * @param data - Product data
 * @returns Product ID
 */
export async function createProduct(restaurantId: string, data: ProductInput): Promise<string> {
    const product = await prisma.product.create({
        data: {
            name: data.name,
            description: data.description,
            price: data.price,
            imageUrl: data.imageUrl,
            category: data.category,
            isAvailable: data.isAvailable ?? true,
            restaurantId,
            // Offers & Bundles
            isFeatured: data.isFeatured ?? false,
            discountPrice: data.discountPrice,
            isBundle: data.isBundle ?? false,
            // Connect bundle items if provided
            bundleItems: data.bundleItemIds && data.bundleItemIds.length > 0
                ? { connect: data.bundleItemIds.map(id => ({ id })) }
                : undefined
        }
    })

    return product.id
}

/**
 * Update product
 * @param productId - Product ID
 * @param data - Partial product data
 */
export async function updateProduct(productId: string, data: Partial<ProductInput>): Promise<void> {
    const updateData: Prisma.ProductUpdateInput = {
        ...(data.name !== undefined && { name: data.name }),
        ...(data.description !== undefined && { description: data.description }),
        ...(data.price !== undefined && { price: data.price }),
        ...(data.imageUrl !== undefined && { imageUrl: data.imageUrl }),
        ...(data.category !== undefined && { category: data.category }),
        ...(data.isAvailable !== undefined && { isAvailable: data.isAvailable }),
        // Offers & Bundles
        ...(data.isFeatured !== undefined && { isFeatured: data.isFeatured }),
        ...(data.discountPrice !== undefined && { discountPrice: data.discountPrice }),
        ...(data.isBundle !== undefined && { isBundle: data.isBundle }),
    }

    // Handle bundle items update if provided
    if (data.bundleItemIds !== undefined) {
        // Reset connections first (set: []) then connect new ones to avoid stale relations
        // Or better: use set directly which replaces all relations
        updateData.bundleItems = {
            set: data.bundleItemIds.map(id => ({ id }))
        }
    }

    await prisma.product.update({
        where: { id: productId },
        data: updateData
    })
}

/**
 * Delete product
 * @param productId - Product ID
 */
export async function deleteProduct(productId: string): Promise<void> {
    await prisma.product.delete({
        where: { id: productId }
    })
}

/**
 * Get all products for a restaurant
 * @param restaurantId - Restaurant ID
 * @returns Array of products
 */
export async function getProductsByRestaurant(restaurantId: string): Promise<Prisma.ProductGetPayload<{}>[]> {
    return await prisma.product.findMany({
        where: { restaurantId },
        orderBy: { createdAt: 'desc' }
    })
}

/**
 * Get single product by ID
 * @param productId - Product ID
 */
export async function getProductById(productId: string): Promise<Prisma.ProductGetPayload<{
    include: { restaurant: { select: { id: true; name: true } } }
}> | null> {
    return await prisma.product.findUnique({
        where: { id: productId },
        include: { restaurant: { select: { id: true, name: true } } }
    })
}
