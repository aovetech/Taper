/**
 * Admin Service Layer
 * 
 * Following SRP: Service only retrieves data, no business logic or UI concerns
 * Following Repository Pattern: Database access is isolated here
 */

import prisma from '@/lib/db'
import { Prisma } from '@prisma/client'
import {
    AdminStats,
    RestaurantOwnerStats,
    RestaurantsByStatus,
    OrderStatusBreakdown,
    RiderAvailability,
    TrafficMetrics,
    TrafficHourlyEntry,
    IncidentDetail,
} from './admin.types'
import { ADMIN_DASHBOARD_TIME_WINDOW_MS } from './admin.constants'
import { INCIDENT_RESOLVED_PREFIX } from '@/features/partner/partner.constants'

/**
 * Get statistics for admin users
 * Returns counts of all users, restaurants, and orders in the system
 */
export async function getAdminStats(): Promise<AdminStats> {
    const [users, restaurants, orders] = await Promise.all([
        prisma.user.count(),
        prisma.restaurant.count(),
        prisma.order.count(),
    ])

    return { users, restaurants, orders }
}

/**
 * Get statistics for restaurant owner users
 * Returns order and product counts for the owner's restaurant
 * 
 * @param userId - The user ID of the restaurant owner
 */
export async function getRestaurantOwnerStats(userId: string): Promise<RestaurantOwnerStats> {
    // Find restaurant owned by user
    const restaurant = await prisma.restaurant.findUnique({
        where: { ownerId: userId },
    })

    if (!restaurant) {
        return {
            orders: 0,
            products: 0,
            restaurantName: 'Sin restaurante asignado',
        }
    }

    const [orders, products] = await Promise.all([
        prisma.order.count({
            where: { restaurantId: restaurant.id },
        }),
        prisma.product.count({
            where: { restaurantId: restaurant.id },
        }),
    ])

    return {
        orders,
        products,
        restaurantName: restaurant.name,
    }
}

/**
 * Get all restaurants grouped by status for admin management
 */
export async function getAllRestaurantsGroupedByStatus(): Promise<RestaurantsByStatus> {
    const restaurants = await prisma.restaurant.findMany({
        select: {
            id: true,
            name: true,
            slug: true,
            address: true,
            imageUrl: true,
            status: true,
            isVerified: true,
            categories: true,
            createdAt: true,
        },
        orderBy: {
            createdAt: 'desc'
        }
    })

    return {
        active: restaurants.filter(r => r.status === 'ACTIVE'),
        draft: restaurants.filter(r => r.status === 'DRAFT'),
        archived: restaurants.filter(r => r.status === 'ARCHIVED'),
    }
}


/**
 * Get archived orders (history) for a specific restaurant
 * Returns DELIVERED and CANCELLED orders
 */
type ArchivedOrderWithRelations = Prisma.OrderGetPayload<{
    include: {
        customer: { select: { name: true; email: true; phone: true } }
        items: { include: { product: { select: { name: true } } } }
        rider: { select: { name: true } }
    }
}>

export async function getRestaurantArchivedOrders(restaurantId: string): Promise<ArchivedOrderWithRelations[]> {
    const orders = await prisma.order.findMany({
        where: {
            restaurantId,
            status: {
                in: ['DELIVERED', 'CANCELLED']
            }
        },
        include: {
            customer: {
                select: {
                    name: true,
                    email: true,
                    phone: true,
                }
            },
            items: {
                include: {
                    product: {
                        select: { name: true }
                    }
                }
            },
            rider: {
                select: { name: true }
            }
        },
        orderBy: {
            createdAt: 'desc'
        },
        take: 50 // Limit content for modal
    })

    return orders
}

/**
 * Get users filtered by Role
 */
export async function getUsersByRole(role: 'CLIENT' | 'RESTAURANT' | 'RIDER'): Promise<Array<{
    id: string
    name: string | null
    email: string
    phone: string | null
    createdAt: Date
    restaurant: { name: string } | null
    _count: { orders: number; deliveries: number }
}>> {
    const users = await prisma.user.findMany({
        where: { role },
        select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            createdAt: true,
            restaurant: {
                select: { name: true }
            },
            _count: {
                select: {
                    orders: true, // For clients
                    deliveries: true, // For riders
                }
            }
        },
        orderBy: {
            createdAt: 'desc'
        }
    })

    return users
}

/**
 * Get system issues for Incidents Dashboard
 * - Rider reported delays/incidents
 * - Cancelled orders
 * - (Future) Low rating reviews
 */
type RiderIncidentOrder = Prisma.OrderGetPayload<{
    include: {
        restaurant: { select: { name: true } }
        rider: { select: { name: true } }
    }
}>

type CancelledOrder = Prisma.OrderGetPayload<{
    include: {
        restaurant: { select: { name: true } }
        customer: { select: { name: true } }
    }
}>

