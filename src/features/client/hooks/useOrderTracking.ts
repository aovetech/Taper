/**
 * useOrderTracking Hook
 * 
 * Following SRP: Hook handles polling logic only
 * Uses router.refresh() to trigger RSC re-fetch at intervals
 */

'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { POLLING_INTERVAL_MS } from '../client.constants'

/**
 * Polls for order status updates by refreshing the RSC tree
 * Only polls when there are active orders
 * 
 * @param hasActiveOrders - Whether there are orders to track
 */
export function useOrderTracking(hasActiveOrders: boolean): void {
    const router = useRouter()

    useEffect(() => {
        if (!hasActiveOrders) return

        const interval = setInterval(() => {
            router.refresh()
        }, POLLING_INTERVAL_MS)

        return () => clearInterval(interval)
    }, [hasActiveOrders, router])
}
