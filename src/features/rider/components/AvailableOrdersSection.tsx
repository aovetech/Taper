'use client'

import { useState } from 'react'
import type { RiderOrder } from '../rider.types'
import OrderCard from './OrderCard'

interface AvailableOrdersSectionProps {
    orders: RiderOrder[]
}

export default function AvailableOrdersSection({ orders }: AvailableOrdersSectionProps) {
    const [isAccepting, setIsAccepting] = useState(true)

    return (
        <div className="mb-4">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                    <h2 className="text-lg font-bold" style={{ color: 'var(--rider-text)' }}>
                        Pedidos Disponibles
                    </h2>
                    <span className="text-xs font-bold px-2 py-1 rounded-full" style={{ backgroundColor: 'var(--rider-accent-muted)', color: 'var(--rider-accent)', border: '1px solid var(--rider-accent-border)' }}>
                        {orders.length}
                    </span>
                </div>

                <button
                    onClick={() => setIsAccepting(!isAccepting)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${!isAccepting
                        ? 'bg-orange-500/10 text-orange-500 border border-orange-500/50 hover:bg-orange-500/20'
                        : ''
                        }`}
                    style={isAccepting ? {
                        backgroundColor: 'var(--rider-surface)',
                        color: 'var(--rider-accent)',
                        border: '1px solid var(--rider-accent-border)',
                    } : undefined}
                >
                    {isAccepting ? (
                        <>
                            <span className="material-icons text-base">work_outline</span>
                            Mochila Disponible
                        </>
                    ) : (
                        <>
                            <span className="material-icons text-base">work_off</span>
                            Mochila Llena
                        </>
                    )}
                </button>
            </div>

            {isAccepting ? (
                orders.length > 0 ? (
                    <div className="space-y-3">
                        {orders.map((order) => (
                            <OrderCard key={order.id} order={order} />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-16 rounded-xl" style={{ backgroundColor: 'var(--rider-surface)', border: '1px solid var(--rider-border)' }}>
                        <span className="material-icons text-5xl mb-3 block" style={{ color: 'var(--rider-text-dim)' }}>
                            inventory_2
                        </span>
                        <p className="font-medium" style={{ color: 'var(--rider-text-muted)' }}>
                            No hay pedidos disponibles
                        </p>
                        <p className="text-xs mt-1" style={{ color: 'var(--rider-text-dim)' }}>
                            Los nuevos pedidos aparecerán aquí
                        </p>
                    </div>
                )
            ) : (
                <div className="bg-orange-500/10 border border-orange-500/20 rounded-xl p-6 text-center">
                    <div className="w-16 h-16 bg-orange-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                        <span className="material-icons text-orange-500 text-3xl">
                            pause_circle
                        </span>
                    </div>
                    <h3 className="text-orange-500 font-bold text-lg mb-2">
                        No estás aceptando pedidos
                    </h3>
                    <p className="text-sm" style={{ color: 'var(--rider-text-secondary)' }}>
                        Termina tus entregas actuales o activa tu disponibilidad para ver nuevos pedidos.
                    </p>
                </div>
            )}
        </div>
    )
}
