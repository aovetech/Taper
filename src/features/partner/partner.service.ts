import prisma from '@/lib/db'
import type { Prisma } from '@prisma/client'
import { DASHBOARD_TIME_WINDOW_MS, INCIDENT_RESOLVED_PREFIX } from './partner.constants'
import type {
    PartnerOrderBreakdown,
    FeaturedProduct,
    PartnerIncidents,
} from './partner.types'

// Re-export types for consumers
export type { PartnerOrderBreakdown, FeaturedProduct, PartnerIncidents }

// ───────────────────────────────────────────
// Dashboard: Order breakdown for a restaurant
// ───────────────────────────────────────────

export async function getPartnerOrderBreakdown(restaurantId: string): Promise<PartnerOrderBreakdown> {
    const since = new Date(Date.now() - DASHBOARD_TIME_WINDOW_MS) // last 24h

    const [pending, delivered, incidents] = await Promise.all([
        prisma.order.count({
            where: {
                restaurantId,
                status: { in: ['PENDING', 'PREPARING', 'READY_FOR_PICKUP'] },
            },
        }),
        prisma.order.count({
            where: {
                restaurantId,
                status: 'DELIVERED',
                deliveredAt: { gte: since },
            },
        }),
        prisma.order.count({
            where: {
                restaurantId,
                OR: [
                    { isDelayed: true },
                    { NOT: { delayMessage: null } },
                ],
            },
        }),
    ])

    return { pending, delivered, incidents }
}

// ───────────────────────────────────────────
// Dashboard: Featured products (daily offers)
// ───────────────────────────────────────────

export async function getPartnerProducts(restaurantId: string): Promise<FeaturedProduct[]> {
    const products = await prisma.product.findMany({
        where: { restaurantId, isAvailable: true },
        select: {
            id: true,
            name: true,
            price: true,
            discountPrice: true,
            isFeatured: true,
            isBundle: true,
            imageUrl: true,
            bundleItems: { select: { name: true } },
        },
        orderBy: [{ isFeatured: 'desc' }, { name: 'asc' }],
    })

    return products.map(p => ({
        id: p.id,
        name: p.name,
        price: p.price.toString(),
        discountPrice: p.discountPrice?.toString() ?? null,
        isFeatured: p.isFeatured,
        isBundle: p.isBundle,
        imageUrl: p.imageUrl,
        bundleItemNames: p.bundleItems.map(b => b.name),
    }))
}

// ───────────────────────────────────────────
// Claims: Incident orders for this restaurant
// ───────────────────────────────────────────

export async function getPartnerIncidents(restaurantId: string): Promise<PartnerIncidents> {
    const [allIncidents, cancelled] = await Promise.all([
        prisma.order.findMany({
            where: {
                restaurantId,
                NOT: { delayMessage: null },
            },
            include: {
                customer: { select: { name: true, email: true } },
                rider: { select: { name: true } },
            },
            orderBy: { updatedAt: 'desc' },
            take: 50,
        }),
        prisma.order.findMany({
            where: {
                restaurantId,
                status: 'CANCELLED',
            },
            include: {
                customer: { select: { name: true, email: true } },
                rider: { select: { name: true } },
            },
            orderBy: { updatedAt: 'desc' },
            take: 20,
        }),
    ])

    return {
        pending: allIncidents.filter(i => !i.delayMessage?.startsWith(INCIDENT_RESOLVED_PREFIX)),
        resolved: allIncidents.filter(i => i.delayMessage?.startsWith(INCIDENT_RESOLVED_PREFIX)),
        cancelled,
    }
}

// ───────────────────────────────────────────
// Support: Tickets for this user/restaurant
// ───────────────────────────────────────────

export async function getSupportTickets(userId: string): Promise<Prisma.SupportTicketGetPayload<{}>[]> {
    return prisma.supportTicket.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 30,
    })
}
