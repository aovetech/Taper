/**
 * Restaurant Management Server Actions
 * 
 * Handles authorization and orchestration for manual restaurant management
 * Following SRP: Actions handle auth, validation, and orchestration
 */

'use server'

import { auth } from '@/auth'
import { revalidatePath } from 'next/cache'
import {
    createManualRestaurant,
    updateRestaurant,
    deleteRestaurant,
    createProduct,
    updateProduct,
    deleteProduct,
    ManualRestaurantInput,
    ProductInput
} from './restaurant-management.service'
import { getRestaurantById } from './restaurant.service'
import { hash } from 'bcryptjs'

interface ActionResult<T = undefined> {
    success: boolean
    data?: T
    message?: string
    error?: string
}

/**
 * Create manual restaurant (ADMIN only)
 */
export async function createManualRestaurantAction(formData: FormData): Promise<ActionResult<{ id: string; name: string }>> {
    const session = await auth()

    // Authorization: Only ADMIN can create restaurants
    if (session?.user?.role !== 'ADMIN') {
        return {
            success: false,
            error: 'No autorizado. Solo administradores pueden crear restaurantes.'
        }
    }

    try {
        const name = formData.get('name') as string
        const description = formData.get('description') as string
        const address = formData.get('address') as string
        const phone = formData.get('phone') as string
        const imageUrl = formData.get('imageUrl') as string
        const coverVideoUrl = formData.get('coverVideoUrl') as string
        const lat = parseFloat(formData.get('lat') as string)
        const lng = parseFloat(formData.get('lng') as string)
        const categories = JSON.parse(formData.get('categories') as string || '[]')
        const promoImages = JSON.parse(formData.get('promoImages') as string || '[]')
        const status = (formData.get('status') as 'DRAFT' | 'ACTIVE') || 'DRAFT'

        // Validation
        if (!name || !address || !phone) {
            return { success: false, error: 'Nombre, dirección y teléfono son obligatorios' }
        }
        if (isNaN(lat) || lat < -90 || lat > 90) {
            return { success: false, error: 'Latitud inválida (debe estar entre -90 y 90)' }
        }
        if (isNaN(lng) || lng < -180 || lng > 180) {
            return { success: false, error: 'Longitud inválida (debe estar entre -180 y 180)' }
        }

        // Generate slug from name
        const slug = name
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '')

        // Create placeholder owner for manual restaurant
        const defaultPassword = await hash('123456', 10)
        const ownerEmail = `${slug}@tupper.local`

        // Check if owner already exists
        const { default: prisma } = await import('@/lib/db')
        let owner = await prisma.user.findUnique({ where: { email: ownerEmail } })

        if (!owner) {
            owner = await prisma.user.create({
                data: {
                    email: ownerEmail,
                    name: name,
                    password: defaultPassword,
                    role: 'RESTAURANT'
                }
            })
        }

        const restaurantData: ManualRestaurantInput & { promoImages?: string[] } = {
            name,
            slug,
            description: description || undefined,
            address,
            phone,
            imageUrl: imageUrl || undefined,
            coverVideoUrl: coverVideoUrl || undefined,
            location: { lat, lng },
            ownerId: owner.id,
            categories,
            status,
            ...(promoImages.length > 0 && { promoImages }),
        }

        const restaurantId = await createManualRestaurant(restaurantData)

        revalidatePath('/admin')
        revalidatePath('/restaurants')

        return {
            success: true,
            data: { id: restaurantId, name },
            message: `${name} creado correctamente`
        }

    } catch (error) {
        console.error('Create manual restaurant failed:', error)
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Error desconocido al crear restaurante'
        }
    }
}

/**
 * Update restaurant (ADMIN or owner)
 */
