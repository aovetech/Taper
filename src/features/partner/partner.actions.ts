'use server'

import prisma from '@/lib/db'
import { auth } from '@/auth'
import { revalidatePath } from 'next/cache'
import { INCIDENT_RESOLVED_PREFIX } from './partner.constants'

// ───────────────────────────────────────────
// Helper: get restaurant for current session
// ───────────────────────────────────────────

async function getSessionRestaurant(): Promise<{ userId: string; restaurantId: string } | null> {
    const session = await auth()
    if (!session?.user) return null

    const restaurant = await prisma.restaurant.findUnique({
        where: { ownerId: session.user.id },
        select: { id: true },
    })

    if (!restaurant) return null
    return { userId: session.user.id, restaurantId: restaurant.id }
}

// ───────────────────────────────────────────
// Daily Offers: toggle featured + discount
// ───────────────────────────────────────────

export async function toggleProductFeaturedAction(
    productId: string,
    isFeatured: boolean,
    discountPrice?: number | null
): Promise<{ success: boolean; error?: string }> {
    try {
        const ctx = await getSessionRestaurant()
        if (!ctx) return { success: false, error: 'No autorizado' }

        // Verify product belongs to this restaurant
        const product = await prisma.product.findFirst({
            where: { id: productId, restaurantId: ctx.restaurantId },
        })
        if (!product) return { success: false, error: 'Producto no encontrado' }

        await prisma.product.update({
            where: { id: productId },
            data: {
                isFeatured,
                discountPrice: discountPrice != null ? discountPrice : null,
            },
        })

        revalidatePath('/partner')
        return { success: true }
    } catch (error) {
        console.error('Error toggling featured:', error)
        return { success: false, error: 'Error al actualizar oferta' }
    }
}

// ───────────────────────────────────────────
// Bundle Offers: create combo from products
// ───────────────────────────────────────────

export async function createBundleOfferAction(
    name: string,
    price: number,
    productIds: string[]
): Promise<{ success: boolean; error?: string }> {
    try {
        const ctx = await getSessionRestaurant()
        if (!ctx) return { success: false, error: 'No autorizado' }

        if (productIds.length < 2) {
            return { success: false, error: 'Un combo necesita al menos 2 productos' }
        }

        // Verify all products belong to this restaurant
        const products = await prisma.product.findMany({
            where: { id: { in: productIds }, restaurantId: ctx.restaurantId },
            select: { id: true },
        })
        if (products.length !== productIds.length) {
            return { success: false, error: 'Algún producto no pertenece a tu restaurante' }
        }

        await prisma.product.create({
            data: {
                name,
                price,
                isBundle: true,
                isFeatured: true,
                isAvailable: true,
                restaurantId: ctx.restaurantId,
                bundleItems: {
                    connect: productIds.map(id => ({ id })),
                },
            },
        })

        revalidatePath('/partner')
        return { success: true }
    } catch (error) {
        console.error('Error creating bundle:', error)
        return { success: false, error: 'Error al crear el combo' }
    }
}

// ───────────────────────────────────────────
// Bundle Offers: delete a bundle product
// ───────────────────────────────────────────

export async function deleteBundleOfferAction(
    productId: string
): Promise<{ success: boolean; error?: string }> {
    try {
        const ctx = await getSessionRestaurant()
        if (!ctx) return { success: false, error: 'No autorizado' }

        const product = await prisma.product.findFirst({
            where: { id: productId, restaurantId: ctx.restaurantId, isBundle: true },
        })
        if (!product) return { success: false, error: 'Combo no encontrado' }

        await prisma.product.delete({ where: { id: productId } })

        revalidatePath('/partner')
        return { success: true }
    } catch (error) {
        console.error('Error deleting bundle:', error)
        return { success: false, error: 'Error al eliminar el combo' }
    }
}

// ───────────────────────────────────────────
// Claims: resolve incident (syncs to admin)
// ───────────────────────────────────────────

export async function resolvePartnerIncidentAction(
    orderId: string,
    resolution: string
): Promise<{ success: boolean; error?: string }> {
    try {
        const ctx = await getSessionRestaurant()
        if (!ctx) return { success: false, error: 'No autorizado' }

        // Verify order belongs to this restaurant
        const order = await prisma.order.findFirst({
            where: { id: orderId, restaurantId: ctx.restaurantId },
        })
        if (!order) return { success: false, error: 'Pedido no encontrado' }

        await prisma.order.update({
            where: { id: orderId },
            data: {
                delayMessage: `${INCIDENT_RESOLVED_PREFIX} ${resolution}`,
                isDelayed: false,
            },
        })

        revalidatePath('/partner/claims')
        revalidatePath('/admin/incidents')
        return { success: true }
    } catch (error) {
        console.error('Error resolving incident:', error)
        return { success: false, error: 'Error al resolver la incidencia' }
    }
}

// ───────────────────────────────────────────
// Claims: add note to incident
// ───────────────────────────────────────────

export async function addPartnerIncidentNoteAction(
    orderId: string,
    note: string
): Promise<{ success: boolean; error?: string }> {
    try {
        const ctx = await getSessionRestaurant()
        if (!ctx) return { success: false, error: 'No autorizado' }

        const order = await prisma.order.findFirst({
            where: { id: orderId, restaurantId: ctx.restaurantId },
            select: { deliveryNotes: true },
        })
        if (!order) return { success: false, error: 'Pedido no encontrado' }

        const existing = order.deliveryNotes || ''
        const timestamp = new Date().toLocaleString('es-ES')
        const updated = existing
            ? `${existing}\n[COMERCIO ${timestamp}]: ${note}`
            : `[COMERCIO ${timestamp}]: ${note}`

        await prisma.order.update({
            where: { id: orderId },
            data: { deliveryNotes: updated },
        })

        revalidatePath('/partner/claims')
        revalidatePath('/admin/incidents')
        return { success: true }
    } catch (error) {
        console.error('Error adding note:', error)
        return { success: false, error: 'Error al añadir nota' }
    }
}

// ───────────────────────────────────────────
// Support: submit ticket
// ───────────────────────────────────────────

export async function submitSupportTicketAction(
    subject: string,
    message: string,
    category: string
): Promise<{ success: boolean; error?: string }> {
    try {
        const ctx = await getSessionRestaurant()
        if (!ctx) return { success: false, error: 'No autorizado' }

        await prisma.supportTicket.create({
            data: {
                subject,
                message,
                category,
                userId: ctx.userId,
                restaurantId: ctx.restaurantId,
            },
        })

        revalidatePath('/partner/support')
        return { success: true }
    } catch (error) {
        console.error('Error submitting ticket:', error)
        return { success: false, error: 'Error al enviar ticket' }
    }
}
