/**
 * Type definitions for Rider domain
 * 
 * Centralized types following DRY principle
 */

export interface RiderOrderItem {
    id: string
    quantity: number
    price: number
    productName: string
    isBundle: boolean
    bundleItemNames: string[]
}

export interface RiderOrder {
    id: string
    orderNumber: string
    status: string
    totalAmount: number
    deliveryAddress: string
    deliveryNotes: string | null

    createdAt: Date
    updatedAt: Date
    restaurantName: string
    restaurantAddress: string
    customerName: string
    items: RiderOrderItem[]
    readyAt?: Date
    pickedUpAt?: Date
    isDelayed: boolean
    delayMessage: string | null
    riderAtDoorAt: Date | null
}

export interface RiderStats {
    totalDeliveries: number
    totalEarnings: number
    avgDeliveryTime: number // in minutes
    onTimePercentage: number
    todayDeliveries: number
    todayEarnings: number
}

export interface DeliveryHistoryEntry {
    id: string
    orderNumber: string
    restaurantName: string
    deliveryAddress: string
    totalAmount: number
    earnings: number
    completedAt: Date
    status: string
    itemCount: number
}
