/**
 * LiveOrderTracker Component
 * 
 * Following SRP: Component only renders UI
 * Shows order progress stepper with delay notification button
 */

'use client'

import { useState, useEffect, useCallback } from 'react'
import { ClientOrder, ORDER_STEPS } from '../client.types'
import { notifyOrderDelayAction } from '../client.actions'

const DELAY_THRESHOLD_MINUTES = 30

interface LiveOrderTrackerProps {
    order: ClientOrder
}

export function LiveOrderTracker({ order }: LiveOrderTrackerProps): React.ReactElement {
    const [isNotifying, setIsNotifying] = useState(false)
    const [minutesElapsed, setMinutesElapsed] = useState(0)
    const [notifyError, setNotifyError] = useState<string | null>(null)

    // Calculate current step index
    const currentStepIndex = ORDER_STEPS.findIndex((step) => step.status === order.status)
    const isDelivered = order.status === 'DELIVERED'

    // Update elapsed time every 30 seconds
    useEffect(() => {
        const calcMinutes = (): number =>
            Math.floor((Date.now() - new Date(order.createdAt).getTime()) / (1000 * 60))

        setMinutesElapsed(calcMinutes())

        const interval = setInterval(() => {
            setMinutesElapsed(calcMinutes())
        }, 30_000)

        return () => clearInterval(interval)
    }, [order.createdAt])

    const canNotifyDelay =
        minutesElapsed >= DELAY_THRESHOLD_MINUTES &&
        !order.delayedAlertSentAt &&
        !isDelivered

    const remainingMinutes = Math.max(0, DELAY_THRESHOLD_MINUTES - minutesElapsed)

    const handleNotifyDelay = useCallback(async () => {
        setIsNotifying(true)
        setNotifyError(null)
        const result = await notifyOrderDelayAction(order.id)
        if (!result.success) {
            setNotifyError(result.error ?? 'Error desconocido')
        }
        setIsNotifying(false)
    }, [order.id])

    return (
        <div className="rounded-xl border border-border/60 bg-card p-6 shadow-sm">
            {/* Order header */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h3 className="text-lg font-semibold text-foreground">
                        Pedido #{order.orderNumber.replace('ORD-', '')}
                    </h3>
                    <p className="text-sm text-muted-foreground mt-0.5">
                        {order.restaurant.name}
                    </p>
                </div>
                <div className="text-right">
                    <span className="text-lg font-bold text-primary">
                        {order.totalAmount.toFixed(2)} €
                    </span>
                    <p className="text-xs text-muted-foreground">
                        {minutesElapsed} min
                    </p>
                </div>
            </div>

            {/* Progress stepper */}
            <div className="relative mb-6">
                {/* Background track */}
                <div className="absolute top-5 left-0 right-0 h-1 bg-muted rounded-full" />
                {/* Active track */}
                <div
                    className="absolute top-5 left-0 h-1 bg-primary rounded-full transition-all duration-700 ease-out"
                    style={{
                        width: isDelivered
                            ? '100%'
                            : `${(currentStepIndex / (ORDER_STEPS.length - 1)) * 100}%`,
                    }}
                />

                {/* Steps */}
                <div className="relative flex justify-between">
                    {ORDER_STEPS.map((step, index) => {
                        const isActive = index <= currentStepIndex
                        const isCurrent = index === currentStepIndex
                        return (
                            <div key={step.status} className="flex flex-col items-center gap-2">
                                <div
                                    className={`
                                        w-10 h-10 rounded-full flex items-center justify-center text-sm
                                        transition-all duration-500 z-10
                                        ${isCurrent
                                            ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/30 scale-110 ring-4 ring-primary/20'
                                            : isActive
                                                ? 'bg-primary text-primary-foreground'
                                                : 'bg-muted text-muted-foreground'
                                        }
                                    `}
                                >
                                    {step.icon}
                                </div>
                                <span
                                    className={`text-xs text-center max-w-[80px] leading-tight ${isCurrent
                                        ? 'font-semibold text-primary'
                                        : isActive
                                            ? 'font-medium text-foreground'
                                            : 'text-muted-foreground'
                                        }`}
                                >
                                    {step.label}
                                </span>
                            </div>
                        )
                    })}
                </div>
            </div>

            {/* Rider at door notification */}
            {order.status === 'IN_TRANSIT' && order.riderAtDoorAt && (
                <div className="mb-6 relative overflow-hidden rounded-xl border-2 border-blue-500 bg-blue-50 dark:bg-blue-500/10 p-4 animate-in fade-in slide-in-from-top-3 duration-500">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-500 text-white shadow-lg shadow-blue-500/30">
                            <span className="text-xl animate-bounce">🔔</span>
                        </div>
                        <div>
                            <p className="font-bold text-blue-700 dark:text-blue-300 text-sm">
                                🚪 ¡Tu rider está en la puerta!
                            </p>
                            <p className="text-xs text-blue-600/80 dark:text-blue-400/80 mt-0.5">
                                Acude a recibir tu pedido
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Order items summary */}
            <div className="border-t border-border/40 pt-4 mb-4">
                <div className="space-y-1">
                    {order.items.map((item) => (
                        <div key={item.id} className="flex justify-between text-sm">
                            <span className="text-muted-foreground">
                                {item.quantity}x {item.product.name}
                            </span>
                            <span className="font-medium">
                                {(item.price * item.quantity).toFixed(2)} €
                            </span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Delay notification section */}
            {!isDelivered && (
                <div className="border-t border-border/40 pt-4">
                    {order.delayedAlertSentAt ? (
                        <div className="flex items-center gap-2 text-sm text-amber-600 bg-amber-50 rounded-lg px-4 py-3">
                            <span className="text-lg">⚠️</span>
                            <span>
                                Demora notificada — El restaurante y el repartidor han sido avisados
                            </span>
                        </div>
                    ) : canNotifyDelay ? (
                        <div>
                            <button
                                onClick={handleNotifyDelay}
                                disabled={isNotifying}
                                className="w-full py-3 px-4 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-medium text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                                {isNotifying ? (
                                    <>
                                        <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                        Notificando...
                                    </>
                                ) : (
                                    '⏰ ¿Problemas? Notificar demora'
                                )}
                            </button>
                            {notifyError && (
                                <p className="text-xs text-destructive mt-2 text-center">{notifyError}</p>
                            )}
                        </div>
                    ) : (
                        <div className="text-center">
                            <button
                                disabled
                                className="w-full py-3 px-4 rounded-lg bg-muted text-muted-foreground font-medium text-sm cursor-not-allowed"
                            >
                                Contactar soporte (Disponible en {remainingMinutes} min)
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}
