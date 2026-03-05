/**
 * Type definitions for Cart domain
 * 
 * Centralized types following DRY principle
 */

export interface CartProduct {
    id: string
    name: string
    description: string | null
    price: number
    imageUrl: string | null
    isAvailable: boolean
    category: string | null
    createdAt: Date
    updatedAt: Date
    restaurantId: string
    isFeatured: boolean
    discountPrice: number | null
    isBundle: boolean
}

export interface CartItem {
    id: string
    quantity: number
    cartId: string
    productId: string
    product: CartProduct
}

export interface Cart {
    id: string
    userId: string
    createdAt: Date
    updatedAt: Date
    items: CartItem[]
}

export interface CartSummary {
    itemCount: number
    totalAmount: number
}
