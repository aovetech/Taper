'use client'

import { useState, useEffect } from 'react'
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { History, Loader2, Package, XCircle, CheckCircle2 } from 'lucide-react'
import { getRestaurantHistoryAction } from '../admin.actions'

interface ArchivedOrderItem {
    id: string
    quantity: number
    product: { name: string }
}

interface ArchivedOrder {
    id: string
    orderNumber: string
    status: string
    totalAmount: number | string | { toString(): string }
    createdAt: string | Date
    delayMessage: string | null
    items: ArchivedOrderItem[]
    customer: { name: string }
    rider: { name: string } | null
}

interface RestaurantHistoryModalProps {
    restaurantId: string
    restaurantName: string
}

export function RestaurantHistoryModal({ restaurantId, restaurantName }: RestaurantHistoryModalProps) {
    const [isOpen, setIsOpen] = useState(false)
    const [loading, setLoading] = useState(false)
    const [orders, setOrders] = useState<ArchivedOrder[]>([])

    useEffect(() => {
        if (isOpen && orders.length === 0) {
            fetchHistory()
        }
    }, [isOpen])

    const fetchHistory = async () => {
        setLoading(true)
        try {
            const result = await getRestaurantHistoryAction(restaurantId)
            if (result.success) {
                setOrders(result.data || [])
            }
        } catch (error) {
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                    <History className="h-4 w-4" />
                    <span className="sr-only">Ver historial</span>
                </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[85vh]">
                <DialogHeader>
                    <DialogTitle>Historial de {restaurantName}</DialogTitle>
                </DialogHeader>

                <ScrollArea className="h-[60vh] pr-4">
                    {loading ? (
                        <div className="flex justify-center py-8">
                            <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
                        </div>
                    ) : orders.length === 0 ? (
                        <div className="text-center py-8 text-gray-400 border border-dashed rounded-lg">
                            No hay historial de pedidos archivados.
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {orders.map((order) => (
                                <div key={order.id} className="bg-white dark:bg-gray-800 p-4 rounded-lg border shadow-sm">
                                    <div className="flex justify-between items-start mb-2">
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className="font-mono text-sm font-bold">
                                                    #{order.orderNumber.replace('ORD-', '').slice(-4)}
                                                </span>
                                                <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${order.status === 'DELIVERED'
                                                    ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                                    : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                                                    }`}>
                                                    {order.status === 'DELIVERED' ? 'Entregado' : 'Cancelado'}
                                                </span>
                                            </div>
                                            <p className="text-xs text-gray-500 mt-1">
                                                {new Date(order.createdAt).toLocaleString('es-ES')}
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-bold">{Number(order.totalAmount).toFixed(2)}€</p>
                                        </div>
                                    </div>

                                    {/* Items */}
                                    <div className="space-y-1 mb-3">
                                        {order.items.map((item: ArchivedOrderItem) => (
                                            <div key={item.id} className="text-sm flex items-center gap-2 text-gray-600 dark:text-gray-300">
                                                <span className="font-semibold text-gray-900 dark:text-gray-100">{item.quantity}x</span>
                                                <span>{item.product.name}</span>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Footer Info */}
                                    <div className="flex flex-wrap gap-4 text-xs text-gray-500 pt-3 border-t">
                                        <div className="flex items-center gap-1">
                                            <span className="font-semibold">Cliente:</span>
                                            {order.customer.name}
                                        </div>
                                        {order.rider && (
                                            <div className="flex items-center gap-1">
                                                <span className="font-semibold">Rider:</span>
                                                {order.rider.name}
                                            </div>
                                        )}
                                        {order.delayMessage && (
                                            <div className="w-full mt-1 bg-red-50 dark:bg-red-900/20 text-red-600 p-2 rounded border border-red-200 dark:border-red-800">
                                                🚨 {order.delayMessage}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </ScrollArea>
            </DialogContent>
        </Dialog>
    )
}
