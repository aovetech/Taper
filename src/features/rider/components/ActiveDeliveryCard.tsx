'use client'

import Link from 'next/link'
import type { RiderOrder } from '../rider.types'

interface ActiveDeliveryCardProps {
    order: RiderOrder
}

export default function ActiveDeliveryCard({ order }: ActiveDeliveryCardProps) {
    const DELIVERY_TARGET_MINUTES = 15;

    const now = Date.now();
    const startTime = order.pickedUpAt
        ? new Date(order.pickedUpAt).getTime()
        : order.updatedAt
            ? new Date(order.updatedAt).getTime()
            : new Date(order.createdAt).getTime();

    const diffMinutes = (now - startTime) / 60000;
    const isOverTime = diffMinutes > DELIVERY_TARGET_MINUTES;
    const timeLeft = Math.max(0, Math.floor(DELIVERY_TARGET_MINUTES - diffMinutes));

    const elapsedSinceOrder = Math.floor((now - new Date(order.createdAt).getTime()) / 60000);

    return (
        <Link href={`/rider/delivery/${order.id}`} className="block">
            <div className={`mb-4 p-4 rounded-xl border transition-all group relative overflow-hidden ${isOverTime
                ? 'bg-red-950/30 border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.1)] hover:shadow-[0_0_20px_rgba(239,68,68,0.2)]'
                : ''
                }`}
                style={!isOverTime ? {
                    backgroundColor: 'var(--rider-surface)',
                    borderColor: 'var(--rider-accent-border)',
                    boxShadow: '0 0 15px var(--rider-accent-muted)',
                } : undefined}
            >
                <div className="flex items-center gap-3">
                    <div className="relative">
                        <div className={`absolute -inset-1 rounded-full animate-ping ${isOverTime ? 'bg-red-500/20' : ''}`} style={!isOverTime ? { backgroundColor: 'var(--rider-accent-muted)' } : undefined} />
                        <div className={`relative border-2 rounded-full p-2 ${isOverTime ? 'bg-red-950 border-red-500' : ''}`} style={!isOverTime ? { backgroundColor: 'var(--rider-surface-deep)', borderColor: 'var(--rider-accent)' } : undefined}>
                            <span className={`material-icons text-xl ${isOverTime ? 'text-red-500' : ''}`} style={!isOverTime ? { color: 'var(--rider-accent)' } : undefined}>
                                delivery_dining
                            </span>
                        </div>
                    </div>
                    <div className="flex-1">
                        <div className="flex justify-between items-start mb-1">
                            {isOverTime ? (
                                <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-red-500/20 text-red-500 uppercase tracking-wider border border-red-500/30 animate-pulse">
                                    ⚠ Demora (+{DELIVERY_TARGET_MINUTES}m)
                                </span>
                            ) : (
                                <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider" style={{ backgroundColor: 'var(--rider-accent-muted)', color: 'var(--rider-accent)', border: '1px solid var(--rider-accent-border)' }}>
                                    <span className="material-icons text-[10px] mr-1">timer</span>
                                    Quedan {timeLeft}m
                                </span>
                            )}
                        </div>
                        <h3 className="font-bold text-lg transition-colors" style={{ color: isOverTime ? undefined : 'var(--rider-text)' }}>
                            {order.restaurantName}
                        </h3>
                        <p className="text-sm" style={{ color: 'var(--rider-text-secondary)' }}>
                            {order.orderNumber} · {order.deliveryAddress}
                        </p>
                    </div>
                </div>

                {/* Elapsed time */}
                <div className="mt-3 flex items-center gap-2 bg-amber-500/10 border border-amber-500/20 rounded-lg px-3 py-2">
                    <span className="material-icons text-amber-500 text-sm">schedule</span>
                    <p className="text-amber-400 text-xs font-medium">
                        Han pasado <span className="font-bold text-amber-300">{elapsedSinceOrder} minutos</span> desde que el cliente realizó el pedido
                    </p>
                </div>

                {/* Rider-reported delay message */}
                {order.delayMessage && (
                    <div className="mt-2 flex items-center gap-2 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
                        <span className="material-icons text-red-400 text-sm">report</span>
                        <p className="text-red-300 text-xs">{order.delayMessage}</p>
                    </div>
                )}

                {/* Progress Bar */}
                <div className="mt-3 h-1 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--rider-overlay)' }}>
                    <div
                        className={`h-full transition-all duration-1000 ${isOverTime ? 'bg-red-500 w-full' : ''}`}
                        style={!isOverTime ? {
                            backgroundColor: 'var(--rider-accent)',
                            width: `${Math.min(100, (diffMinutes / DELIVERY_TARGET_MINUTES) * 100)}%`,
                        } : { width: '100%' }}
                    />
                </div>
            </div>
        </Link>
    )
}
