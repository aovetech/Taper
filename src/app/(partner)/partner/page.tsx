import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import prisma from '@/lib/db';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { ChefHat, Clock, CheckCircle2, AlertTriangle, Truck, Info } from 'lucide-react';
import { getPartnerOrderBreakdown, getPartnerProducts } from '@/features/partner/partner.service';
import { DASHBOARD_TIME_WINDOW_MS, INCIDENT_RESOLVED_PREFIX } from '@/features/partner/partner.constants';
import { DailyOffers } from '@/features/partner/components/daily-offers';

export const dynamic = 'force-dynamic';

export default async function PartnerDashboardPage(): Promise<React.ReactElement> {
    const session = await auth();

    if (!session?.user) {
        redirect('/login');
    }

    const restaurant = await prisma.restaurant.findUnique({
        where: { ownerId: session.user.id },
        select: {
            id: true,
            name: true,
            _count: {
                select: {
                    products: true,
                    orders: true,
                },
            },
        },
    });

    if (!restaurant) {
        return (
            <div className="space-y-6">
                <h2 className="text-3xl font-bold tracking-tight">Mi Negocio</h2>
                <div className="bg-white dark:bg-gray-900 rounded-lg border p-8 text-center">
                    <p className="text-gray-500">No tienes un restaurante asignado.</p>
                    <p className="text-sm text-gray-400 mt-1">
                        Contacta con el administrador para vincular tu cuenta a un restaurante.
                    </p>
                </div>
            </div>
        );
    }

    const [orderBreakdown, products] = await Promise.all([
        getPartnerOrderBreakdown(restaurant.id),
        getPartnerProducts(restaurant.id),
    ]);

    // Fetch recent orders for each panel
    const [pendingOrders, deliveredOrders, incidentOrders] = await Promise.all([
        prisma.order.findMany({
            where: {
                restaurantId: restaurant.id,
                status: { in: ['PENDING', 'PREPARING', 'READY_FOR_PICKUP'] },
            },
            include: {
                customer: { select: { name: true } },
                rider: { select: { name: true } },
            },
            orderBy: { createdAt: 'desc' },
            take: 10,
        }),
        prisma.order.findMany({
            where: {
                restaurantId: restaurant.id,
                status: 'DELIVERED',
                deliveredAt: { gte: new Date(Date.now() - DASHBOARD_TIME_WINDOW_MS) },
            },
            include: {
                customer: { select: { name: true } },
            },
            orderBy: { deliveredAt: 'desc' },
            take: 10,
        }),
        prisma.order.findMany({
            where: {
                restaurantId: restaurant.id,
                OR: [
                    { isDelayed: true },
                    { NOT: { delayMessage: null } },
                ],
            },
            include: {
                customer: { select: { name: true } },
                rider: { select: { name: true } },
            },
            orderBy: { updatedAt: 'desc' },
            take: 10,
        }),
    ]);

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-3xl font-bold tracking-tight">Mi Negocio</h2>
                <p className="text-muted-foreground mt-1">
                    Bienvenido, {session.user.name} — {restaurant.name}
                </p>
            </div>

            {/* Summary Stats */}
            <div className="grid gap-4 grid-cols-2 md:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Pedidos Totales</CardTitle>
                        <span className="text-2xl">🔔</span>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{restaurant._count.orders}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Mis Productos</CardTitle>
                        <span className="text-2xl">🍕</span>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{restaurant._count.products}</div>
                    </CardContent>
                </Card>
                <Card className="border-amber-200 dark:border-amber-800">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Pendientes</CardTitle>
                        <Clock className="h-5 w-5 text-amber-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-amber-600">{orderBreakdown.pending}</div>
                    </CardContent>
                </Card>
                <Card className="border-green-200 dark:border-green-800">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Entregados (24h)</CardTitle>
                        <CheckCircle2 className="h-5 w-5 text-green-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-green-600">{orderBreakdown.delivered}</div>
                    </CardContent>
                </Card>
            </div>

            {/* Daily Offers + Quick Access */}
            <div className="grid gap-6 md:grid-cols-2">
                <Card>
                    <CardHeader className="pb-3">
                        <CardTitle className="text-lg flex items-center gap-2">
                            ⭐ Ofertas del Día
                        </CardTitle>
                        <CardDescription>
                            Destaca productos con descuento. Se mostrarán a los clientes.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <DailyOffers products={products} />
                    </CardContent>
                </Card>

                <div className="space-y-4">
                    <Card>
                        <CardContent className="pt-6">
                            <h3 className="text-lg font-medium mb-3">Acceso rápido</h3>
                            <div className="flex gap-3 flex-wrap">
                                <Link
                                    href="/partner/orders"
                                    className="inline-flex items-center gap-2 bg-primary text-primary-foreground hover:bg-primary/90 px-4 py-2.5 rounded-lg font-medium text-sm transition-colors"
                                >
                                    <ChefHat className="h-4 w-4" />
                                    Ver Pedidos en Vivo
                                </Link>
                                <Link
                                    href="/partner/claims"
                                    className="inline-flex items-center gap-2 border border-red-200 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/10 px-4 py-2.5 rounded-lg font-medium text-sm transition-colors"
                                >
                                    <AlertTriangle className="h-4 w-4" />
                                    Reclamaciones
                                </Link>
                            </div>
                        </CardContent>
                    </Card>

                    {orderBreakdown.incidents > 0 && (
                        <div className="p-4 bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 rounded-lg">
                            <div className="flex items-center gap-2 text-red-600">
                                <AlertTriangle className="h-5 w-5" />
                                <span className="font-medium">{orderBreakdown.incidents} incidencia(s) activa(s)</span>
                            </div>
                            <p className="text-sm text-muted-foreground mt-1">
                                Revisa la sección de Reclamaciones para gestionarlas.
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* 3 Order Panels */}
            <div className="grid gap-6 grid-cols-1 lg:grid-cols-3">
                {/* Pending Orders */}
                <Card className="border-amber-200 dark:border-amber-800">
                    <CardHeader className="bg-amber-50 dark:bg-amber-900/10 pb-4">
                        <div className="flex items-center gap-2">
                            <Clock className="h-5 w-5 text-amber-600" />
                            <CardTitle>Pendientes</CardTitle>
                        </div>
                        <CardDescription>Pedidos por gestionar</CardDescription>
                    </CardHeader>
                    <CardContent className="pt-4">
                        <ScrollArea className="h-[350px] pr-3">
                            {pendingOrders.length === 0 ? (
                                <div className="text-center py-8 text-gray-400 text-sm">
                                    ✅ Sin pedidos pendientes
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {pendingOrders.map(order => (
                                        <div key={order.id} className="p-3 rounded-lg border bg-white dark:bg-gray-800 shadow-sm">
                                            <div className="flex justify-between items-start mb-1.5">
                                                <Badge variant={order.status === 'PENDING' ? 'destructive' : 'default'}>
                                                    {order.status === 'PENDING' ? 'Nuevo' :
                                                        order.status === 'PREPARING' ? 'Preparando' : 'Listo'}
                                                </Badge>
                                                <span className="text-xs text-gray-500">
                                                    {new Date(order.createdAt).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
                                                </span>
                                            </div>
                                            <p className="text-sm font-mono font-bold">#{order.orderNumber}</p>
                                            <p className="text-xs text-muted-foreground">
                                                Cliente: {order.customer.name}
                                            </p>
                                            <p className="text-sm font-semibold mt-1">{Number(order.totalAmount).toFixed(2)}€</p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </ScrollArea>
                    </CardContent>
                </Card>

                {/* Delivered Orders */}
                <Card className="border-green-200 dark:border-green-800">
                    <CardHeader className="bg-green-50 dark:bg-green-900/10 pb-4">
                        <div className="flex items-center gap-2">
                            <CheckCircle2 className="h-5 w-5 text-green-600" />
                            <CardTitle>Entregados</CardTitle>
                        </div>
                        <CardDescription>Últimas 24 horas</CardDescription>
                    </CardHeader>
                    <CardContent className="pt-4">
                        <ScrollArea className="h-[350px] pr-3">
                            {deliveredOrders.length === 0 ? (
                                <div className="text-center py-8 text-gray-400 text-sm">
                                    No hay entregas en las últimas 24h
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {deliveredOrders.map(order => (
                                        <div key={order.id} className="p-3 rounded-lg border bg-white dark:bg-gray-800 shadow-sm opacity-80">
                                            <div className="flex justify-between items-start mb-1.5">
                                                <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 hover:bg-green-100">
                                                    ✅ Entregado
                                                </Badge>
                                                <span className="text-xs text-gray-500">
                                                    {order.deliveredAt
                                                        ? new Date(order.deliveredAt).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
                                                        : '—'}
                                                </span>
                                            </div>
                                            <p className="text-sm font-mono font-bold">#{order.orderNumber}</p>
                                            <p className="text-xs text-muted-foreground">
                                                Cliente: {order.customer.name}
                                            </p>
                                            <p className="text-sm font-semibold mt-1">{Number(order.totalAmount).toFixed(2)}€</p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </ScrollArea>
                    </CardContent>
                </Card>

                {/* Incident Orders */}
                <Card className="border-red-200 dark:border-red-800">
                    <CardHeader className="bg-red-50 dark:bg-red-900/10 pb-4">
                        <div className="flex items-center gap-2">
                            <AlertTriangle className="h-5 w-5 text-red-600" />
                            <CardTitle>Incidencias</CardTitle>
                        </div>
                        <CardDescription>Pedidos con problemas reportados</CardDescription>
                    </CardHeader>
                    <CardContent className="pt-4">
                        <ScrollArea className="h-[350px] pr-3">
                            {incidentOrders.length === 0 ? (
                                <div className="text-center py-8 text-gray-400 text-sm">
                                    ✅ Sin incidencias
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {incidentOrders.map(order => (
                                        <div key={order.id} className="p-3 rounded-lg border bg-white dark:bg-gray-800 shadow-sm">
                                            <div className="flex justify-between items-start mb-1.5">
                                                <Badge variant={order.delayMessage?.startsWith(INCIDENT_RESOLVED_PREFIX) ? 'secondary' : 'destructive'}>
                                                    {order.delayMessage?.startsWith(INCIDENT_RESOLVED_PREFIX) ? '✅ Resuelto' : '🔴 Incidencia'}
                                                </Badge>
                                                <span className="text-xs text-gray-500">
                                                    {new Date(order.updatedAt).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
                                                </span>
                                            </div>
                                            <p className="text-sm font-mono font-bold">#{order.orderNumber}</p>
                                            {order.delayMessage && (
                                                <p className="text-xs mt-1 p-2 bg-red-50 dark:bg-red-900/20 rounded text-red-600 dark:text-red-400">
                                                    {order.delayMessage}
                                                </p>
                                            )}
                                            <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1.5">
                                                <Truck className="h-3 w-3" />
                                                <span>Rider: {order.rider?.name || 'Sin asignar'}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </ScrollArea>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
