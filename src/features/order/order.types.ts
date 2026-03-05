/**
 * Type definitions for Order domain
 * 
 * Centralized types following DRY principle
 */

import { OrderStatus } from '@prisma/client'

export interface OrderItem {
    id: string
    quantity: number
    price: number
    notes: string | null
    orderId: string
    productId: string
}

export interface Order {
    id: string
    orderNumber: string
    status: OrderStatus
    totalAmount: number
    deliveryAddress: string
    deliveryNotes: string | null
    customerId: string
    restaurantId: string
    riderId: string | null
    createdAt: Date
    updatedAt: Date
}

export interface CreateOrderInput {
    deliveryAddress: string
    deliveryNotes?: string
}

// ============================================
// KANBAN BOARD TYPES
// ============================================

export interface KanbanOrderItem {
    id: string
    quantity: number
    price: number
    notes: string | null
    product: {
        name: string
    }
}

export interface KanbanOrder {
    id: string
    orderNumber: string
    status: OrderStatus
    totalAmount: number
    deliveryAddress: string
    deliveryNotes: string | null
    riderId: string | null
    createdAt: Date
    updatedAt: Date
    readyAt?: Date | null
    isDelayed: boolean
    delayMessage: string | null
    items: KanbanOrderItem[]
    customer: {
        name: string
    }
}

export interface KanbanColumns {
    pending: KanbanOrder[]
    preparing: KanbanOrder[]
    ready: KanbanOrder[]
}