export async function updateRestaurantAction(id: string, formData: FormData): Promise<ActionResult> {
    const session = await auth()

    if (!session?.user) {
        return { success: false, error: 'No autenticado' }
    }

    try {
        const restaurant = await getRestaurantById(id)

        if (!restaurant) {
            return { success: false, error: 'Restaurante no encontrado' }
        }

        // Authorization: ADMIN can edit any, RESTAURANT owner can edit their own
        const isAdmin = session.user.role === 'ADMIN'
        const isOwner = session.user.role === 'RESTAURANT' && restaurant.ownerId === session.user.id

        if (!isAdmin && !isOwner) {
            return { success: false, error: 'No autorizado para editar este restaurante' }
        }

        const updates: Partial<{
            name: string
            description: string
            address: string
            phone: string
            imageUrl: string | null
            coverVideoUrl: string | null
            status: 'DRAFT' | 'ACTIVE' | 'ARCHIVED'
            categories: string[]
            promoImages: string[]
            location: { lat: number; lng: number }
        }> = {}

        const name = formData.get('name') as string
        const description = formData.get('description') as string
        const address = formData.get('address') as string
        const phone = formData.get('phone') as string
        const imageUrl = formData.get('imageUrl') as string
        const coverVideoUrl = formData.get('coverVideoUrl') as string
        const latStr = formData.get('lat') as string
        const lngStr = formData.get('lng') as string
        const categoriesStr = formData.get('categories') as string
        const status = formData.get('status') as 'DRAFT' | 'ACTIVE' | 'ARCHIVED'

        if (name) updates.name = name
        if (description !== null) updates.description = description
        if (address) updates.address = address
        if (phone) updates.phone = phone

        // Handle imageUrl: allow explicit deletion via empty string using trim() check
        const finalImageUrl = imageUrl && imageUrl.trim().length > 0 ? imageUrl : null

        // Only update if it was part of the form data (checked via imageUrl !== null from earlier get)
        // Since we get it as string from FormData, existence check is weird. 
        // Logic: if it's in formData, we update. invalid or missing keys return null for get() usually? 
        // actually formData.get returns null if missing. empty string if present but empty.
        // My previous logic checked `imageUrl !== null`.

        if (imageUrl !== null) {
            updates.imageUrl = finalImageUrl
        }

        // Handle coverVideoUrl
        const finalCoverVideoUrl = coverVideoUrl && coverVideoUrl.trim().length > 0 ? coverVideoUrl : null

        if (coverVideoUrl !== null) {
            updates.coverVideoUrl = finalCoverVideoUrl
        }

        if (status) updates.status = status
        if (categoriesStr) updates.categories = JSON.parse(categoriesStr)

        const promoImagesStr = formData.get('promoImages') as string
        if (promoImagesStr) updates.promoImages = JSON.parse(promoImagesStr)

        if (latStr && lngStr) {
            const lat = parseFloat(latStr)
            const lng = parseFloat(lngStr)
            if (!isNaN(lat) && !isNaN(lng)) {
                updates.location = { lat, lng }
            }
        }

        await updateRestaurant(id, updates)

        revalidatePath('/admin')
        revalidatePath('/restaurants')
        revalidatePath(`/restaurants/${restaurant.slug}`)

        return {
            success: true,
            message: `${name || restaurant.name} actualizado correctamente`
        }

    } catch (error) {
        console.error('Update restaurant failed:', error)
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Error desconocido al actualizar'
        }
    }
}

/**
 * Delete restaurant (ADMIN only)
 */
export async function deleteRestaurantAction(id: string): Promise<ActionResult> {
    const session = await auth()

    if (session?.user?.role !== 'ADMIN') {
        return { success: false, error: 'No autorizado' }
    }

    try {
        await deleteRestaurant(id)

        revalidatePath('/admin')
        revalidatePath('/restaurants')

        return {
            success: true,
            message: 'Restaurante eliminado correctamente'
        }

    } catch (error) {
        console.error('Delete restaurant failed:', error)
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Error desconocido al eliminar'
        }
    }
}

/**
 * Create product (ADMIN or restaurant owner)
 */
