/**
 * Rider Server Actions
 * 
 * Following SRP: Actions handle mutations only.
 * Security: All actions validate rider role and ownership.
 */

'use server'

import { auth } from '@/auth'
import prisma from '@/lib/db'
import { revalidatePath } from 'next/cache'
import { MAX_ORDERS_PER_BATCH, RIDER_INCIDENT_PREFIX } from './rider.constants'

/**
 * Accept an available order
 * Assigns rider, transitions to IN_TRANSIT, and adds to a DeliveryBatch.
 * A rider can accept up to MAX_ORDERS_PER_BATCH orders per active batch.
 */
export async function acceptOrderAction(
    orderId: string
): Promise<{ success: boolean; error?: string }> {
    try {

        const session = await auth()

        if (!session?.user?.id) {

            return { success: false, error: 'No autenticado' }
        }

        if (session.user.role !== 'RIDER' && session.user.role !== 'ADMIN') {

            return { success: false, error: 'No tienes permiso para aceptar pedidos' }
        }

        // Check active batch and count orders in it
        const activeBatch = await prisma.deliveryBatch.findFirst({
            where: {
                riderId: session.user.id,
                status: 'ACTIVE',
            },
            include: {
                _count: { select: { orders: true } },
            },
        })

        if (activeBatch && activeBatch._count.orders >= MAX_ORDERS_PER_BATCH) {

            return {
                success: false,
                error: `Ya tienes ${MAX_ORDERS_PER_BATCH} pedidos en tu lote. Completa algunos antes de aceptar más.`,
            }
        }

        // Find the order and validate it's available
        const order = await prisma.order.findUnique({
            where: { id: orderId },
            select: { id: true, status: true, riderId: true },
        })

        if (!order) {

            return { success: false, error: 'Pedido no encontrado' }
        }

        if (order.status !== 'READY_FOR_PICKUP') {

            return { success: false, error: `Este pedido no está disponible (Estado: ${order.status})` }
        }

        if (order.riderId) {

            return { success: false, error: 'Este pedido ya fue aceptado por otro rider' }
        }

        // Accept: assign rider + transition to IN_TRANSIT + add to batch
        await prisma.$transaction(async (tx) => {
            // Create or reuse batch
            const batch = activeBatch
                ? activeBatch
                : await tx.deliveryBatch.create({
                    data: {
                        riderId: session.user.id,
                    },
                })

            await tx.order.update({
                where: { id: orderId },
                data: {
                    riderId: session.user.id,
                    status: 'IN_TRANSIT',
                    batchId: batch.id,
                    pickedUpAt: new Date(),
                },
            })
        })

        revalidatePath('/rider/dashboard')
        revalidatePath('/partner/orders')

        return { success: true }
    } catch (e) {
        console.error('Error in acceptOrderAction:', e)
        // Return the actual error message for debugging if it's an Error object
        const errorMessage = e instanceof Error ? e.message : 'Error desconocido';
        return { success: false, error: `Error del servidor: ${errorMessage}` }
    }
}

/**
 * Complete a delivery
 * Transitions order from IN_TRANSIT to DELIVERED
 */
export async function completeDeliveryAction(
    orderId: string
): Promise<{ success: boolean; error?: string }> {
    try {
        const session = await auth()

        if (!session?.user?.id) {
            return { success: false, error: 'No autenticado' }
        }

        const order = await prisma.order.findUnique({
            where: { id: orderId },
            select: { id: true, status: true, riderId: true },
        })

        if (!order) {
            return { success: false, error: 'Pedido no encontrado' }
        }

        // Ownership check
        const isAssignedRider = order.riderId === session.user.id
        const isAdmin = session.user.role === 'ADMIN'

        if (!isAssignedRider && !isAdmin) {
            return { success: false, error: 'No tienes permiso para completar esta entrega' }
        }

        if (order.status !== 'IN_TRANSIT') {
            return { success: false, error: 'Este pedido no está en tránsito' }
        }

        await prisma.order.update({
            where: { id: orderId },
            data: {
                status: 'DELIVERED',
                deliveredAt: new Date(),
            },
        })

        revalidatePath('/rider/dashboard')
        revalidatePath('/rider/history')
        revalidatePath('/partner/orders')

        return { success: true }
    } catch (e) {
        console.error('Error in completeDeliveryAction:', e)
        return { success: false, error: 'Error del servidor al completar entrega' }
    }
}

/**
 * Send feedback from rider regarding a delivery
 * Updates the order with a message for the merchant
 */
