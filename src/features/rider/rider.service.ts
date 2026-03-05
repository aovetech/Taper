/**
 * Rider Service
 * 
 * Server-side data access for rider operations.
 * Follows SRP: Service handles queries, Actions handle mutations.
 * Follows DRY: Shared mapToRiderOrder() helper for all mapping.
 */

import prisma from '@/lib/db'
import type { RiderOrder, RiderStats, DeliveryHistoryEntry } from './rider.types'
import { RIDER_COMMISSION_RATE, PLACEHOLDER_ON_TIME_PERCENTAGE } from './rider.constants'

/**
 * Standard include clause for order queries that need rider detail
 */
const ORDER_INCLUDE = {
    restaurant: {
        select: { name: true, address: true },
    },
    customer: {
        select: { name: true },
    },
    items: {
        include: {
            product: {
                select: {
                    name: true,
                    isBundle: true,
                    bundleItems: { select: { name: true } },
                },
            },
        },
    },
} as const

/**
 * Maps a Prisma Order (with relations) to a RiderOrder.
 * Single source of truth for all order→RiderOrder transformations.
 */
function mapToRiderOrder(order: {
    id: string
    orderNumber: string
    status: string
    totalAmount: { toNumber: () => number }
    deliveryAddress: string
    deliveryNotes: string | null

    createdAt: Date
    updatedAt: Date
    readyAt: Date | null
    pickedUpAt: Date | null
    isDelayed: boolean
    delayMessage: string | null
    riderAtDoorAt: Date | null
    restaurant: { name: string; address: string }
    customer: { name: string }
    items: Array<{
        id: string
        quantity: number
        price: { toNumber: () => number }
        product: { name: string; isBundle: boolean; bundleItems: { name: string }[] }
    }>
}): RiderOrder {
    return {
        id: order.id,
        orderNumber: order.orderNumber,
        status: order.status,
        totalAmount: order.totalAmount.toNumber(),
        deliveryAddress: order.deliveryAddress,
        deliveryNotes: order.deliveryNotes,
        createdAt: order.createdAt,
        updatedAt: order.updatedAt,
        restaurantName: order.restaurant.name,
        restaurantAddress: order.restaurant.address,
        customerName: order.customer.name,
        items: order.items.map((item) => ({
            id: item.id,
            quantity: item.quantity,
            price: item.price.toNumber(),
            productName: item.product.name,
            isBundle: item.product.isBundle,
            bundleItemNames: item.product.bundleItems.map(b => b.name),
        })),
        readyAt: order.readyAt ?? order.createdAt,
        pickedUpAt: order.pickedUpAt ?? undefined,
        isDelayed: order.isDelayed ?? false,
        delayMessage: order.delayMessage ?? null,
        riderAtDoorAt: order.riderAtDoorAt ?? null,
    }
}

/**
 * Get orders available for pickup (READY_FOR_PICKUP with no rider assigned)
 */
export async function getAvailableOrders(): Promise<RiderOrder[]> {
    const orders = await prisma.order.findMany({
        where: {
            status: 'READY_FOR_PICKUP',
            riderId: null,
        },
        include: ORDER_INCLUDE,
        orderBy: { createdAt: 'desc' },
    })

    return orders.map(mapToRiderOrder)
}

/**
 * Get the rider's current active deliveries (IN_TRANSIT)
 * Returns all active orders for the rider
 */
export async function getActiveDeliveries(riderId: string): Promise<RiderOrder[]> {
    const orders = await prisma.order.findMany({
        where: {
            riderId,
            status: 'IN_TRANSIT',
        },
        include: ORDER_INCLUDE,
        orderBy: { createdAt: 'asc' }, // Oldest first (FIFO)
    })

    return orders.map(mapToRiderOrder)
}

/**
 * Get orders assigned to this rider that are READY_FOR_PICKUP
 * (restaurant has food ready, waiting for rider to collect)
 */
export async function getAssignedPickups(riderId: string): Promise<RiderOrder[]> {
    const orders = await prisma.order.findMany({
        where: {
            riderId,
            status: 'READY_FOR_PICKUP',
        },
        include: ORDER_INCLUDE,
        orderBy: { createdAt: 'asc' },
    })

    return orders.map(mapToRiderOrder)
}

