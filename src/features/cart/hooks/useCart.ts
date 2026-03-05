/**
 * Custom Hook for Cart Logic
 * 
 * Following SRP: Hook contains ALL business logic and state management
 * Component will be "dumb" and only render UI
 * 
 * This is the "Orchestrator Hook" pattern
 */

'use client'

import { useState, useEffect, useMemo, useTransition } from 'react'
import { updateQuantity, removeFromCart } from '../cart.actions'
import { Cart, CartItem } from '../cart.types'

export function useCart(initialCart: Cart | null) {
    const [isPending, startTransition] = useTransition()
    const [isOpen, setIsOpen] = useState(false)
    const [optimisticCart, setOptimisticCart] = useState<Cart | null>(initialCart)

    // Sync with server state when it changes
    useEffect(() => {
        setOptimisticCart(initialCart)
    }, [initialCart])

    // Derived state (memoized for performance)
    const items = optimisticCart?.items || []

    const total = useMemo(() => {
        return items.reduce((acc, item) => acc + (Number(item.product.price) * item.quantity), 0)
    }, [items])

    const totalItems = useMemo(() => {
        return items.reduce((acc, item) => acc + item.quantity, 0)
    }, [items])

    // Business logic: Update quantity with optimistic UI
    const handleUpdateQuantity = (itemId: string, newQuantity: number) => {
        // Optimistic update
        setOptimisticCart(prev => {
            if (!prev) return null
            return {
                ...prev,
                items: prev.items.map(item =>
                    item.id === itemId ? { ...item, quantity: newQuantity } : item
                ).filter(item => item.quantity > 0)
            }
        })

        // Server update
        startTransition(async () => {
            await updateQuantity(itemId, newQuantity)
        })
    }

    // Business logic: Remove item with optimistic UI
    const handleRemove = (itemId: string) => {
        // Optimistic update
        setOptimisticCart(prev => {
            if (!prev) return null
            return {
                ...prev,
                items: prev.items.filter(item => item.id !== itemId)
            }
        })

        // Server update
        startTransition(async () => {
            await removeFromCart(itemId)
        })
    }

    // Business logic: Increment quantity
    const incrementQuantity = (itemId: string, currentQuantity: number) => {
        handleUpdateQuantity(itemId, currentQuantity + 1)
    }

    // Business logic: Decrement quantity
    const decrementQuantity = (itemId: string, currentQuantity: number) => {
        handleUpdateQuantity(itemId, currentQuantity - 1)
    }

    return {
        // State
        items,
        total,
        totalItems,
        isPending,
        isOpen,

        // Actions
        setIsOpen,
        incrementQuantity,
        decrementQuantity,
        handleRemove,
    }
}