export async function createProductAction(restaurantId: string, formData: FormData): Promise<ActionResult<{ id: string; name: string }>> {
    const session = await auth()

    if (!session?.user) {
        return { success: false, error: 'No autenticado' }
    }

    try {
        const restaurant = await getRestaurantById(restaurantId)

        if (!restaurant) {
            return { success: false, error: 'Restaurante no encontrado' }
        }

        // Authorization
        const isAdmin = session.user.role === 'ADMIN'
        const isOwner = session.user.role === 'RESTAURANT' && restaurant.ownerId === session.user.id

        if (!isAdmin && !isOwner) {
            return { success: false, error: 'No autorizado' }
        }

        const name = formData.get('name') as string
        const description = formData.get('description') as string
        const priceStr = formData.get('price') as string
        const imageUrl = formData.get('imageUrl') as string
        const category = formData.get('category') as string
        const isAvailable = formData.get('isAvailable') === 'true'

        // Offers & Bundles
        const isFeatured = formData.get('isFeatured') === 'true'
        const discountPriceStr = formData.get('discountPrice') as string
        const isBundle = formData.get('isBundle') === 'true'
        const bundleItemIdsStr = formData.get('bundleItemIds') as string
        const bundleItemIds = bundleItemIdsStr ? JSON.parse(bundleItemIdsStr) : []

        if (!name || !priceStr) {
            return { success: false, error: 'Nombre y precio son obligatorios' }
        }

        const price = parseFloat(priceStr)
        if (isNaN(price) || price < 0) {
            return { success: false, error: 'Precio inválido' }
        }

        let discountPrice: number | undefined = undefined
        if (discountPriceStr) {
            const dp = parseFloat(discountPriceStr)
            if (!isNaN(dp) && dp >= 0) {
                if (dp >= price) {
                    return { success: false, error: 'El precio de oferta debe ser menor al precio original' }
                }
                discountPrice = dp
            }
        }

        const productData: ProductInput = {
            name,
            description: description || undefined,
            price,
            imageUrl: imageUrl || undefined,
            category: category || undefined,
            isAvailable,
            isFeatured,
            discountPrice,
            isBundle,
            bundleItemIds
        }

        const productId = await createProduct(restaurantId, productData)

        revalidatePath('/admin')
        revalidatePath(`/restaurants/${restaurant.slug}`)

        return {
            success: true,
            data: { id: productId, name },
            message: `${name} añadido correctamente`
        }

    } catch (error) {
        console.error('Create product failed:', error)
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Error desconocido al crear producto'
        }
    }
}

/**
 * Update product (ADMIN or restaurant owner)
 */
