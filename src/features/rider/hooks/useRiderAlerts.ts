/**
 * useRiderAlerts Hook
 * 
 * Following SRP: Contains all alert business logic for the rider dashboard.
 * The component only renders the returned alerts.
 * 
 * merchant-ping: ONLY for READY_FOR_PICKUP orders (restaurant waiting for rider to collect)
 * active-red: For IN_TRANSIT orders that exceed delivery time target
 * Delay info for IN_TRANSIT: Shown inline in ActiveDeliveryCard, NOT here
 */

import { useState, useEffect, useCallback } from 'react'
import type { RiderOrder } from '../rider.types'
import { sendRiderFeedbackAction } from '../rider.actions'
import {
    WAITING_THRESHOLD_MINUTES,
    DELIVERY_TARGET_MINUTES,
    DEFAULT_RIDER_FEEDBACK_MESSAGE,
} from '../rider.constants'

interface UseRiderAlertsReturn {
    alerts: RiderAlert[]
    handleFeedback: (orderId: string) => Promise<void>
    isOrderSubmitting: (orderId: string) => boolean
}

export interface RiderAlert {
    id: string
    type: 'waiting' | 'active-green' | 'active-red' | 'merchant-ping'
    title: string
    description: string
    orderId?: string
    timeLeft?: number
    count?: number
}


export function useRiderAlerts(
    availableOrders: RiderOrder[],
    activeDeliveries: RiderOrder[],
    assignedPickups: RiderOrder[]
): UseRiderAlertsReturn {
    const [alerts, setAlerts] = useState<RiderAlert[]>([])
    const [submittingIds, setSubmittingIds] = useState<Set<string>>(new Set())

    const handleFeedback = useCallback(async (orderId: string) => {
        if (submittingIds.has(orderId)) return

        setSubmittingIds(prev => new Set(prev).add(orderId))
        try {
            await sendRiderFeedbackAction(orderId, DEFAULT_RIDER_FEEDBACK_MESSAGE)
        } catch (error) {
            console.error('Error sending feedback:', error)
        } finally {
            setSubmittingIds(prev => {
                const next = new Set(prev)
                next.delete(orderId)
                return next
            })
        }
    }, [submittingIds])

    useEffect(() => {
        const checkTimers = (): void => {
            const newAlerts: RiderAlert[] = []
            const now = Date.now()

            // 1. Waiting Orders Analysis (unassigned orders waiting too long)
            const waitingCritical = availableOrders.filter(order => {
                const readyTime = order.createdAt.getTime()
                return (now - readyTime) > WAITING_THRESHOLD_MINUTES * 60 * 1000
            })

            if (waitingCritical.length > 0) {
                newAlerts.push({
                    id: 'waiting',
                    type: 'waiting',
                    title: '¡Pedidos en espera!',
                    description: `${waitingCritical.length} pedidos llevan más de ${WAITING_THRESHOLD_MINUTES} minutos esperando.`,
                    count: waitingCritical.length,
                })
            }

            // 2. Active Deliveries Analysis (IN_TRANSIT — delivery time exceeded)
            activeDeliveries.forEach(activeDelivery => {
                const startTime = activeDelivery.pickedUpAt
                    ? new Date(activeDelivery.pickedUpAt).getTime()
                    : activeDelivery.updatedAt
                        ? new Date(activeDelivery.updatedAt).getTime()
                        : activeDelivery.createdAt.getTime()

                const diffMinutes = (now - startTime) / 60000

                if (diffMinutes > DELIVERY_TARGET_MINUTES) {
                    newAlerts.push({
                        id: `active-red-${activeDelivery.id}`,
                        type: 'active-red',
                        title: `Demora (+${DELIVERY_TARGET_MINUTES}m) - ${activeDelivery.restaurantName}`,
                        description: '¿Hay algún problema con esta entrega?',
                        orderId: activeDelivery.id,
                    })
                }

                // NOTE: Delay info for IN_TRANSIT is now shown inline in ActiveDeliveryCard
                // No merchant-ping for IN_TRANSIT orders anymore
            })

            // 3. Merchant Ping — ONLY for READY_FOR_PICKUP orders assigned to this rider
            //    This means the restaurant has the food ready and is waiting for the rider
            assignedPickups.forEach(pickup => {
                if (pickup.isDelayed) {
                    newAlerts.unshift({
                        id: `merchant-ping-${pickup.id}`,
                        type: 'merchant-ping',
                        title: `¡${pickup.restaurantName} te busca!`,
                        description: pickup.delayMessage || 'Restaurante reclama recogida',
                        orderId: pickup.id,
                    })
                }
            })

            setAlerts(newAlerts)
        }

        checkTimers()
        const interval = setInterval(checkTimers, 10000)
        return () => clearInterval(interval)
    }, [availableOrders, activeDeliveries, assignedPickups])

    const isOrderSubmitting = (orderId: string) => submittingIds.has(orderId)

    return { alerts, handleFeedback, isOrderSubmitting }
}
