/**
 * Admin Orders Page - Kitchen Kanban Board
 * 
 * Live order management with 3-column layout:
 * - Column 1: PENDING (new orders to accept)
 * - Column 2: PREPARING (orders being cooked)
 * - Column 3: READY_FOR_PICKUP (waiting for rider)
 */

import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import prisma from '@/lib/db';
import { getOrdersByRestaurantGrouped } from '@/features/order/order.service';
import { OrderKanbanCard } from '@/features/order/components/OrderKanbanCard';
import { ChefHat, Clock, CheckCircle2, AlertCircle } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function AdminOrdersPage() {
    const session = await auth();

    if (!session?.user) {
        redirect('/login');
    }

    // Find the restaurant owned by this user
    const restaurant = await prisma.restaurant.findUnique({
        where: { ownerId: session.user.id },
        select: { id: true, name: true },
    });

    // If ADMIN without a restaurant, show a message
    if (!restaurant) {
        return (
            <div className="space-y-6">
                <h2 className="text-3xl font-bold tracking-tight">Pedidos en Vivo</h2>
                <div className="bg-white dark:bg-gray-900 rounded-lg border p-8 text-center">
                    <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">No tienes un restaurante asignado.</p>
                    <p className="text-sm text-gray-400 mt-1">
                        Los pedidos se mostrarán aquí cuando tengas un restaurante vinculado a tu cuenta.
                    </p>
                </div>
            </div>
        );
    }

    const columns = await getOrdersByRestaurantGrouped(restaurant.id);
    const totalActive = columns.pending.length + columns.preparing.length + columns.ready.length;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Pedidos en Vivo</h2>
                    <p className="text-muted-foreground mt-1">
                        {restaurant.name} — {totalActive} pedido{totalActive !== 1 ? 's' : ''} activo{totalActive !== 1 ? 's' : ''}
                    </p>
                </div>
            </div>

            {/* Kanban Board */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Column 1: PENDING */}
                <div className="space-y-4">
                    <div className="flex items-center gap-2 pb-2 border-b-2 border-orange-400">
                        <Clock className="h-5 w-5 text-orange-500" />
                        <h3 className="font-semibold text-lg">Nuevos</h3>
                        {columns.pending.length > 0 && (
                            <span className="ml-auto bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 text-xs font-bold px-2 py-0.5 rounded-full">
                                {columns.pending.length}
                            </span>
                        )}
                    </div>

                    {columns.pending.length === 0 ? (
                        <div className="text-center py-8 text-gray-400 text-sm border border-dashed rounded-lg">
                            No hay pedidos nuevos
                        </div>
                    ) : (
                        columns.pending.map((order) => (
                            <OrderKanbanCard key={order.id} order={order} column="pending" />
                        ))
                    )}
                </div>

                {/* Column 2: PREPARING */}
                <div className="space-y-4">
                    <div className="flex items-center gap-2 pb-2 border-b-2 border-blue-400">
                        <ChefHat className="h-5 w-5 text-blue-500" />
                        <h3 className="font-semibold text-lg">En Preparación</h3>
                        {columns.preparing.length > 0 && (
                            <span className="ml-auto bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-xs font-bold px-2 py-0.5 rounded-full">
                                {columns.preparing.length}
                            </span>
                        )}
                    </div>

                    {columns.preparing.length === 0 ? (
                        <div className="text-center py-8 text-gray-400 text-sm border border-dashed rounded-lg">
                            No hay pedidos en preparación
                        </div>
                    ) : (
                        columns.preparing.map((order) => (
                            <OrderKanbanCard key={order.id} order={order} column="preparing" />
                        ))
                    )}
                </div>

                {/* Column 3: READY_FOR_PICKUP */}
                <div className="space-y-4">
                    <div className="flex items-center gap-2 pb-2 border-b-2 border-green-400">
                        <CheckCircle2 className="h-5 w-5 text-green-500" />
                        <h3 className="font-semibold text-lg">Listos para Recoger</h3>
                        {columns.ready.length > 0 && (
                            <span className="ml-auto bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 text-xs font-bold px-2 py-0.5 rounded-full">
                                {columns.ready.length}
                            </span>
                        )}
                    </div>

                    {columns.ready.length === 0 ? (
                        <div className="text-center py-8 text-gray-400 text-sm border border-dashed rounded-lg">
                            No hay pedidos listos
                        </div>
                    ) : (
                        columns.ready.map((order) => (
                            <OrderKanbanCard key={order.id} order={order} column="ready" />
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