export async function updateProductAction(productId: string, formData: FormData): Promise<ActionResult> {
    const session = await auth()

    if (!session?.user) {
        return { success: false, error: 'No autenticado' }
    }

    try {
        const { default: prisma } = await import('@/lib/db')
        const product = await prisma.product.findUnique({
            where: { id: productId },
            include: { restaurant: true }
        })

        if (!product) {
            return { success: false, error: 'Producto no encontrado' }
        }

        // Authorization
        const isAdmin = session.user.role === 'ADMIN'
        const isOwner = session.user.role === 'RESTAURANT' && product.restaurant.ownerId === session.user.id

        if (!isAdmin && !isOwner) {
            return { success: false, error: 'No autorizado' }
        }

        const updates: Partial<ProductInput> = {}

        const name = formData.get('name') as string
        const description = formData.get('description') as string
        const priceStr = formData.get('price') as string
        const imageUrl = formData.get('imageUrl') as string
        const category = formData.get('category') as string
        const isAvailableStr = formData.get('isAvailable') as string

        // Offers & Bundles
        const isFeaturedStr = formData.get('isFeatured') as string
        const discountPriceStr = formData.get('discountPrice') as string
        const isBundleStr = formData.get('isBundle') as string
        const bundleItemIdsStr = formData.get('bundleItemIds') as string

        if (name) updates.name = name
        if (description !== null) updates.description = description
        if (imageUrl !== null) updates.imageUrl = imageUrl
        if (category !== null) updates.category = category
        if (isAvailableStr !== null) updates.isAvailable = isAvailableStr === 'true'

        if (isFeaturedStr !== null) updates.isFeatured = isFeaturedStr === 'true'
        if (isBundleStr !== null) updates.isBundle = isBundleStr === 'true'
        if (bundleItemIdsStr) updates.bundleItemIds = JSON.parse(bundleItemIdsStr)

        if (priceStr) {
            const price = parseFloat(priceStr)
            if (!isNaN(price) && price >= 0) {
                updates.price = price
            }
        }

        // Handle discount price update
        // Logic: if discountPriceStr is present, try to parse. 
        // If empty string (""), user might want to remove discount? 
        // Usually, empty input sends "" in FormData.
        // If undefined (not in form), do nothing.
        if (discountPriceStr !== null) {
            if (discountPriceStr === '') {
                // Remove discount (undefined in update logic usually means skip, so we might need null to clear? 
                // But ProductInput expects number | undefined. 
                // Prisma needs null to clear nullable field.
                // Our service does: ...(data.discountPrice !== undefined && { discountPrice: data.discountPrice })
                // So if we pass null to service it might fail type check if strict. 
                // Wait, ProductInput says 'discountPrice?: number'. It doesn't allow null.
                // I should update ProductInput to number | null to allow clearing.
                // For now, let's assume if it's 0 or empty we can't clear easily without type change.
                // Actually, let's allow passing null via 'any' cast in service if needed, OR update ProductInput.
                // Let's rely on 0 = no discount? No, discountPrice is nullable in DB.
                // I'll cast to any for now to pass null if I need to clear it.
                // Or better, let's handle "remove discount" by checking specific flag or empty value.
                // Update: I will modify service to check for null if I want to clear.
                // But ProductInput is strict.
                // Let's update ProductInput to `number | null` in next step or now.
                // I'll stick to logic: if valid number, set it. if empty string, set null (using cast).
                if (discountPriceStr === '' || discountPriceStr === '0') {
                    updates.discountPrice = null
                } else {
                    const dp = parseFloat(discountPriceStr)
                    if (!isNaN(dp) && dp >= 0) {
                        // Check against new price or existing price
                        const effectivePrice = updates.price ?? Number(product.price)
                        if (dp < effectivePrice) {
                            updates.discountPrice = dp
                        } else {
                            return { success: false, error: 'El precio de oferta debe ser menor al precio normal' }
                        }
                    }
                }
            } else {
                // Check if we are updating price but NOT discountPrice, ensure consistency
                if (updates.price && product.discountPrice) {
                    if (updates.price <= Number(product.discountPrice)) {
                        // Auto-remove discount if new price is lower/equal
                        updates.discountPrice = null
                    }
                }
            }
        }

        await updateProduct(productId, updates)

        revalidatePath('/admin')
        revalidatePath(`/restaurants/${product.restaurant.slug}`)

        return {
            success: true,
            message: `${name || product.name} actualizado correctamente`
        }

    } catch (error) {
        console.error('Update product failed:', error)
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Error desconocido al actualizar producto'
        }
    }
}

/**
 * Delete product (ADMIN or restaurant owner)
 */
export async function deleteProductAction(productId: string): Promise<ActionResult> {
    const session = await auth()

    if (!session?.user) {
        return { success: false, error: 'No autenticado' }
    }

    try {
        const { default: prisma } = await import('@/lib/db')
        const product = await prisma.product.findUnique({
            where: { id: productId },
            include: { restaurant: true }
        })

        if (!product) {
            return { success: false, error: 'Producto no encontrado' }
        }

        // Authorization
        const isAdmin = session.user.role === 'ADMIN'
        const isOwner = session.user.role === 'RESTAURANT' && product.restaurant.ownerId === session.user.id

        if (!isAdmin && !isOwner) {
            return { success: false, error: 'No autorizado' }
        }

        await deleteProduct(productId)

        revalidatePath('/admin')
        revalidatePath(`/restaurants/${product.restaurant.slug}`)

        return {
            success: true,
            message: 'Producto eliminado correctamente'
        }

    } catch (error) {
        console.error('Delete product failed:', error)
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Error desconocido al eliminar producto'
        }
    }
}
