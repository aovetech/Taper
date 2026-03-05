/**
 * Partner Domain Types
 *
 * Following Vertical Slices: All partner types in a dedicated file.
 */

import type { Prisma } from '@prisma/client'

// ─── Dashboard Types ──────────────────────────────────────────

export interface PartnerOrderBreakdown {
    pending: number
    delivered: number
    incidents: number
}

export type FeaturedProduct = {
    id: string
    name: string
    price: string
    discountPrice: string | null
    isFeatured: boolean
    isBundle: boolean
    imageUrl: string | null
    bundleItemNames: string[]
}

// ─── Incident Types ───────────────────────────────────────────

export type PartnerIncidentOrder = Prisma.OrderGetPayload<{
    include: {
        customer: { select: { name: true; email: true } }
        rider: { select: { name: true } }
    }
}>

export interface PartnerIncidents {
    pending: PartnerIncidentOrder[]
    resolved: PartnerIncidentOrder[]
    cancelled: PartnerIncidentOrder[]
}
