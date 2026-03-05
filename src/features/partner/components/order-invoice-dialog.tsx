import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';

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

interface OrderInvoiceDialogProps {
    order: OrderHistoryEntry;
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
}

export function OrderInvoiceDialog({ order, isOpen, onOpenChange }: OrderInvoiceDialogProps) {
    const isCompleted = order.status === 'DELIVERED';

    // Calculate subtotal from items (price * quantity)
    // Note: order.totalAmount might include delivery fees depending on how it was calculated in the backend. 
    // Usually totalAmount = items sum + fixed delivery fee. 
    const itemsSubtotal = order.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const deliveryFee = Math.max(0, order.totalAmount - itemsSubtotal);

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-md md:max-w-xl">
                <DialogHeader>
                    <DialogTitle className="flex items-center justify-between mt-2">
                        <span>Factura / Detalle de Pedido</span>
                        <Badge variant={isCompleted ? 'default' : 'destructive'}
                            className={isCompleted ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300 border-green-200' : ''}
                        >
                            {isCompleted ? 'Completado' : 'Cancelado'}
                        </Badge>
                    </DialogTitle>
                    <DialogDescription>
                        Pedido {order.orderNumber}
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-6 mt-4">
                    {/* Header Info */}
                    <div className="grid grid-cols-3 gap-4 text-sm">
                        <div>
                            <p className="text-muted-foreground font-medium mb-1">Fecha y Hora</p>
                            <p>{new Date(order.createdAt).toLocaleDateString()} <br className="hidden sm:block" />{new Date(order.createdAt).toLocaleTimeString()}</p>
                        </div>
                        <div>
                            <p className="text-muted-foreground font-medium mb-1">Cliente</p>
                            <p>{order.customer.name}</p>
                            <p className="text-muted-foreground text-xs mt-0.5 truncate">{order.deliveryAddress}</p>
                        </div>
                        <div>
                            <p className="text-muted-foreground font-medium mb-1">Repartidor</p>
                            <p>{order.rider && order.rider.name ? order.rider.name : <span className="text-muted-foreground italic">Sin asignar</span>}</p>
                        </div>
                    </div>

                    {/* Items Table */}
                    <div className="rounded-md border">
                        <table className="w-full text-sm">
                            <thead className="bg-muted/50">
                                <tr className="border-b">
                                    <th className="py-2 px-3 text-left font-medium">Cant.</th>
                                    <th className="py-2 px-3 text-left font-medium">Producto</th>
                                    <th className="py-2 px-3 text-right font-medium">Precio U.</th>
                                    <th className="py-2 px-3 text-right font-medium">Total</th>
                                </tr>
                            </thead>
                            <tbody>
                                {order.items.map((item) => (
                                    <tr key={item.id} className="border-b last:border-0 hover:bg-muted/20">
                                        <td className="py-2 px-3">{item.quantity}</td>
                                        <td className="py-2 px-3">
                                            {item.product.name}
                                            {item.notes && (
                                                <p className="text-xs text-muted-foreground mt-0.5">Nota: {item.notes}</p>
                                            )}
                                        </td>
                                        <td className="py-2 px-3 text-right">{item.price.toFixed(2)}€</td>
                                        <td className="py-2 px-3 text-right font-medium">{(item.price * item.quantity).toFixed(2)}€</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Totals Summary */}
                    <div className="flex justify-end text-sm">
                        <div className="w-48 space-y-2">
                            <div className="flex justify-between items-center text-muted-foreground">
                                <span>Subtotal</span>
                                <span>{itemsSubtotal.toFixed(2)}€</span>
                            </div>
                            {deliveryFee > 0 && (
                                <div className="flex justify-between items-center text-muted-foreground">
                                    <span>Envío/Gastos</span>
                                    <span>{deliveryFee.toFixed(2)}€</span>
                                </div>
                            )}
                            <div className="flex justify-between items-center font-bold text-base pt-2 border-t">
                                <span>Total</span>
                                <span>{order.totalAmount.toFixed(2)}€</span>
                            </div>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
