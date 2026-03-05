/**
 * Order Service Layer
 * 
 * Following SRP: Service only retrieves data, no business logic or UI concerns
 * Following Repository Pattern: Database access is isolated here
 */

import prisma from '@/lib/db'
import { KanbanColumns, KanbanOrder } from './order.types'

/**
 * Get orders for a restaurant grouped by Kanban column status
 * Only returns active orders (PENDING, PREPARING, READY_FOR_PICKUP)
 * 
 * @param restaurantId - The restaurant ID to fetch orders for
 * @returns Orders grouped into Kanban columns
 */
export async function getOrdersByRestaurantGrouped(restaurantId: string): Promise<KanbanColumns> {
    const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);

    const orders = await prisma.order.findMany({
        where: {
            restaurantId,
            isArchived: false,
            OR: [
                {
                    status: {
                        in: ['PENDING', 'PREPARING', 'READY_FOR_PICKUP', 'IN_TRANSIT'],
                    },
                },
                {
                    status: 'DELIVERED',
                    updatedAt: {
                        gte: twoHoursAgo
                    }
                }
            ]
        },
        include: {
            items: {
                include: {
                    product: {
                        select: {
                            name: true,
                        },
                    },
                },
            },
            customer: {
                select: {
                    name: true,
                },
            },
        },
        orderBy: {
            createdAt: 'asc', // Oldest first (FIFO)
        },
    })

    // Convert Decimal fields to number for type safety
    const typedOrders: KanbanOrder[] = orders.map((order) => ({
        id: order.id,
        orderNumber: order.orderNumber,
        status: order.status,
        totalAmount: Number(order.totalAmount),
        deliveryAddress: order.deliveryAddress,
        deliveryNotes: order.deliveryNotes,
        riderId: order.riderId,
        createdAt: order.createdAt,
        updatedAt: order.updatedAt,
        readyAt: order.readyAt,
        isDelayed: order.isDelayed ?? false,
        delayMessage: order.delayMessage ?? null,
        items: order.items.map((item) => ({
            id: item.id,
            quantity: item.quantity,
            price: Number(item.price),
            notes: item.notes,
            product: item.product,
        })),
        customer: order.customer,
    }))

    return {
        pending: typedOrders.filter((o) => o.status === 'PENDING'),
        preparing: typedOrders.filter((o) => o.status === 'PREPARING'),
        ready: typedOrders.filter((o) => ['READY_FOR_PICKUP', 'IN_TRANSIT', 'DELIVERED'].includes(o.status)),
    }
}

/**
 * Get full order history for a restaurant
 * Returns all DELIVERED and CANCELLED orders
 */
interface OrderHistoryEntry {
    id: string
    orderNumber: string
    status: string
    totalAmount: number
    createdAt: Date
    deliveryAddress: string
    deliveryNotes: string | null
    delayMessage: string | null
    items: Array<{
        id: string
        quantity: number
        price: number
        notes: string | null
        productId: string
        orderId: string
        product: { name: string }
    }>
    customer: { name: string | null }
    rider: { name: string | null } | null
}

export async function getOrderHistory(restaurantId: string): Promise<OrderHistoryEntry[]> {
    const orders = await prisma.order.findMany({
        where: {
            restaurantId,
            status: {
                in: ['DELIVERED', 'CANCELLED']
            }
        },
        include: {
            items: {
                include: {
                    product: {
                        select: { name: true }
                    }
                }
            },
            customer: {
                select: { name: true }
            },
            rider: {
                select: { name: true }
            }
        },
        orderBy: {
            createdAt: 'desc' // Newest first
        },
        take: 100 // Limit to last 100 for performance (pagination can be added later)
    });

    return orders.map(order => ({
        id: order.id,
        orderNumber: order.orderNumber,
        status: order.status,
        totalAmount: Number(order.totalAmount),
        createdAt: order.createdAt,
        deliveryAddress: order.deliveryAddress,
        deliveryNotes: order.deliveryNotes,
        delayMessage: order.delayMessage,
        items: order.items.map(item => ({
            ...item,
            price: Number(item.price)
        })),
        customer: order.customer,
        rider: order.rider,
    }));
}
