/**
 * Type definitions for Admin Dashboard
 * 
 * Following SRP: Types are centralized and reusable
 */

export interface AdminStats {
    users: number
    restaurants: number
    orders: number
}

export interface RestaurantOwnerStats {
    orders: number
    products: number
    restaurantName: string
}

export type DashboardStats = AdminStats | RestaurantOwnerStats

// Type guards for discriminating union
export function isAdminStats(stats: DashboardStats): stats is AdminStats {
    return 'users' in stats && 'restaurants' in stats
}

export function isRestaurantOwnerStats(stats: DashboardStats): stats is RestaurantOwnerStats {
    return 'restaurantName' in stats && 'products' in stats
}

// Restaurant management types
export interface RestaurantListItem {
    id: string
    name: string
    slug: string
    address: string
    imageUrl: string | null
    status: 'DRAFT' | 'ACTIVE' | 'ARCHIVED'
    isVerified: boolean
    categories: string[]
    createdAt: Date
}

export interface RestaurantsByStatus {
    active: RestaurantListItem[]
    draft: RestaurantListItem[]
    archived: RestaurantListItem[]
}

// Dashboard visualization types
export interface OrderStatusBreakdown {
    completed: number
    delayed: number
    incidents: number
    total: number
}

export interface RiderAvailability {
    activeRiders: number
    totalRiders: number
    onDelivery: number
    idle: number
}

export interface TrafficHourlyEntry {
    hour: string
    count: number
}

export interface TrafficMetrics {
    hourly: TrafficHourlyEntry[]
    totalLast6h: number
    peakHour: string
    peakCount: number
}

// Incident detail types
export interface IncidentDetail {
    id: string
    orderNumber: string
    status: string
    delayMessage: string | null
    isDelayed: boolean
    createdAt: Date
    readyAt: Date | null
    pickedUpAt: Date | null
    deliveredAt: Date | null
    deliveryAddress: string
    deliveryNotes: string | null
    totalAmount: string
    customer: {
        id: string
        name: string | null
        email: string
        phone: string | null
    }
    restaurant: {
        id: string
        name: string
        phone: string | null
        address: string | null
    }
    rider: {
        id: string
        name: string | null
        email: string
        phone: string | null
    } | null
    items: {
        id: string
        quantity: number
        price: string
        product: {
            name: string
        }
    }[]
}

