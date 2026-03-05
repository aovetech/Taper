/**
 * Client Zone Server Actions
 * 
 * Following SRP: Actions authorize and orchestrate
 * Security: Always verify session.user.id === order.customerId
 */

'use server'

import { auth } from '@/auth'
import prisma from '@/lib/db'
import { revalidatePath } from 'next/cache'
import { ReviewFormInput } from './client.types'
import { DELAY_THRESHOLD_MINUTES } from './client.constants'
import { ACTIVE_ORDER_STATUSES } from '@/features/order/order.constants'

/**
 * Notify order delay — Client reports a problem after 30 min
 * 
 * Security: Verifies client ownership of the order
 * Business logic: Only allows notification after 30 minutes
 */
export async function notifyOrderDelayAction(
    orderId: string
): Promise<{ success: boolean; error?: string }> {
    const session = await auth()

    if (!session?.user?.id) {
        return { success: false, error: 'No autenticado' }
    }

    // Find order with ownership check
    const order = await prisma.order.findFirst({
        where: {
            id: orderId,
            customerId: session.user.id,
        },
        select: {
            id: true,
            status: true,
            createdAt: true,
            delayedAlertSentAt: true,
        },
    })

    if (!order) {
        return { success: false, error: 'Pedido no encontrado' }
    }

    if (!ACTIVE_ORDER_STATUSES.includes(order.status as typeof ACTIVE_ORDER_STATUSES[number])) {
        return { success: false, error: 'Este pedido ya no está activo' }
    }

    // Already reported
    if (order.delayedAlertSentAt) {
        return { success: false, error: 'Ya has notificado una demora para este pedido' }
    }

    // Check 30-minute threshold
    const minutesElapsed = (Date.now() - order.createdAt.getTime()) / (1000 * 60)
    if (minutesElapsed < DELAY_THRESHOLD_MINUTES) {
        const remaining = Math.ceil(DELAY_THRESHOLD_MINUTES - minutesElapsed)
        return {
            success: false,
            error: `Podrás notificar una demora en ${remaining} minuto(s)`,
        }
    }

    // Mark the delay
    await prisma.order.update({
        where: { id: orderId },
        data: {
            delayedAlertSentAt: new Date(),
            isDelayed: true,
        },
    })

    // Revalidate all relevant paths
    revalidatePath('/account/orders')
    revalidatePath('/partner/orders')

    return { success: true }
}

/**
 * Create a review for a delivered order
 * 
 * Security: Verifies client ownership and order status
 * Business logic: Only one review per order (unique constraint)
 */
export async function createReviewAction(
    data: ReviewFormInput
): Promise<{ success: boolean; error?: string }> {
    const session = await auth()

    if (!session?.user?.id) {
        return { success: false, error: 'No autenticado' }
    }

    // Validate rating
    if (data.rating < 1 || data.rating > 5) {
        return { success: false, error: 'La valoración debe ser entre 1 y 5' }
    }

    // Find order with ownership check
    const order = await prisma.order.findFirst({
        where: {
            id: data.orderId,
            customerId: session.user.id,
        },
        select: {
            id: true,
            status: true,
            restaurantId: true,
            review: { select: { id: true } },
        },
    })

    if (!order) {
        return { success: false, error: 'Pedido no encontrado' }
    }

    if (order.status !== 'DELIVERED') {
        return { success: false, error: 'Solo puedes reseñar pedidos entregados' }
    }

    if (order.review) {
        return { success: false, error: 'Este pedido ya tiene una reseña' }
    }

    // Verify restaurantId matches
    if (order.restaurantId !== data.restaurantId) {
        return { success: false, error: 'Error de validación del restaurante' }
    }

    try {
        await prisma.review.create({
            data: {
                rating: data.rating,
                comment: data.comment?.trim() || null,
                orderId: data.orderId,
                restaurantId: data.restaurantId,
                clientId: session.user.id,
            },
        })

        revalidatePath('/account/history')

        return { success: true }
    } catch (error) {
        console.error('Error creating review:', error)
        return { success: false, error: 'Error al crear la reseña' }
    }
}
