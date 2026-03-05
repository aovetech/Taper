
import { auth } from '@/auth';
import { getSystemIssues } from '@/features/admin/admin.service';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { AlertTriangle, CheckCircle2, XCircle, Truck, Info } from 'lucide-react';
import { IncidentDetailModal } from '@/features/admin/components/incident-detail-modal';
import { INCIDENT_RESOLVED_PREFIX } from '@/features/partner/partner.constants';

export const dynamic = 'force-dynamic';

export default async function AdminIncidentsPage(): Promise<React.ReactElement> {
    const session = await auth();
    if (!session?.user || session.user.role !== 'ADMIN') return <div>No autorizado</div>;

    const { pendingIncidents, resolvedIncidents, cancelledOrders } = await getSystemIssues();

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold tracking-tight">Centro de Incidencias</h1>
            <p className="text-gray-500">
                Supervisión de reportes de riders, cancelaciones y problemas del sistema.
            </p>

            {/* Stats Row */}
            <div className="grid gap-4 grid-cols-1 sm:grid-cols-3">
                <div className="flex items-center gap-3 p-4 rounded-lg border bg-red-50 dark:bg-red-900/10 border-red-200 dark:border-red-800">
                    <AlertTriangle className="h-5 w-5 text-red-600" />
                    <div>
                        <p className="text-2xl font-bold">{pendingIncidents.length}</p>
                        <p className="text-xs text-muted-foreground">Pendientes</p>
                    </div>
                </div>
                <div className="flex items-center gap-3 p-4 rounded-lg border bg-green-50 dark:bg-green-900/10 border-green-200 dark:border-green-800">
                    <CheckCircle2 className="h-5 w-5 text-green-600" />
                    <div>
                        <p className="text-2xl font-bold">{resolvedIncidents.length}</p>
                        <p className="text-xs text-muted-foreground">Resueltas</p>
                    </div>
                </div>
                <div className="flex items-center gap-3 p-4 rounded-lg border bg-gray-50 dark:bg-gray-900/10 border-gray-200 dark:border-gray-800">
                    <XCircle className="h-5 w-5 text-gray-600" />
                    <div>
                        <p className="text-2xl font-bold">{cancelledOrders.length}</p>
                        <p className="text-xs text-muted-foreground">Cancelados</p>
                    </div>
                </div>
            </div>

            <div className="grid gap-6 grid-cols-1 lg:grid-cols-3">
                {/* Panel 1: Pending Incidents */}
                <Card className="border-red-200 dark:border-red-900">
                    <CardHeader className="bg-red-50 dark:bg-red-900/10 pb-4">
                        <div className="flex items-center gap-2">
                            <AlertTriangle className="h-5 w-5 text-red-600" />
                            <CardTitle>Pendientes</CardTitle>
                        </div>
                        <CardDescription>Incidencias pendientes de gestionar</CardDescription>
                    </CardHeader>
                    <CardContent className="pt-6">
                        <ScrollArea className="h-[500px] pr-4">
                            {pendingIncidents.length === 0 ? (
                                <div className="text-center py-8 text-gray-400">
                                    ✅ Todo tranquilo. Sin incidencias pendientes.
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {pendingIncidents.map((incident) => (
                                        <div key={incident.id} className="p-4 rounded-lg border bg-white dark:bg-gray-800 shadow-sm">
                                            <div className="flex justify-between items-start mb-2">
                                                <Badge variant="destructive">Incidencia Rider</Badge>
                                                <span className="text-xs text-gray-500">
                                                    {new Date(incident.updatedAt).toLocaleString()}
                                                </span>
                                            </div>

                                            <div className="my-3 p-3 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 rounded-md text-sm font-medium">
                                                &quot;{incident.delayMessage}&quot;
                                            </div>

                                            <div className="text-sm space-y-1 text-gray-600 dark:text-gray-400">
                                                <div className="flex items-center gap-2">
                                                    <Truck className="h-3 w-3" />
                                                    <span>Rider: <strong>{incident.rider?.name || 'Desconocido'}</strong></span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <StoreIcon className="h-3 w-3" />
                                                    <span>Restaurante: <strong>{incident.restaurant.name}</strong></span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <Info className="h-3 w-3" />
                                                    <span>Pedido: #{incident.orderNumber}</span>
                                                </div>
                                            </div>

                                            <div className="mt-4 flex justify-end">
                                                <IncidentDetailModal orderId={incident.id} />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </ScrollArea>
                    </CardContent>
                </Card>

                {/* Panel 2: Resolved Incidents */}
                <Card className="border-green-200 dark:border-green-900">
                    <CardHeader className="bg-green-50 dark:bg-green-900/10 pb-4">
                        <div className="flex items-center gap-2">
                            <CheckCircle2 className="h-5 w-5 text-green-600" />
                            <CardTitle>Resueltas</CardTitle>
                        </div>
                        <CardDescription>Incidencias gestionadas y cerradas</CardDescription>
                    </CardHeader>
                    <CardContent className="pt-6">
                        <ScrollArea className="h-[500px] pr-4">
                            {resolvedIncidents.length === 0 ? (
                                <div className="text-center py-8 text-gray-400">
                                    No hay incidencias resueltas todavía.
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {resolvedIncidents.map((incident) => (
                                        <div key={incident.id} className="p-4 rounded-lg border bg-white dark:bg-gray-800 shadow-sm opacity-80 hover:opacity-100 transition-opacity">
                                            <div className="flex justify-between items-start mb-2">
                                                <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 hover:bg-green-100">
                                                    ✅ Resuelta
                                                </Badge>
                                                <span className="text-xs text-gray-500">
                                                    {new Date(incident.updatedAt).toLocaleString()}
                                                </span>
                                            </div>

                                            <div className="my-3 p-3 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 rounded-md text-sm">
                                                {incident.delayMessage?.replace(`${INCIDENT_RESOLVED_PREFIX} `, '') || 'Sin descripción'}
                                            </div>

                                            <div className="text-sm space-y-1 text-gray-600 dark:text-gray-400">
                                                <div className="flex items-center gap-2">
                                                    <Truck className="h-3 w-3" />
                                                    <span>Rider: <strong>{incident.rider?.name || 'Desconocido'}</strong></span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <StoreIcon className="h-3 w-3" />
                                                    <span>Restaurante: <strong>{incident.restaurant.name}</strong></span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <Info className="h-3 w-3" />
                                                    <span>Pedido: #{incident.orderNumber}</span>
                                                </div>
                                            </div>

                                            <div className="mt-4 flex justify-end">
                                                <IncidentDetailModal orderId={incident.id} triggerLabel="Ver Resolución" />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </ScrollArea>
                    </CardContent>
                </Card>

                {/* Panel 3: Cancelled Orders */}
                <Card>
                    <CardHeader className="bg-gray-50 dark:bg-gray-900/30 pb-4">
                        <div className="flex items-center gap-2">
                            <XCircle className="h-5 w-5 text-gray-600" />
                            <CardTitle>Cancelados</CardTitle>
                        </div>
                        <CardDescription>Historial reciente de cancelaciones</CardDescription>
                    </CardHeader>
                    <CardContent className="pt-6">
                        <ScrollArea className="h-[500px] pr-4">
                            {cancelledOrders.length === 0 ? (
                                <div className="text-center py-8 text-gray-400">No hay cancelaciones recientes.</div>
                            ) : (
                                <div className="space-y-4">
                                    {cancelledOrders.map((order) => (
                                        <div key={order.id} className="p-4 rounded-lg border bg-white dark:bg-gray-800 shadow-sm opacity-75 hover:opacity-100 transition-opacity">
                                            <div className="flex justify-between items-start mb-2">
                                                <Badge variant="secondary">Cancelado</Badge>
                                                <span className="text-xs text-gray-500">
                                                    {new Date(order.updatedAt).toLocaleString()}
                                                </span>
                                            </div>

                                            <div className="flex justify-between items-center my-2">
                                                <span className="font-mono font-bold">#{order.orderNumber}</span>
                                                <span className="font-bold">{Number(order.totalAmount).toFixed(2)}€</span>
                                            </div>

                                            <div className="text-sm space-y-1 text-gray-600 dark:text-gray-400">
                                                <div>Restaurante: <strong>{order.restaurant.name}</strong></div>
                                                <div>Cliente: <strong>{order.customer.name}</strong></div>
                                            </div>

                                            <div className="mt-4 flex justify-end">
                                                <IncidentDetailModal orderId={order.id} />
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

function StoreIcon(props: React.SVGProps<SVGSVGElement>): React.ReactElement {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7" />
            <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
            <path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4" />
            <path d="M2 7h20" />
            <path d="M22 7v3a2 2 0 0 1-2 2v0a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12v0a2 2 0 0 1-2-2V7" />
        </svg>
    )
}
