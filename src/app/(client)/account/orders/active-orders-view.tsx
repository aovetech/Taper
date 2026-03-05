/**
 * ActiveOrdersView — Client Component wrapper
 * 
 * Enables polling via useOrderTracking hook
 * Renders LiveOrderTracker for each active order
 */

'use client'

import { ClientOrder } from '@/features/client/client.types'
import { LiveOrderTracker } from '@/features/client/components/LiveOrderTracker'
import { useOrderTracking } from '@/features/client/hooks/useOrderTracking'

interface ActiveOrdersViewProps {
    orders: ClientOrder[]
}

export function ActiveOrdersView({ orders }: ActiveOrdersViewProps): React.ReactElement {
    // Enable polling when there are active orders
    useOrderTracking(orders.length > 0)

    if (orders.length === 0) {
        return (
            <div className="text-center py-16">
                <div className="text-5xl mb-4">🎉</div>
                <h3 className="text-lg font-semibold text-foreground mb-1">
                    Sin pedidos activos
                </h3>
                <p className="text-sm text-muted-foreground">
                    Cuando hagas un pedido, podrás seguirlo en tiempo real aquí
                </p>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
                <span className="text-sm font-medium text-muted-foreground">
                    Actualizando automáticamente cada 15 segundos
                </span>
            </div>
            {orders.map((order) => (
                <LiveOrderTracker key={order.id} order={order} />
            ))}
        </div>
    )
}
