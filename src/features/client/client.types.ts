/**
 * Client Zone Type Definitions
 * 
 * Centralized types following DRY principle for the client portal
 */

import { OrderStatus } from '@prisma/client'

// ============================================
// CLIENT ORDER TYPES
// ============================================

export interface ClientOrderItem {
    id: string
    quantity: number
    price: number
    notes: string | null
    product: {
        name: string
        imageUrl: string | null
    }
}

export interface ClientOrder {
    id: string
    orderNumber: string
    status: OrderStatus
    subtotal: number
    deliveryFee: number
    serviceFee: number
    riderTip: number
    totalAmount: number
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
    items: ClientOrderItem[]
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
}

// ============================================
// REVIEW TYPES
// ============================================

export interface ReviewFormInput {
    orderId: string
    restaurantId: string
    rating: number
    comment?: string
}

// ============================================
// ORDER TRACKING STATUS MAP
// ============================================

export const ORDER_STEPS: { status: OrderStatus; label: string; icon: string }[] = [
    { status: 'PENDING', label: 'Confirmado', icon: '✓' },
    { status: 'PREPARING', label: 'En Cocina', icon: '👨‍🍳' },
    { status: 'READY_FOR_PICKUP', label: 'Esperando Repartidor', icon: '📦' },
    { status: 'IN_TRANSIT', label: 'En Camino', icon: '🏍️' },
    { status: 'DELIVERED', label: 'Entregado', icon: '🎉' },
]
