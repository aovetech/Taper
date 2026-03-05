import prisma from '@/lib/db';
import { auth } from '@/auth';
import { notFound, redirect } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { CheckCircle2, Clock, MapPin, ShoppingBag, BellRing } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function OrderPage({ params }: { params: { id: string } }) {
    const session = await auth();

    if (!session) {
        redirect('/login');
    }

    const order = await prisma.order.findUnique({
        where: { id: params.id },
        include: {
            restaurant: true,
            rider: {
                select: { name: true },
            },
            items: {
                include: {
                    product: true
                }
            }
        }
    });

    if (!order) {
        notFound();
    }

    // Security check: simple check if user owns the order
    if (order.customerId !== session.user.id && session.user.role !== 'ADMIN') {
        return <div className="p-8 text-center text-red-500">No tienes permiso para ver este pedido.</div>
    }

    const statusLabel: Record<string, string> = {
        'PENDING': 'Pendiente',
        'CONFIRMED': 'Confirmado',
        'PREPARING': 'Preparando',
        'READY_FOR_PICKUP': 'Listo para Recoger',
        'IN_TRANSIT': 'En Reparto',
        'DELIVERED': 'Entregado',
        'CANCELLED': 'Cancelado',
    }

    const isInTransit = order.status === 'IN_TRANSIT'

    return (
        <main className="container mx-auto py-12 px-4 max-w-3xl">
            <div className="mb-8 text-center">
                <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-green-100 mb-4">
                    <CheckCircle2 className="h-8 w-8 text-green-600" />
                </div>
                <h1 className="text-3xl font-bold text-green-700 mb-2">¡Pedido Confirmado!</h1>
                <p className="text-muted-foreground">
                    Tu pedido <span className="font-mono font-medium text-foreground">#{order.orderNumber}</span> ha sido recibido correctamente.
                </p>
            </div>

            <div className="grid gap-6">
                {/* Rider at door notification */}
                {isInTransit && order.riderAtDoorAt && (
                    <div className="relative overflow-hidden rounded-xl border-2 border-blue-500 bg-blue-500/10 p-5 animate-in fade-in slide-in-from-top-3 duration-500">
                        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-blue-600/10" />
                        <div className="relative flex items-start gap-4">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-500 text-white shadow-[0_0_15px_rgba(59,130,246,0.5)]">
                                <BellRing className="h-6 w-6 animate-bounce" />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-blue-600 dark:text-blue-400">
                                    🚪 ¡Tu rider está en la puerta!
                                </h3>
                                <p className="text-sm text-blue-600/80 dark:text-blue-400/80 mt-1">
                                    {order.rider?.name ? `${order.rider.name} ha` : 'El rider ha'} llegado a tu dirección. Por favor, acude a recibir tu pedido.
                                </p>
                                <p className="text-xs text-blue-500/60 mt-2">
                                    Notificado a las {order.riderAtDoorAt.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Delay notification */}
                {isInTransit && order.isDelayed && order.delayMessage && (
                    <div className="rounded-xl border border-amber-500/50 bg-amber-500/10 p-4">
                        <div className="flex items-start gap-3">
                            <Clock className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
                            <div>
                                <h3 className="font-semibold text-amber-600 dark:text-amber-400">Demora en la Entrega</h3>
                                <p className="text-sm text-amber-600/80 dark:text-amber-400/80 mt-1">{order.delayMessage}</p>
                            </div>
                        </div>
                    </div>
                )}

                <Card>
                    <CardHeader>
                        <CardTitle>Detalles del Pedido</CardTitle>
                        <CardDescription>
                            Realizado el {order.createdAt.toLocaleDateString()} a las {order.createdAt.toLocaleTimeString()}
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">

                        {/* Status Steps */}
                        <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                            <div className="flex items-center gap-3">
                                <Clock className="text-blue-500" />
                                <div>
                                    <p className="font-medium">Estado: {statusLabel[order.status] || order.status}</p>
                                    <p className="text-sm text-muted-foreground">
                                        {isInTransit ? 'Tu pedido está en camino' : 'Tu pedido está siendo procesado'}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Restaurant Info */}
                        <div className="flex items-center gap-4 py-4 border-b">
                            <div className="h-12 w-12 bg-gray-100 rounded flex items-center justify-center text-2xl">
                                🍽️
                            </div>
                            <div>
                                <h3 className="font-semibold">{order.restaurant.name}</h3>
                                <p className="text-sm text-muted-foreground">{order.restaurant.address}</p>
                            </div>
                        </div>

                        {/* Items List */}
                        <div className="space-y-3">
                            {order.items.map(item => (
                                <div key={item.id} className="flex justify-between text-sm">
                                    <div className="flex gap-2">
                                        <span className="font-bold text-muted-foreground">{item.quantity}x</span>
                                        <span>{item.product.name}</span>
                                    </div>
                                    <span>{Number(item.price).toFixed(2)}€</span>
                                </div>
                            ))}
                            <div className="flex justify-between py-3 border-t font-bold text-lg mt-4">
                                <span>Total</span>
                                <span>{Number(order.totalAmount).toFixed(2)}€</span>
                            </div>
                        </div>

                        {/* Delivery Info */}
                        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg flex gap-3 text-sm">
                            <MapPin className="text-blue-600 h-5 w-5 shrink-0" />
                            <div>
                                <p className="font-semibold text-blue-800 dark:text-blue-300">Dirección de Entrega</p>
                                <p className="text-blue-600 dark:text-blue-400">{order.deliveryAddress}</p>
                            </div>
                        </div>

                    </CardContent>
                    <CardFooter className="flex justify-center border-t p-6">
                        <Button asChild variant="outline" className="w-full sm:w-auto">
                            <Link href="/restaurants">
                                <ShoppingBag className="mr-2 h-4 w-4" />
                                Volver a Restaurantes
                            </Link>
                        </Button>
                    </CardFooter>
                </Card>
            </div>
        </main>
    );
}