export async function sendRiderFeedbackAction(
    orderId: string,
    message: string
): Promise<{ success: boolean; error?: string }> {
    try {
        const session = await auth()

        if (!session?.user?.id) {
            return { success: false, error: 'No autenticado' }
        }

        const order = await prisma.order.findUnique({
            where: { id: orderId },
            select: { id: true, riderId: true },
        })

        if (!order) {
            return { success: false, error: 'Pedido no encontrado' }
        }

        if (order.riderId !== session.user.id) {
            return { success: false, error: 'No tienes permiso para actualizar este pedido' }
        }

        await prisma.order.update({
            where: { id: orderId },
            data: {
                isDelayed: true,
                delayMessage: message,
                delayedAlertSentAt: new Date(), // Set this so the client sees the 'Demora notificada' status
                updatedAt: new Date()
            },
        })

        revalidatePath('/rider/dashboard')
        revalidatePath('/partner/orders')

        return { success: true }
    } catch (e) {
        console.error('Error in sendRiderFeedbackAction:', e)
        return { success: false, error: 'Error del servidor al enviar feedback' }
    }
}

/**
 * Notify customer that rider is at their door
 * Sets riderAtDoorAt timestamp so client page can display notification
 */
export async function notifyAtDoorAction(
    orderId: string
): Promise<{ success: boolean; error?: string }> {
    try {
        const session = await auth()

        if (!session?.user?.id) {
            return { success: false, error: 'No autenticado' }
        }

        const order = await prisma.order.findUnique({
            where: { id: orderId },
            select: { id: true, riderId: true, status: true, riderAtDoorAt: true },
        })

        if (!order) {
            return { success: false, error: 'Pedido no encontrado' }
        }

        if (order.riderId !== session.user.id) {
            return { success: false, error: 'No tienes permiso para este pedido' }
        }

        if (order.status !== 'IN_TRANSIT') {
            return { success: false, error: 'Este pedido no está en reparto' }
        }

        if (order.riderAtDoorAt) {
            return { success: false, error: 'Ya has notificado tu llegada' }
        }

        await prisma.order.update({
            where: { id: orderId },
            data: { riderAtDoorAt: new Date() },
        })

        revalidatePath('/rider/dashboard')
        revalidatePath(`/orders/${orderId}`)

        return { success: true }
    } catch (e) {
        console.error('Error in notifyAtDoorAction:', e)
        return { success: false, error: 'Error al notificar llegada' }
    }
}

/**
 * Submit an incident report from the rider.
 *
 * Logic:
 * 1. If the rider has active orders (IN_TRANSIT / READY_FOR_PICKUP),
 *    mark ALL of them as delayed with the incident message.
 *    → This makes the incident visible in Partner Claims and Admin Incidents.
 * 2. If the rider has NO active orders, create a generic SupportTicket.
 *
 * Returns how many orders were affected so the UI can inform the rider.
 */
export async function submitRiderIncidentAction(
    category: string,
    description: string
): Promise<{ success: boolean; error?: string; affectedOrders?: number }> {
    try {
        const session = await auth()

        if (!session?.user?.id) {
            return { success: false, error: 'No autenticado' }
        }

        if (session.user.role !== 'RIDER' && session.user.role !== 'ADMIN') {
            return { success: false, error: 'No tienes permiso para reportar incidencias' }
        }

        const riderId = session.user.id

        // Build the message that will be stored in Order.delayMessage
        const message = description.trim()
            ? `${RIDER_INCIDENT_PREFIX} [${category}] ${description.trim()}`
            : `${RIDER_INCIDENT_PREFIX} [${category}]`

        // Find all active orders assigned to this rider
        const activeOrders = await prisma.order.findMany({
            where: {
                riderId,
                status: { in: ['IN_TRANSIT', 'READY_FOR_PICKUP'] },
            },
            select: { id: true },
        })

        if (activeOrders.length > 0) {
            // Link incident to every active order → visible in Partner + Admin panels
            await prisma.order.updateMany({
                where: {
                    id: { in: activeOrders.map((o) => o.id) },
                },
                data: {
                    isDelayed: true,
                    delayMessage: message,
                    delayedAlertSentAt: new Date(),
                },
            })

            revalidatePath('/rider/dashboard')
            revalidatePath('/partner/orders')
            revalidatePath('/partner/claims')
            revalidatePath('/admin/incidents')

            return { success: true, affectedOrders: activeOrders.length }
        }

        // No active orders → create a generic SupportTicket
        await prisma.supportTicket.create({
            data: {
                subject: `Incidencia Rider: ${category}`,
                message: description.trim() || category,
                category,
                userId: riderId,
            },
        })

        revalidatePath('/admin/incidents')

        return { success: true, affectedOrders: 0 }
    } catch (e) {
        console.error('Error in submitRiderIncidentAction:', e)
        return { success: false, error: 'Error del servidor al reportar incidencia' }
    }
}
