/**
 * Client Zone Service Layer
 * 
 * Following SRP: Service only retrieves data
 * Following Repository Pattern: Database access is isolated here
 */

import prisma from '@/lib/db'
import { ClientOrder } from './client.types'

/**
 * Helper to map Prisma order to ClientOrder type
 * DRY: Shared by all query functions
 */
function mapToClientOrder(order: {
    id: string
    orderNumber: string
    status: string
    subtotal: { toNumber: () => number } | number
    deliveryFee: { toNumber: () => number } | number
    serviceFee: { toNumber: () => number } | number
    riderTip: { toNumber: () => number } | number
    totalAmount: { toNumber: () => number } | number
    deliveryAddress: string
    deliveryNotes: string | null
    createdAt: Date
    updatedAt: Date
    readyAt: Date | null
    pickedUpAt: Date | null
    deliveredAt: Date | null
    delayedAlertSentAt: Date | null
    isDelayed: boolean
    riderAtDoorAt: Date | null
    items: {
        id: string
        quantity: number
        price: { toNumber: () => number } | number
        notes: string | null
        product: { name: string; imageUrl: string | null }
    }[]
    restaurant: {
        id: string
        name: string
        imageUrl: string | null
        googlePlaceId: string | null
    }
    review: {
        id: string
        rating: number
        comment: string | null
    } | null
}): ClientOrder {
    const toNum = (val: { toNumber: () => number } | number): number =>
        typeof val === 'number' ? val : val.toNumber()

    return {
        id: order.id,
        orderNumber: order.orderNumber,
        status: order.status as ClientOrder['status'],
        subtotal: toNum(order.subtotal),
        deliveryFee: toNum(order.deliveryFee),
        serviceFee: toNum(order.serviceFee),
        riderTip: toNum(order.riderTip),
        totalAmount: toNum(order.totalAmount),
        deliveryAddress: order.deliveryAddress,
        deliveryNotes: order.deliveryNotes,
        createdAt: order.createdAt,
        updatedAt: order.updatedAt,
        readyAt: order.readyAt,
        pickedUpAt: order.pickedUpAt,
        deliveredAt: order.deliveredAt,
        delayedAlertSentAt: order.delayedAlertSentAt,
        isDelayed: order.isDelayed,
        riderAtDoorAt: order.riderAtDoorAt,
        items: order.items.map((item) => ({
            id: item.id,
            quantity: item.quantity,
            price: toNum(item.price),
            notes: item.notes,
            product: item.product,
        })),
        restaurant: order.restaurant,
        review: order.review,
    }
}

/** Prisma include for client order queries — DRY */
const CLIENT_ORDER_INCLUDE = {
    items: {
        include: {
            product: {
                select: { name: true, imageUrl: true },
            },
        },
    },
    restaurant: {
        select: { id: true, name: true, imageUrl: true, googlePlaceId: true },
    },
    review: {
        select: { id: true, rating: true, comment: true },
    },
} as const

/**
 * Get active orders for a client (PENDING → IN_TRANSIT)
 */
export async function getActiveOrdersForClient(clientId: string): Promise<ClientOrder[]> {
    const orders = await prisma.order.findMany({
        where: {
            customerId: clientId,
            status: {
                in: ['PENDING', 'PREPARING', 'READY_FOR_PICKUP', 'IN_TRANSIT'],
            },
        },
        include: CLIENT_ORDER_INCLUDE,
        orderBy: { createdAt: 'desc' },
    })

    return orders.map(mapToClientOrder)
}

/**
 * Get order history for a client (DELIVERED or CANCELLED)
 */
export async function getOrderHistoryForClient(clientId: string): Promise<ClientOrder[]> {
    const orders = await prisma.order.findMany({
        where: {
            customerId: clientId,
            status: {
                in: ['DELIVERED', 'CANCELLED'],
            },
        },
        include: CLIENT_ORDER_INCLUDE,
        orderBy: { createdAt: 'desc' },
    })

    return orders.map(mapToClientOrder)
}

/**
 * Get a single order by ID with ownership check
 */
export async function getOrderByIdForClient(
    orderId: string,
    clientId: string
): Promise<ClientOrder | null> {
    const order = await prisma.order.findFirst({
        where: {
            id: orderId,
            customerId: clientId,
        },
        include: CLIENT_ORDER_INCLUDE,
    })

    if (!order) return null
    return mapToClientOrder(order)
}
