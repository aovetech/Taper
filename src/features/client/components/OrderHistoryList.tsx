/**
 * OrderHistoryList Component
 * 
 * Following SRP: Component only renders UI
 * Lists DELIVERED/CANCELLED orders with review button
 */

'use client'

import { useState } from 'react'
import { ClientOrder } from '../client.types'
import { ReviewModal } from './ReviewModal'

interface OrderHistoryListProps {
    orders: ClientOrder[]
}

export function OrderHistoryList({ orders }: OrderHistoryListProps): React.ReactElement {
    const [reviewOrder, setReviewOrder] = useState<ClientOrder | null>(null)

    if (orders.length === 0) {
        return (
            <div className="text-center py-16">
                <div className="text-5xl mb-4">📦</div>
                <h3 className="text-lg font-semibold text-foreground mb-1">
                    Sin pedidos anteriores
                </h3>
                <p className="text-sm text-muted-foreground">
                    Tus pedidos completados aparecerán aquí
                </p>
            </div>
        )
    }

    return (
        <>
            <div className="space-y-4">
                {orders.map((order) => (
                    <div
                        key={order.id}
                        className="rounded-xl border border-border/60 bg-card p-5 shadow-sm hover:shadow-md transition-shadow"
                    >
                        {/* Header */}
                        <div className="flex items-start justify-between mb-3">
                            <div>
                                <div className="flex items-center gap-2">
                                    <h3 className="font-semibold text-foreground">
                                        {order.restaurant.name}
                                    </h3>
                                    <span
                                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${order.status === 'DELIVERED'
                                                ? 'bg-emerald-100 text-emerald-700'
                                                : 'bg-red-100 text-red-700'
                                            }`}
                                    >
                                        {order.status === 'DELIVERED' ? '✓ Entregado' : '✕ Cancelado'}
                                    </span>
                                </div>
                                <p className="text-xs text-muted-foreground mt-0.5">
                                    #{order.orderNumber.replace('ORD-', '')} · {' '}
                                    {new Date(order.createdAt).toLocaleDateString('es-ES', {
                                        day: 'numeric',
                                        month: 'short',
                                        year: 'numeric',
                                        hour: '2-digit',
                                        minute: '2-digit',
                                    })}
                                </p>
                            </div>
                            <span className="text-lg font-bold text-foreground">
                                {order.totalAmount.toFixed(2)} €
                            </span>
                        </div>

                        {/* Items */}
                        <div className="border-t border-border/40 pt-3 mb-3">
                            <div className="space-y-1">
                                {order.items.map((item) => (
                                    <div key={item.id} className="flex justify-between text-sm">
                                        <span className="text-muted-foreground">
                                            {item.quantity}x {item.product.name}
                                        </span>
                                        <span className="text-foreground font-medium">
                                            {(item.price * item.quantity).toFixed(2)} €
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Review section */}
                        {order.status === 'DELIVERED' && (
                            <div className="border-t border-border/40 pt-3">
                                {order.review ? (
                                    <div className="flex items-center gap-2">
                                        <div className="flex gap-0.5">
                                            {[1, 2, 3, 4, 5].map((star) => (
                                                <span
                                                    key={star}
                                                    className={`text-sm ${star <= order.review!.rating
                                                            ? 'text-amber-400'
                                                            : 'text-muted-foreground/30'
                                                        }`}
                                                >
                                                    ★
                                                </span>
                                            ))}
                                        </div>
                                        {order.review.comment && (
                                            <span className="text-xs text-muted-foreground truncate">
                                                — {order.review.comment}
                                            </span>
                                        )}
                                    </div>
                                ) : (
                                    <button
                                        onClick={() => setReviewOrder(order)}
                                        className="text-sm font-medium text-primary hover:text-primary/80 transition-colors flex items-center gap-1.5"
                                    >
                                        <span>⭐</span>
                                        Añadir Reseña
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {/* Review Modal */}
            {reviewOrder && (
                <ReviewModal
                    isOpen={!!reviewOrder}
                    onClose={() => setReviewOrder(null)}
                    orderId={reviewOrder.id}
                    restaurantId={reviewOrder.restaurant.id}
                    restaurantName={reviewOrder.restaurant.name}
                    googlePlaceId={reviewOrder.restaurant.googlePlaceId}
                />
            )}
        </>
    )
}
