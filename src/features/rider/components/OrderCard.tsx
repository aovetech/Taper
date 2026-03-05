'use client'

import { useTransition } from 'react'
import type { RiderOrder } from '../rider.types'
import { acceptOrderAction } from '../rider.actions'
import { RIDER_COMMISSION_RATE } from '../rider.constants'
import { useRouter } from 'next/navigation'

interface OrderCardProps {
    order: RiderOrder
}

export default function OrderCard({ order }: OrderCardProps) {
    const [isPending, startTransition] = useTransition()
    const router = useRouter()

    const handleAccept = () => {
        startTransition(async () => {
            try {
                const result = await acceptOrderAction(order.id)

                if (result?.success) {
                    router.push('/rider/dashboard')
                } else {
                    if (!result) {
                        alert('Error: El servidor no devolvió respuesta (result is null/undefined)');
                    } else {
                        alert(`Error del servidor: ${result.error || 'Sin mensaje de error'}`);
                    }
                }
            } catch (error) {
                console.error('Error accepting order:', error)
                const msg = error instanceof Error ? error.message : String(error);
                alert(`Excepción en cliente: ${msg}`)
            }
        })
    }

    const minutesAgo = Math.round(
        (Date.now() - new Date(order.createdAt).getTime()) / 60000
    )

    const earnings = (order.totalAmount * RIDER_COMMISSION_RATE).toFixed(2)

    return (
        <div className="rounded-xl p-4 transition-all duration-200 shadow-sm" style={{ backgroundColor: 'var(--rider-surface)', border: '1px solid var(--rider-border)' }}>
            {/* Header */}
            <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-3">
                    <div className="p-2 rounded-full" style={{ backgroundColor: 'var(--rider-accent-muted)' }}>
                        <span className="material-icons text-xl" style={{ color: 'var(--rider-accent)' }}>
                            store
                        </span>
                    </div>
                    <div>
                        <h3 className="font-bold text-base" style={{ color: 'var(--rider-text)' }}>
                            {order.restaurantName}
                        </h3>
                        <p className="text-xs" style={{ color: 'var(--rider-text-secondary)' }}>
                            {order.orderNumber} · hace {minutesAgo} min
                        </p>
                    </div>
                </div>
                <div className="flex flex-col items-end">
                    <span className="font-bold text-lg" style={{ color: 'var(--rider-accent)' }}>
                        {earnings}€
                    </span>
                    <span className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--rider-text-muted)' }}>
                        Ganancia
                    </span>
                </div>
            </div>

            {/* Delivery Address */}
            <div className="flex items-start gap-2 mb-3 rounded-lg p-3" style={{ backgroundColor: 'var(--rider-overlay-deep)' }}>
                <span className="material-icons text-base mt-0.5" style={{ color: 'var(--rider-text-secondary)' }}>
                    place
                </span>
                <div className="flex-1">
                    <p className="text-sm font-medium" style={{ color: 'var(--rider-text)' }}>
                        {order.deliveryAddress}
                    </p>
                    {order.deliveryNotes && (
                        <p className="text-xs mt-1" style={{ color: 'var(--rider-text-muted)' }}>
                            📝 {order.deliveryNotes}
                        </p>
                    )}
                </div>
            </div>

            {/* Items summary */}
            <div className="flex items-center gap-2 mb-4">
                <span className="material-icons text-sm" style={{ color: 'var(--rider-text-muted)' }}>
                    inventory_2
                </span>
                <span className="text-xs" style={{ color: 'var(--rider-text-secondary)' }}>
                    {order.items.reduce((acc, item) => acc + item.quantity, 0)} artículos · {order.totalAmount.toFixed(2)}€ total
                </span>
            </div>

            {/* Accept Button */}
            <button
                onClick={handleAccept}
                disabled={isPending}
                className="w-full py-3 rounded-lg font-bold text-sm uppercase tracking-wider transition-all duration-200 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                style={{
                    backgroundColor: 'var(--rider-accent)',
                    color: 'var(--rider-btn-text)',
                    boxShadow: '0 0 15px var(--rider-accent-muted)',
                }}
            >
                {isPending ? (
                    <>
                        <span className="material-icons animate-spin text-base">
                            autorenew
                        </span>
                        Aceptando...
                    </>
                ) : (
                    <>
                        <span className="material-icons text-base">
                            delivery_dining
                        </span>
                        Aceptar Pedido
                    </>
                )}
            </button>
        </div>
    )
}
