'use client'

/**
 * NotificationBar Component
 * 
 * Following SRP: Component only renders UI alerts.
 * All business logic (timer checks, thresholds) lives in useRiderAlerts hook.
 */

import { useRouter } from 'next/navigation'
import type { RiderOrder } from '../rider.types'
import { useRiderAlerts, type RiderAlert } from '../hooks/useRiderAlerts'

interface NotificationBarProps {
    availableOrders: RiderOrder[]
    activeDeliveries: RiderOrder[]
    assignedPickups: RiderOrder[]
}

/**
 * Renders a single alert based on its type
 */
function AlertItem({
    alert,
    onFeedback,
    isSubmitting,
    onNavigate
}: {
    alert: RiderAlert
    onFeedback: (orderId: string) => Promise<void>
    isSubmitting: boolean
    onNavigate: (path: string) => void
}) {
    switch (alert.type) {
        case 'waiting':
            return (
                <div className="bg-orange-500/10 border-l-4 border-orange-500 p-3 rounded-r flex items-center justify-between animate-pulse">
                    <div className="flex items-center gap-3">
                        <span className="material-icons text-orange-500">access_time</span>
                        <div>
                            <p className="text-orange-500 font-bold text-sm">{alert.title}</p>
                            <p className="text-xs" style={{ color: 'var(--rider-text-secondary)' }}>{alert.description}</p>
                        </div>
                    </div>
                    <button
                        onClick={() => onNavigate('/rider/dashboard')}
                        className="bg-orange-500 text-white px-3 py-1 rounded text-xs font-bold"
                    >
                        VER PEDIDOS
                    </button>
                </div>
            )

        case 'active-green':
            return (
                <div className="border-l-4 p-3 rounded-r flex items-center justify-between" style={{ backgroundColor: 'var(--rider-surface)', borderColor: 'var(--rider-accent)' }}>
                    <div className="flex items-center gap-3">
                        <span className="material-icons animate-spin-slow" style={{ color: 'var(--rider-accent)' }}>timer</span>
                        <div>
                            <p className="font-bold text-sm" style={{ color: 'var(--rider-accent)' }}>{alert.title}</p>
                            <p className="text-xs font-mono" style={{ color: 'var(--rider-text-secondary)' }}>{alert.description}</p>
                        </div>
                    </div>
                </div>
            )

        case 'active-red':
            return (
                <div className="bg-red-500/10 border-l-4 border-red-500 p-3 rounded-r">
                    <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3">
                            <span className="material-icons text-red-500">warning</span>
                            <div>
                                <p className="text-red-500 font-bold text-sm">{alert.title}</p>
                                <p className="text-xs" style={{ color: 'var(--rider-text-secondary)' }}>{alert.description}</p>
                            </div>
                        </div>
                    </div>
                    {alert.orderId && (
                        <button
                            onClick={() => onFeedback(alert.orderId!)}
                            disabled={isSubmitting}
                            className="w-full bg-red-500/20 hover:bg-red-500/30 text-red-500 border border-red-500/50 rounded py-2 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                        >
                            <span className="material-icons text-sm">directions_bike</span>
                            {isSubmitting ? 'ENVIANDO...' : 'SIGO EN REPARTO (ENVIAR FEEDBACK)'}
                        </button>
                    )}
                </div>
            )

        case 'merchant-ping':
            return (
                <div className="bg-red-600 text-white p-3 rounded shadow-lg animate-pulse flex flex-col gap-2">
                    <div className="flex items-center gap-2 font-bold">
                        <span className="material-icons">campaign</span>
                        <span>{alert.title}</span>
                    </div>
                    <p className="text-xs">{alert.description}</p>
                    {alert.orderId && (
                        <div className="flex gap-2 mt-1">
                            <button
                                className="bg-white text-red-600 px-3 py-1 rounded text-xs font-bold flex-1"
                                onClick={() => onNavigate(`/rider/delivery/${alert.orderId}`)}
                            >
                                VER PEDIDO
                            </button>
                        </div>
                    )}
                </div>
            )
    }
}

export default function NotificationBar({ availableOrders, activeDeliveries, assignedPickups }: NotificationBarProps) {
    const { alerts, handleFeedback, isOrderSubmitting } = useRiderAlerts(availableOrders, activeDeliveries, assignedPickups)
    const router = useRouter()

    if (alerts.length === 0) return null

    return (
        <div className="mb-4 space-y-2">
            {alerts.map((alert) => (
                <AlertItem
                    key={alert.id}
                    alert={alert}
                    onFeedback={handleFeedback}
                    isSubmitting={alert.orderId ? isOrderSubmitting(alert.orderId) : false}
                    onNavigate={(path) => router.push(path)}
                />
            ))}
        </div>
    )
}
