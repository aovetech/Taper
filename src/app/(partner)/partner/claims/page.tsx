import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import prisma from '@/lib/db';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { AlertTriangle, CheckCircle2, XCircle, Truck, Info } from 'lucide-react';
import { getPartnerIncidents } from '@/features/partner/partner.service';
import { INCIDENT_RESOLVED_PREFIX } from '@/features/partner/partner.constants';
import { PartnerIncidentModal } from '@/features/partner/components/partner-incident-modal';

export const dynamic = 'force-dynamic';

export default async function ClaimsPage(): Promise<React.ReactElement> {
    const session = await auth();
    if (!session?.user) redirect('/login');

    const restaurant = await prisma.restaurant.findUnique({
        where: { ownerId: session.user.id },
        select: { id: true, name: true },
    });

    if (!restaurant) {
        return (
            <div className="space-y-6">
                <h1 className="text-3xl font-bold tracking-tight">Reclamaciones</h1>
                <div className="bg-white dark:bg-gray-900 rounded-lg border p-8 text-center text-gray-400">
                    No tienes un restaurante asignado.
                </div>
            </div>
        );
    }

    const { pending, resolved, cancelled } = await getPartnerIncidents(restaurant.id);

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold tracking-tight">Reclamaciones</h1>
            <p className="text-muted-foreground">
                Gestiona las reclamaciones de clientes y resuelve incidencias de forma eficiente.
            </p>

            {/* Stats Row */}
            <div className="grid gap-4 grid-cols-3">
                <div className="flex items-center gap-3 p-4 rounded-lg border bg-red-50 dark:bg-red-900/10 border-red-200 dark:border-red-800">
                    <AlertTriangle className="h-5 w-5 text-red-600" />
                    <div>
                        <p className="text-2xl font-bold">{pending.length}</p>
                        <p className="text-xs text-muted-foreground">Pendientes</p>
                    </div>
                </div>
                <div className="flex items-center gap-3 p-4 rounded-lg border bg-green-50 dark:bg-green-900/10 border-green-200 dark:border-green-800">
                    <CheckCircle2 className="h-5 w-5 text-green-600" />
                    <div>
                        <p className="text-2xl font-bold">{resolved.length}</p>
                        <p className="text-xs text-muted-foreground">Resueltas</p>
                    </div>
                </div>
                <div className="flex items-center gap-3 p-4 rounded-lg border bg-gray-50 dark:bg-gray-900/10 border-gray-200 dark:border-gray-800">
                    <XCircle className="h-5 w-5 text-gray-600" />
                    <div>
                        <p className="text-2xl font-bold">{cancelled.length}</p>
                        <p className="text-xs text-muted-foreground">Cancelados</p>
                    </div>
                </div>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
                {/* Panel 1: Pending */}
                <Card className="border-red-200 dark:border-red-900">
                    <CardHeader className="bg-red-50 dark:bg-red-900/10 pb-4">
                        <div className="flex items-center gap-2">
                            <AlertTriangle className="h-5 w-5 text-red-600" />
                            <CardTitle>Pendientes</CardTitle>
                        </div>
                        <CardDescription>Incidencias por gestionar</CardDescription>
                    </CardHeader>
                    <CardContent className="pt-6">
                        <ScrollArea className="h-[450px] pr-4">
                            {pending.length === 0 ? (
                                <div className="text-center py-8 text-gray-400 text-sm">
                                    ✅ Sin incidencias pendientes
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {pending.map(incident => (
                                        <div key={incident.id} className="p-4 rounded-lg border bg-white dark:bg-gray-800 shadow-sm">
                                            <div className="flex justify-between items-start mb-2">
                                                <Badge variant="destructive">Incidencia</Badge>
                                                <span className="text-xs text-gray-500">
                                                    {new Date(incident.updatedAt).toLocaleString()}
                                                </span>
                                            </div>

                                            <div className="my-2 p-2.5 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 rounded-md text-sm">
                                                &quot;{incident.delayMessage}&quot;
                                            </div>

                                            <div className="text-xs space-y-1 text-gray-600 dark:text-gray-400">
                                                <div className="flex items-center gap-2">
                                                    <Truck className="h-3 w-3" />
                                                    <span>Rider: <strong>{incident.rider?.name || 'Desconocido'}</strong></span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <Info className="h-3 w-3" />
                                                    <span>#{incident.orderNumber} · Cliente: {incident.customer.name}</span>
                                                </div>
                                            </div>

                                            <div className="mt-3 flex justify-end">
                                                <PartnerIncidentModal order={incident} />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </ScrollArea>
                    </CardContent>
                </Card>

                {/* Panel 2: Resolved */}
                <Card className="border-green-200 dark:border-green-900">
                    <CardHeader className="bg-green-50 dark:bg-green-900/10 pb-4">
                        <div className="flex items-center gap-2">
                            <CheckCircle2 className="h-5 w-5 text-green-600" />
                            <CardTitle>Resueltas</CardTitle>
                        </div>
                        <CardDescription>Incidencias gestionadas</CardDescription>
                    </CardHeader>
                    <CardContent className="pt-6">
                        <ScrollArea className="h-[450px] pr-4">
                            {resolved.length === 0 ? (
                                <div className="text-center py-8 text-gray-400 text-sm">
                                    No hay incidencias resueltas
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {resolved.map(incident => (
                                        <div key={incident.id} className="p-4 rounded-lg border bg-white dark:bg-gray-800 shadow-sm opacity-80 hover:opacity-100 transition-opacity">
                                            <div className="flex justify-between items-start mb-2">
                                                <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 hover:bg-green-100">
                                                    ✅ Resuelta
                                                </Badge>
                                                <span className="text-xs text-gray-500">
                                                    {new Date(incident.updatedAt).toLocaleString()}
                                                </span>
                                            </div>

                                            <div className="my-2 p-2.5 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 rounded-md text-sm">
                                                {incident.delayMessage?.replace(`${INCIDENT_RESOLVED_PREFIX} `, '') || 'Sin descripción'}
                                            </div>

                                            <div className="text-xs space-y-1 text-gray-600 dark:text-gray-400">
                                                <div className="flex items-center gap-2">
                                                    <Info className="h-3 w-3" />
                                                    <span>#{incident.orderNumber} · Cliente: {incident.customer.name}</span>
                                                </div>
                                            </div>

                                            <div className="mt-3 flex justify-end">
                                                <PartnerIncidentModal order={incident} triggerLabel="Ver Resolución" />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </ScrollArea>
                    </CardContent>
                </Card>

                {/* Panel 3: Cancelled */}
                <Card>
                    <CardHeader className="bg-gray-50 dark:bg-gray-900/30 pb-4">
                        <div className="flex items-center gap-2">
                            <XCircle className="h-5 w-5 text-gray-600" />
                            <CardTitle>Cancelados</CardTitle>
                        </div>
                        <CardDescription>Pedidos cancelados</CardDescription>
                    </CardHeader>
                    <CardContent className="pt-6">
                        <ScrollArea className="h-[450px] pr-4">
                            {cancelled.length === 0 ? (
                                <div className="text-center py-8 text-gray-400 text-sm">
                                    No hay cancelaciones recientes
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {cancelled.map(order => (
                                        <div key={order.id} className="p-4 rounded-lg border bg-white dark:bg-gray-800 shadow-sm opacity-75 hover:opacity-100 transition-opacity">
                                            <div className="flex justify-between items-start mb-2">
                                                <Badge variant="secondary">Cancelado</Badge>
                                                <span className="text-xs text-gray-500">
                                                    {new Date(order.updatedAt).toLocaleString()}
                                                </span>
                                            </div>

                                            <div className="flex justify-between items-center my-1">
                                                <span className="font-mono font-bold text-sm">#{order.orderNumber}</span>
                                                <span className="font-bold text-sm">{Number(order.totalAmount).toFixed(2)}€</span>
                                            </div>

                                            <div className="text-xs text-gray-600 dark:text-gray-400">
                                                Cliente: <strong>{order.customer.name}</strong>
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
