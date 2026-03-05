/**
 * Order Domain Constants
 *
 * Central source of truth for all order-related business configuration.
 * Following Configuration-over-Logic: No magic numbers in logic files.
 */

import { OrderStatus } from '@prisma/client'

// ─── Fee Structure (Tupper Business Model) ────────────────────

/** Fixed delivery fee charged to the customer per order (€) */
export const DELIVERY_FEE = 2.99

/** Service fee rate applied to the subtotal (10%) */
export const SERVICE_FEE_RATE = 0.10

// ─── Order Number Generation ──────────────────────────────────

/** Prefix for generated order numbers */
export const ORDER_NUMBER_PREFIX = 'ORD'

// ─── Status Transitions (Kanban Pipeline) ─────────────────────

/**
 * Valid status transitions for the order pipeline.
 * Ensures orders can only move forward through the defined workflow.
 *
 * PENDING → PREPARING or CANCELLED
 * PREPARING → READY_FOR_PICKUP or CANCELLED
 * READY_FOR_PICKUP → IN_TRANSIT
 * IN_TRANSIT → DELIVERED
 * DELIVERED → (terminal)
 * CANCELLED → (terminal)
 */
export const VALID_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
    PENDING: ['PREPARING', 'CANCELLED'],
    PREPARING: ['READY_FOR_PICKUP', 'CANCELLED'],
    READY_FOR_PICKUP: ['IN_TRANSIT'],
    IN_TRANSIT: ['DELIVERED'],
    DELIVERED: [],
    CANCELLED: [],
}

// ─── Status Groups ────────────────────────────────────────────

/** Statuses considered "active" (order is being processed) */
export const ACTIVE_ORDER_STATUSES: OrderStatus[] = [
    'PENDING',
    'PREPARING',
    'READY_FOR_PICKUP',
    'IN_TRANSIT',
]

/** Statuses considered "terminal" (order is finished) */
export const TERMINAL_ORDER_STATUSES: OrderStatus[] = [
    'DELIVERED',
    'CANCELLED',
]
