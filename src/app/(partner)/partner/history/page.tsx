import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import prisma from '@/lib/db';
import { getOrderHistory } from '@/features/order/order.service';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { HistoryTable } from '@/features/partner/components/history-table';

export const dynamic = 'force-dynamic';

export default async function HistoryPage() {
    const session = await auth();

    if (!session?.user?.id) return null;

    // Get restaurant
    const restaurant = await prisma.restaurant.findUnique({
        where: { ownerId: session.user.id },
        select: { id: true }
    });

    if (!restaurant) {
        return (
            <div className="p-8 text-center">
                No tienes un restaurante asignado.
            </div>
        );
    }

    const orders = await getOrderHistory(restaurant.id);

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold tracking-tight">Historial y Facturas</h1>
            <p className="text-muted-foreground">
                Últimos 100 pedidos completados y cancelados.
            </p>

            <HistoryTable orders={orders} />
        </div>
    );
}
