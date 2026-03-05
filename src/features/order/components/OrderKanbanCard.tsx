'use client';

/**
 * OrderKanbanCard Component
 * 
 * Following SRP: Component only renders UI
 * Action buttons trigger Server Actions via useTransition
 */

import { useTransition } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Check, ChefHat, Truck, X } from 'lucide-react';
import { KanbanOrder } from '@/features/order/order.types';
import { updateOrderStatusAction, setOrderDelayAction, archiveOrderAction } from '@/features/order/order.actions';
import { OrderStatus } from '@prisma/client';
import { OrderTimer } from './OrderTimer';

interface OrderKanbanCardProps {
    order: KanbanOrder;
    column: 'pending' | 'preparing' | 'ready';
}

/**
 * Get the primary action button config based on the column
 */
function getActionConfig(column: 'pending' | 'preparing' | 'ready'): {
    label: string;
    targetStatus: OrderStatus;
    icon: React.ReactNode;
    className: string;
} | null {
    switch (column) {
        case 'pending':
            return {
                label: 'Aceptar y Preparar',
                targetStatus: 'PREPARING',
                icon: <ChefHat className="h-4 w-4 mr-1" />,
                className: 'bg-orange-600 hover:bg-orange-700 text-white w-full',
            };
        case 'preparing':
            return {
                label: 'Marcar como Listo',
                targetStatus: 'READY_FOR_PICKUP',
                icon: <Check className="h-4 w-4 mr-1" />,
                className: 'bg-blue-600 hover:bg-blue-700 text-white w-full',
            };
        case 'ready':
            return null; // No primary action; waiting for rider
        default:
            return null;
    }
}