/**
 * Get a specific delivery order by ID for the rider
 * Validates ownership and that it is IN_TRANSIT
 */
export async function getDeliveryOrder(orderId: string, riderId: string): Promise<RiderOrder | null> {
    const order = await prisma.order.findUnique({
        where: { id: orderId },
        include: ORDER_INCLUDE,
    })

    if (!order || order.riderId !== riderId || order.status !== 'IN_TRANSIT') {
        return null
    }

    return mapToRiderOrder(order)
}

/**
 * Get a specific completed order by ID for the rider summary
 */
export async function getCompletedOrder(orderId: string, riderId: string): Promise<RiderOrder | null> {
    const order = await prisma.order.findUnique({
        where: { id: orderId },
        include: ORDER_INCLUDE,
    })

    if (!order || order.riderId !== riderId || order.status !== 'DELIVERED') {
        return null
    }

    return mapToRiderOrder(order)
}

/**
 * Get comprehensive order detail for rider (Active or History)
 */
export async function getOrderDetail(orderId: string, riderId: string): Promise<RiderOrder | null> {
    const order = await prisma.order.findUnique({
        where: { id: orderId },
        include: ORDER_INCLUDE,
    })

    if (!order || order.riderId !== riderId) {
        return null
    }

    return mapToRiderOrder(order)
}

/**
 * Get rider statistics
 */
export async function getRiderStats(riderId: string): Promise<RiderStats> {
    const deliveries = await prisma.order.findMany({
        where: {
            riderId,
            status: 'DELIVERED',
        },
        select: {
            totalAmount: true,
            createdAt: true,
            updatedAt: true,
            pickedUpAt: true,
        },
    })

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const todayDeliveries = deliveries.filter((d) => d.updatedAt >= today)

    const totalEarnings = deliveries.reduce(
        (acc, d) => acc + d.totalAmount.toNumber() * RIDER_COMMISSION_RATE,
        0
    )
    const todayEarningsTotal = todayDeliveries.reduce(
        (acc, d) => acc + d.totalAmount.toNumber() * RIDER_COMMISSION_RATE,
        0
    )

    // Average delivery time in minutes
    const avgTime =
        deliveries.length > 0
            ? deliveries.reduce((acc, d) => {
                // Calculate duration from pickup to delivery (updatedAt)
                // If pickedUpAt is null, fallback to createdAt (legacy support)
                const startTime = d.pickedUpAt ? d.pickedUpAt.getTime() : d.createdAt.getTime()
                const diff = d.updatedAt.getTime() - startTime
                return acc + diff / 60000
            }, 0) / deliveries.length
            : 0

    return {
        totalDeliveries: deliveries.length,
        totalEarnings: Math.round(totalEarnings * 100) / 100,
        avgDeliveryTime: Math.round(avgTime),
        onTimePercentage: PLACEHOLDER_ON_TIME_PERCENTAGE,
        todayDeliveries: todayDeliveries.length,
        todayEarnings: Math.round(todayEarningsTotal * 100) / 100,
    }
}

/**
 * Get delivery history for a rider
 */
export async function getDeliveryHistory(riderId: string): Promise<DeliveryHistoryEntry[]> {
    const orders = await prisma.order.findMany({
        where: {
            riderId,
            status: { in: ['DELIVERED', 'CANCELLED'] },
        },
        include: {
            restaurant: {
                select: { name: true },
            },
            _count: {
                select: { items: true },
            },
        },
        orderBy: { updatedAt: 'desc' },
        take: 20,
    })

    return orders.map((order) => ({
        id: order.id,
        orderNumber: order.orderNumber,
        restaurantName: order.restaurant.name,
        deliveryAddress: order.deliveryAddress,
        totalAmount: order.totalAmount.toNumber(),
        earnings: Math.round(order.totalAmount.toNumber() * RIDER_COMMISSION_RATE * 100) / 100,
        completedAt: order.updatedAt,
        status: order.status,
        itemCount: order._count.items,
    }))
}
