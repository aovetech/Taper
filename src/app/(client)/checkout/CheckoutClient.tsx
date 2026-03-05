'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import type { Cart } from '@/features/cart/cart.types'
import { placeOrder } from '@/features/order/order.actions'

const DELIVERY_FEE = 2.99
const SERVICE_FEE_RATE = 0.10
const TIP_OPTIONS = [0, 1, 2, 3, 5]

interface CheckoutClientProps {
    cart: Cart
    restaurantName: string
}

export default function CheckoutClient({ cart, restaurantName }: CheckoutClientProps) {
    const [address, setAddress] = useState('')
    const [notes, setNotes] = useState('')
    const [selectedTip, setSelectedTip] = useState(0)
    const [isPending, startTransition] = useTransition()
    const [error, setError] = useState<string | null>(null)
    const router = useRouter()

    const subtotal = cart.items.reduce((acc, item) => {
        return acc + (Number(item.product.price) * item.quantity)
    }, 0)

    const serviceFee = Math.round(subtotal * SERVICE_FEE_RATE * 100) / 100
    const total = subtotal + DELIVERY_FEE + serviceFee + selectedTip

    const handlePlaceOrder = () => {
        if (address.trim().length < 5) {
            setError('La dirección debe tener al menos 5 caracteres')
            return
        }

        setError(null)
        startTransition(async () => {
            try {
                await placeOrder({
                    deliveryAddress: address,
                    deliveryNotes: notes || undefined,
                    riderTip: selectedTip,
                })
            } catch (e: unknown) {
                setError(e instanceof Error ? e.message : 'Error al realizar el pedido')
            }
        })
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
            <div className="max-w-lg mx-auto px-4 py-8">
                {/* Header */}
                <div className="flex items-center gap-3 mb-6">
                    <button
                        onClick={() => router.back()}
                        className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                    >
                        <span className="text-xl">←</span>
                    </button>
                    <div>
                        <h1 className="text-2xl font-bold">Finalizar Pedido</h1>
                        <p className="text-sm text-gray-500">{restaurantName}</p>
                    </div>
                </div>

                {/* Order Items Summary */}
                <section className="bg-white dark:bg-gray-900 rounded-xl p-4 border mb-4 shadow-sm">
                    <h2 className="font-semibold text-sm text-gray-500 uppercase tracking-wider mb-3">
                        Tu Pedido ({cart.items.length} productos)
                    </h2>
                    <div className="space-y-3">
                        {cart.items.map((item) => (
                            <div key={item.id} className="flex justify-between items-center">
                                <div className="flex items-center gap-3">
                                    {item.product.imageUrl && (
                                        <img
                                            src={item.product.imageUrl}
                                            alt={item.product.name}
                                            className="w-10 h-10 rounded-lg object-cover"
                                        />
                                    )}
                                    <div>
                                        <p className="font-medium text-sm">{item.product.name}</p>
                                        <p className="text-xs text-gray-400">x{item.quantity}</p>
                                    </div>
                                </div>
                                <span className="font-semibold text-sm">
                                    {(Number(item.product.price) * item.quantity).toFixed(2)}€
                                </span>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Delivery Address */}
                <section className="bg-white dark:bg-gray-900 rounded-xl p-4 border mb-4 shadow-sm">
                    <h2 className="font-semibold text-sm text-gray-500 uppercase tracking-wider mb-3">
                        📍 Dirección de Entrega
                    </h2>
                    <input
                        type="text"
                        placeholder="Calle, número, piso, puerta..."
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        className="w-full px-4 py-3 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                    />
                    <textarea
                        placeholder="Notas para el rider (opcional): timbre, código portal..."
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        rows={2}
                        className="w-full mt-2 px-4 py-3 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm focus:ring-2 focus:ring-primary focus:border-transparent transition-all resize-none"
                    />
                </section>

                {/* Tip Selector */}
                <section className="bg-white dark:bg-gray-900 rounded-xl p-4 border mb-4 shadow-sm">
                    <h2 className="font-semibold text-sm text-gray-500 uppercase tracking-wider mb-1">
                        💚 Propina para el Rider
                    </h2>
                    <p className="text-xs text-gray-400 mb-3">El 100% va directamente al rider</p>
                    <div className="flex gap-2">
                        {TIP_OPTIONS.map((tip) => (
                            <button
                                key={tip}
                                onClick={() => setSelectedTip(tip)}
                                className={`flex-1 py-2.5 rounded-lg text-sm font-bold transition-all border-2 ${selectedTip === tip
                                    ? 'border-green-500 bg-green-50 dark:bg-green-900/20 text-green-600'
                                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 text-gray-600 dark:text-gray-400'
                                    }`}
                            >
                                {tip === 0 ? 'No' : `${tip.toFixed(0)}€`}
                            </button>
                        ))}
                    </div>
                </section>

                {/* Price Breakdown */}
                <section className="bg-white dark:bg-gray-900 rounded-xl p-4 border mb-6 shadow-sm">
                    <h2 className="font-semibold text-sm text-gray-500 uppercase tracking-wider mb-3">
                        Desglose de Precio
                    </h2>
                    <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                            <span className="text-gray-500">Cesta (Precio Comercio)</span>
                            <span className="font-medium">{subtotal.toFixed(2)}€</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-500">Gastos de Envío</span>
                            <span className="font-medium">{DELIVERY_FEE.toFixed(2)}€</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-500">Tarifa de Servicio (10%)</span>
                            <span className="font-medium">{serviceFee.toFixed(2)}€</span>
                        </div>
                        {selectedTip > 0 && (
                            <div className="flex justify-between text-green-600">
                                <span>Propina Rider</span>
                                <span className="font-medium">{selectedTip.toFixed(2)}€</span>
                            </div>
                        )}
                        <div className="border-t pt-2 mt-2 flex justify-between text-base">
                            <span className="font-bold">Precio Final (con Rider)</span>
                            <span className="font-bold text-lg">{total.toFixed(2)}€</span>
                        </div>
                    </div>
                </section>

                {/* Error */}
                {error && (
                    <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-600 text-sm">
                        {error}
                    </div>
                )}

                {/* Place Order Button */}
                <button
                    onClick={handlePlaceOrder}
                    disabled={isPending || address.trim().length < 5}
                    className="w-full py-4 rounded-xl bg-primary text-primary-foreground font-bold text-base hover:opacity-90 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
                >
                    {isPending ? (
                        <span className="flex items-center justify-center gap-2">
                            <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                            Procesando...
                        </span>
                    ) : (
                        `Pagar ${total.toFixed(2)}€`
                    )}
                </button>

                <p className="text-center text-xs text-gray-400 mt-3">
                    Al realizar el pedido aceptas los términos y condiciones de Táper
                </p>
            </div>
        </div>
    )
}