export function OrderKanbanCard({ order, column }: OrderKanbanCardProps) {
    const [isPending, startTransition] = useTransition();
    const actionConfig = getActionConfig(column);

    // Determine timer config based on column
    let timerConfig: { date: Date; threshold: number; alert: string } | null = null;
    if (column === 'pending') {
        timerConfig = { date: order.createdAt, threshold: 5, alert: 'Pendiente de gestión' };
    } else if (column === 'preparing') {
        timerConfig = { date: order.updatedAt, threshold: 15, alert: 'Retraso en preparación' };
    } else if (column === 'ready') {
        // Only show rider alerts if NOT delivered
        if (order.status !== 'DELIVERED') {
            const readyAt = order.readyAt || order.updatedAt;
            timerConfig = { date: readyAt, threshold: 5, alert: 'Rider tardando' };
        }
    }

    function handleStatusChange(newStatus: OrderStatus): void {
        startTransition(async () => {
            const result = await updateOrderStatusAction(order.id, newStatus);
            if (!result.success) {
                console.error('Error updating order status:', result.error);
            }
        });
    }

    function handlePingRider() {
        // Only allow ping if we are in the 'ready' column (waiting for rider)
        if (column !== 'ready' || !timerConfig) return;

        startTransition(async () => {
            // Toggle delay status or set it
            const newDelayStatus = !order.isDelayed;
            const message = newDelayStatus ? 'Restaurante reclama recogida' : '';
            await setOrderDelayAction(order.id, newDelayStatus, message);
        });
    }

    function handleArchiveOrder() {
        startTransition(async () => {
            const result = await archiveOrderAction(order.id);
            if (!result.success) {
                console.error('Error archiving order:', result.error);
                alert('No se pudo archivar el pedido');
            }
        });
    }

    return (
        <Card className={`relative transition-all duration-200 ${column === 'pending'
            ? 'border-orange-300 dark:border-orange-700 shadow-orange-100 dark:shadow-orange-900/20 shadow-md'
            : column === 'preparing'
                ? 'border-blue-200 dark:border-blue-800'
                : 'border-green-200 dark:border-green-800'
            } ${isPending ? 'opacity-60 pointer-events-none' : ''}`}>

            {/* Pulsing indicator for PENDING orders */}
            {column === 'pending' && (
                <div className="absolute top-3 right-3">
                    <span className="relative flex h-3 w-3">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-orange-500" />
                    </span>
                </div>
            )}

            <CardHeader className="pb-2 pt-3 px-4">
                <div className="flex items-center justify-between mb-2">
                    <span className="font-mono font-bold text-sm">
                        #{order.orderNumber.replace('ORD-', '').slice(-4)}
                    </span>
                    {timerConfig && (
                        <div
                            onClick={handlePingRider}
                            className={`transition-transform active:scale-95 ${column === 'ready' ? 'cursor-pointer' : 'cursor-default'} ${order.isDelayed && column === 'ready' ? 'ring-2 ring-red-500 rounded-md ring-offset-1' : ''}`}
                            title={column === 'ready' ? "Click para reclamar al rider" : undefined}
                        >
                            <OrderTimer
                                startDate={timerConfig.date}
                                thresholdMinutes={timerConfig.threshold}
                                alertMessage={(order.isDelayed && column === 'ready') ? "Rider avisado" : timerConfig.alert}
                            />
                        </div>
                    )}
                </div>
                <p className="text-xs text-muted-foreground">
                    Cliente: {order.customer.name}
                </p>
            </CardHeader>

            <CardContent className="px-4 pb-3 space-y-3">
                {/* Items list */}
                <div className="space-y-1">
                    {order.items.map((item) => (
                        <div key={item.id} className="flex justify-between text-sm">
                            <span>
                                <span className="font-semibold text-muted-foreground">{item.quantity}x</span>{' '}
                                {item.product.name}
                            </span>
                            <span className="text-muted-foreground">{(item.price * item.quantity).toFixed(2)}€</span>
                        </div>
                    ))}
                </div>

                {/* Order notes */}
                {order.deliveryNotes && (
                    <div className="bg-yellow-50 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-200 text-xs p-2 rounded border border-yellow-200 dark:border-yellow-700">
                        📝 {order.deliveryNotes}
                    </div>
                )}

                {/* Rider Feedback / Incident */}
                {order.delayMessage && (
                    <div className="bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 text-xs p-2 rounded border border-red-200 dark:border-red-700 font-medium">
                        🚨 Reporte Rider: {order.delayMessage.replace('[INCIDENCIA] ', '')}
                    </div>
                )}

                {/* Total */}
                <div className="flex justify-between font-bold text-sm pt-1 border-t">
                    <span>Total</span>
                    <span>{order.totalAmount.toFixed(2)}€</span>
                </div>

                {/* Rider/Delivery Status */}
                {column === 'ready' && (
                    <div
                        onClick={() => {
                            if (order.status === 'DELIVERED') {
                                handleArchiveOrder()
                            }
                        }}
                        className={`flex items-center gap-2 text-xs p-2 rounded transition-all duration-200 ${order.status === 'DELIVERED'
                            ? 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700 cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-700 hover:border-gray-300 active:scale-95'
                            : order.status === 'IN_TRANSIT'
                                ? 'bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-700'
                                : order.riderId
                                    ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300'
                                    : 'bg-gray-50 dark:bg-gray-800 text-gray-500'
                            }`}
                        title={order.status === 'DELIVERED' ? "Click para archivar pedido" : undefined}
                    >
                        {order.status === 'DELIVERED' ? (
                            <Check className="h-3.5 w-3.5" />
                        ) : order.status === 'IN_TRANSIT' ? (
                            <Truck className="h-3.5 w-3.5 animate-pulse" />
                        ) : (
                            <Truck className="h-3.5 w-3.5" />
                        )}

                        <span className="font-medium">
                            {order.status === 'DELIVERED'
                                ? 'Pedido entregado al cliente (Archivar)'
                                : order.status === 'IN_TRANSIT'
                                    ? 'En reparto - Rumbo al cliente'
                                    : order.riderId
                                        ? 'Rider asignado - En camino a recoger'
                                        : 'Esperando asignación de rider...'}
                        </span>
                    </div>
                )}

                {/* Action buttons */}
                <div className="flex gap-2">
                    {actionConfig && (
                        <Button
                            size="sm"
                            className={actionConfig.className}
                            onClick={() => handleStatusChange(actionConfig.targetStatus)}
                            disabled={isPending}
                        >
                            {isPending ? (
                                <span className="flex items-center">
                                    <span className="h-4 w-4 mr-1 animate-spin rounded-full border-2 border-white border-t-transparent" />
                                    Procesando...
                                </span>
                            ) : (
                                <span className="flex items-center">
                                    {actionConfig.icon}
                                    {actionConfig.label}
                                </span>
                            )}
                        </Button>
                    )}

                    {column === 'pending' && (
                        <Button
                            size="sm"
                            variant="outline"
                            className="border-red-300 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                            onClick={() => handleStatusChange('CANCELLED')}
                            disabled={isPending}
                        >
                            <X className="h-4 w-4" />
                        </Button>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}
