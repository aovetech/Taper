'use client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useState } from 'react';
import { OrderInvoiceDialog } from './order-invoice-dialog';

// Define type based on the service return type
interface OrderHistoryEntry {
    id: string;
    orderNumber: string;
    status: string;
    totalAmount: number;
    createdAt: Date;
    deliveryAddress: string;
    deliveryNotes: string | null;
    delayMessage: string | null;
    items: Array<{
        id: string;
        quantity: number;
        price: number;
        notes: string | null;
        productId: string;
        orderId: string;
        product: { name: string };
    }>;
    customer: { name: string | null };
    rider: { name: string | null } | null;
}

interface HistoryTableProps {
    orders: OrderHistoryEntry[];
}

export function HistoryTable({ orders }: HistoryTableProps) {
    const [selectedOrder, setSelectedOrder] = useState<OrderHistoryEntry | null>(null);
    const [isDialogOpen, setIsDialogOpen] = useState(false);

    const handleRowClick = (order: OrderHistoryEntry) => {
        setSelectedOrder(order);
        setIsDialogOpen(true);
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Historial de Pedidos</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-800 dark:text-gray-400">
                            <tr>
                                <th className="px-4 py-3">Pedido</th>
                                <th className="px-4 py-3">Fecha</th>
                                <th className="px-4 py-3">Cliente</th>
                                <th className="px-4 py-3">Estado</th>
                                <th className="px-4 py-3">Total</th>
                                <th className="px-4 py-3 hidden md:table-cell">Detalles</th>
                            </tr>
                        </thead>
                        <tbody>
                            {orders.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                                        No hay pedidos en el historial.
                                    </td>
                                </tr>
                            ) : (
                                orders.map((order) => (
                                    <tr
                                        key={order.id}
                                        className="border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800/50 cursor-pointer transition-colors"
                                        onClick={() => handleRowClick(order)}
                                    >
                                        <td className="px-4 py-3 font-medium">#{order.orderNumber.replace('ORD-', '').slice(-4)}</td>
                                        <td className="px-4 py-3">
                                            {new Date(order.createdAt).toLocaleDateString()} <br />
                                            <span className="text-xs text-gray-500">{new Date(order.createdAt).toLocaleTimeString()}</span>
                                        </td>
                                        <td className="px-4 py-3">{order.customer.name}</td>
                                        <td className="px-4 py-3">
                                            <Badge variant={order.status === 'DELIVERED' ? 'default' : 'destructive'}
                                                className={order.status === 'DELIVERED' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300 border-green-200' : ''}
                                            >
                                                {order.status === 'DELIVERED' ? 'Completado' : 'Cancelado'}
                                            </Badge>
                                        </td>
                                        <td className="px-4 py-3 font-bold">{order.totalAmount.toFixed(2)}€</td>
                                        <td className="px-4 py-3 text-gray-500 truncate max-w-[200px] hidden md:table-cell">
                                            {order.items.map(i => `${i.quantity}x ${i.product.name}`).join(', ')}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </CardContent>

            {selectedOrder && (
                <OrderInvoiceDialog
                    order={selectedOrder}
                    isOpen={isDialogOpen}
                    onOpenChange={setIsDialogOpen}
                />
            )}
        </Card>
    );
}
