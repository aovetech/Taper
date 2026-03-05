import { auth } from '@/auth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    getAdminStats,
    getOrderStatusBreakdown,
    getRiderAvailability,
    getTrafficMetrics,
} from '@/features/admin/admin.service';
import {
    CheckCircle2,
    Clock,
    AlertTriangle,
    Bike,
    Activity,
    TrendingUp,
    Users,
    Zap,
} from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function AdminPage(): Promise<React.ReactElement | null> {
    const session = await auth();

    if (!session?.user || session.user.role !== 'ADMIN') return null;

    const [stats, orderStatus, riderAvail, traffic] = await Promise.all([
        getAdminStats(),
        getOrderStatusBreakdown(),
        getRiderAvailability(),
        getTrafficMetrics(),
    ]);

    const maxBarCount = Math.max(...traffic.hourly.map(h => h.count), 1);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
            </div>

            {/* Summary Stats Row */}
            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Usuarios Totales</CardTitle>
                        <Users className="h-5 w-5 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.users}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Restaurantes</CardTitle>
                        <span className="text-2xl">🍽️</span>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.restaurants}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Pedidos Totales</CardTitle>
                        <span className="text-2xl">📦</span>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.orders}</div>
                    </CardContent>
                </Card>
            </div>

            {/* Visualization Row: Order Status + Rider Availability */}
            <div className="grid gap-6 md:grid-cols-2">
                {/* Order Status Breakdown */}
                <Card>
                    <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                            <CardTitle className="text-lg flex items-center gap-2">
                                <Activity className="h-5 w-5 text-blue-500" />
                                Estado de Pedidos
                            </CardTitle>
                            <span className="text-xs text-muted-foreground">Últimas 24h</span>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {/* Completed */}
                            <div className="flex items-center gap-3">
                                <div className="flex items-center gap-2 w-28 sm:w-32 flex-shrink-0">
                                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                                    <span className="text-sm font-medium">Completados</span>
                                </div>
                                <div className="flex-1 bg-gray-100 dark:bg-gray-800 rounded-full h-6 overflow-hidden">
                                    <div
                                        className="h-full bg-green-500 rounded-full flex items-center justify-end pr-2 transition-all duration-500"
                                        style={{ width: `${orderStatus.total > 0 ? Math.max((orderStatus.completed / orderStatus.total) * 100, 8) : 8}%` }}
                                    >
                                        <span className="text-xs font-bold text-white">{orderStatus.completed}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Delayed */}
                            <div className="flex items-center gap-3">
                                <div className="flex items-center gap-2 w-32">
                                    <Clock className="h-4 w-4 text-yellow-500" />
                                    <span className="text-sm font-medium">Retrasados</span>
                                </div>
                                <div className="flex-1 bg-gray-100 dark:bg-gray-800 rounded-full h-6 overflow-hidden">
                                    <div
                                        className="h-full bg-yellow-500 rounded-full flex items-center justify-end pr-2 transition-all duration-500"
                                        style={{ width: `${orderStatus.total > 0 ? Math.max((orderStatus.delayed / orderStatus.total) * 100, 8) : 8}%` }}
                                    >
                                        <span className="text-xs font-bold text-white">{orderStatus.delayed}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Incidents */}
                            <div className="flex items-center gap-3">
                                <div className="flex items-center gap-2 w-32">
                                    <AlertTriangle className="h-4 w-4 text-red-500" />
                                    <span className="text-sm font-medium">Incidencias</span>
                                </div>
                                <div className="flex-1 bg-gray-100 dark:bg-gray-800 rounded-full h-6 overflow-hidden">
                                    <div
                                        className="h-full bg-red-500 rounded-full flex items-center justify-end pr-2 transition-all duration-500"
                                        style={{ width: `${orderStatus.total > 0 ? Math.max((orderStatus.incidents / orderStatus.total) * 100, 8) : 8}%` }}
                                    >
                                        <span className="text-xs font-bold text-white">{orderStatus.incidents}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Total */}
                            <div className="pt-2 border-t text-center">
                                <span className="text-2xl font-bold">{orderStatus.total}</span>
                                <span className="text-sm text-muted-foreground ml-2">pedidos en 24h</span>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Rider Availability */}
                <Card>
                    <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                            <CardTitle className="text-lg flex items-center gap-2">
                                <Bike className="h-5 w-5 text-purple-500" />
                                Disponibilidad de Riders
                            </CardTitle>
                            <span className="text-xs text-muted-foreground">Tiempo real</span>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center justify-center gap-8 py-4">
                            {/* Visual ring */}
                            <div className="relative w-32 h-32">
                                <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 120 120">
                                    <circle cx="60" cy="60" r="52" fill="none" stroke="#e5e7eb" strokeWidth="12" className="dark:stroke-gray-700" />
                                    <circle
                                        cx="60" cy="60" r="52"
                                        fill="none"
                                        stroke="#8b5cf6"
                                        strokeWidth="12"
                                        strokeLinecap="round"
                                        strokeDasharray={`${riderAvail.totalRiders > 0 ? (riderAvail.onDelivery / riderAvail.totalRiders) * 327 : 0} 327`}
                                    />
                                </svg>
                                <div className="absolute inset-0 flex flex-col items-center justify-center">
                                    <span className="text-2xl font-bold">{riderAvail.onDelivery}</span>
                                    <span className="text-xs text-muted-foreground">en reparto</span>
                                </div>
                            </div>

                            {/* Stats */}
                            <div className="space-y-3">
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full bg-purple-500" />
                                    <span className="text-sm">En reparto: <strong>{riderAvail.onDelivery}</strong></span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full bg-gray-300 dark:bg-gray-600" />
                                    <span className="text-sm">Disponibles: <strong>{riderAvail.idle}</strong></span>
                                </div>
                                <div className="pt-2 border-t">
                                    <span className="text-sm text-muted-foreground">Total registrados: <strong>{riderAvail.totalRiders}</strong></span>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Traffic Metrics — Full Width */}
            <Card>
                <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                        <CardTitle className="text-lg flex items-center gap-2">
                            <TrendingUp className="h-5 w-5 text-cyan-500" />
                            Tráfico de Peticiones
                        </CardTitle>
                        <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-xs sm:text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                                <Zap className="h-3 w-3 text-yellow-500" />
                                Pico: {traffic.peakHour} ({traffic.peakCount} pedidos)
                            </span>
                            <span>Total 6h: <strong>{traffic.totalLast6h}</strong></span>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="flex items-end gap-2 h-40">
                        {traffic.hourly.map((entry) => (
                            <div
                                key={entry.hour}
                                className="flex-1 flex flex-col items-center gap-1"
                            >
                                <span className="text-xs font-medium text-muted-foreground">
                                    {entry.count}
                                </span>
                                <div
                                    className="w-full rounded-t-md transition-all duration-500"
                                    style={{
                                        height: `${maxBarCount > 0 ? Math.max((entry.count / maxBarCount) * 120, 4) : 4}px`,
                                        background: entry.count === traffic.peakCount && entry.count > 0
                                            ? 'linear-gradient(to top, #06b6d4, #22d3ee)'
                                            : 'linear-gradient(to top, #94a3b8, #cbd5e1)',
                                    }}
                                />
                                <span className="text-xs text-muted-foreground">
                                    {entry.hour}
                                </span>
                            </div>
                        ))}
                    </div>
                    <p className="text-xs text-center text-muted-foreground mt-3">
                        Pedidos por hora — Últimas 6 horas
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}