export async function getSystemIssues(): Promise<{
    pendingIncidents: RiderIncidentOrder[]
    resolvedIncidents: RiderIncidentOrder[]
    cancelledOrders: CancelledOrder[]
}> {
    const [allIncidents, cancelledOrders] = await Promise.all([
        // 1. Orders with Rider Feedback (delayMessage)
        prisma.order.findMany({
            where: {
                NOT: { delayMessage: null },
            },
            include: {
                restaurant: { select: { name: true } },
                rider: { select: { name: true } },
            },
            orderBy: { updatedAt: 'desc' },
            take: 50
        }),
        // 2. Cancelled Orders
        prisma.order.findMany({
            where: {
                status: 'CANCELLED'
            },
            include: {
                restaurant: { select: { name: true } },
                customer: { select: { name: true } },
            },
            orderBy: { updatedAt: 'desc' },
            take: 20
        })
    ])

    const pendingIncidents = allIncidents.filter(i => !i.delayMessage?.startsWith(INCIDENT_RESOLVED_PREFIX))
    const resolvedIncidents = allIncidents.filter(i => i.delayMessage?.startsWith(INCIDENT_RESOLVED_PREFIX))

    return {
        pendingIncidents,
        resolvedIncidents,
        cancelledOrders
    }
}

/**
 * Get order status breakdown for dashboard visualization
 * Counts completed, delayed, and incident orders in the last 24h
 */
export async function getOrderStatusBreakdown(): Promise<OrderStatusBreakdown> {
    const twentyFourHoursAgo = new Date(Date.now() - ADMIN_DASHBOARD_TIME_WINDOW_MS)

    const [completed, delayed, incidents, total] = await Promise.all([
        prisma.order.count({
            where: {
                status: 'DELIVERED',
                updatedAt: { gte: twentyFourHoursAgo },
            },
        }),
        prisma.order.count({
            where: {
                isDelayed: true,
                updatedAt: { gte: twentyFourHoursAgo },
            },
        }),
        prisma.order.count({
            where: {
                NOT: { delayMessage: null },
                updatedAt: { gte: twentyFourHoursAgo },
            },
        }),
        prisma.order.count({
            where: {
                createdAt: { gte: twentyFourHoursAgo },
            },
        }),
    ])

    return { completed, delayed, incidents, total }
}

/**
 * Get rider availability metrics for dashboard
 * Shows how many riders are currently on delivery vs available
 */
export async function getRiderAvailability(): Promise<RiderAvailability> {
    const [totalRiders, onDelivery] = await Promise.all([
        prisma.user.count({
            where: { role: 'RIDER' },
        }),
        prisma.deliveryBatch.count({
            where: { status: 'ACTIVE' },
        }),
    ])

    const activeRiders = Math.min(onDelivery, totalRiders)
    const idle = totalRiders - activeRiders

    return {
        activeRiders,
        totalRiders,
        onDelivery: activeRiders,
        idle,
    }
}

/**
 * Get traffic metrics — orders per hour for last 6 hours
 * Used to monitor platform load and infrastructure health
 */
export async function getTrafficMetrics(): Promise<TrafficMetrics> {
    const sixHoursAgo = new Date(Date.now() - 6 * 60 * 60 * 1000)

    const orders = await prisma.order.findMany({
        where: {
            createdAt: { gte: sixHoursAgo },
        },
        select: {
            createdAt: true,
        },
        orderBy: {
            createdAt: 'asc',
        },
    })

    // Build hourly buckets
    const hourlyMap = new Map<string, number>()
    for (let i = 5; i >= 0; i--) {
        const d = new Date(Date.now() - i * 60 * 60 * 1000)
        const key = `${d.getHours().toString().padStart(2, '0')}:00`
        hourlyMap.set(key, 0)
    }

    for (const order of orders) {
        const key = `${order.createdAt.getHours().toString().padStart(2, '0')}:00`
        hourlyMap.set(key, (hourlyMap.get(key) || 0) + 1)
    }

    const hourly: TrafficHourlyEntry[] = Array.from(hourlyMap.entries()).map(([hour, count]) => ({
        hour,
        count,
    }))

    let peakHour = '00:00'
    let peakCount = 0
    for (const entry of hourly) {
        if (entry.count > peakCount) {
            peakCount = entry.count
            peakHour = entry.hour
        }
    }

    return {
        hourly,
        totalLast6h: orders.length,
        peakHour,
        peakCount,
    }
}

/**
 * Get full incident detail for modal view
 */
export async function getIncidentDetail(orderId: string): Promise<IncidentDetail | null> {
    const order = await prisma.order.findUnique({
        where: { id: orderId },
        include: {
            customer: {
                select: { id: true, name: true, email: true, phone: true },
            },
            restaurant: {
                select: { id: true, name: true, phone: true, address: true },
            },
            rider: {
                select: { id: true, name: true, email: true, phone: true },
            },
            items: {
                include: {
                    product: { select: { name: true } },
                },
            },
        },
    })

    if (!order) return null

    return {
        id: order.id,
        orderNumber: order.orderNumber,
        status: order.status,
        delayMessage: order.delayMessage,
        isDelayed: order.isDelayed,
        createdAt: order.createdAt,
        readyAt: order.readyAt,
        pickedUpAt: order.pickedUpAt,
        deliveredAt: order.deliveredAt,
        deliveryAddress: order.deliveryAddress,
        deliveryNotes: order.deliveryNotes,
        totalAmount: order.totalAmount.toString(),
        customer: order.customer,
        restaurant: order.restaurant,
        rider: order.rider,
        items: order.items.map(item => ({
            id: item.id,
            quantity: item.quantity,
            price: item.price.toString(),
            product: item.product,
        })),
    }
}
