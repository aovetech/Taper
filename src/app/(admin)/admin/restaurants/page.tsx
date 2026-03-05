import { auth } from '@/auth';
import { getAllRestaurantsGroupedByStatus } from '@/features/admin/admin.service';
import { RestaurantManagement } from '@/features/admin/components/restaurant-management';
import { ImportTools } from '@/features/google-import/components/import-tools';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function AdminRestaurantsPage() {
    const session = await auth();
    if (!session?.user || session.user.role !== 'ADMIN') return null;

    const restaurantsByStatus = await getAllRestaurantsGroupedByStatus();

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold tracking-tight">Restaurantes</h1>

            {/* Google Import Tools + Manual Creation */}
            <div className="space-y-4">
                <ImportTools />
                <div className="flex gap-4">
                    <Button asChild variant="outline">
                        <Link href="/admin/restaurants/new">
                            <Plus className="mr-2 h-4 w-4" />
                            Crear Restaurante Manualmente
                        </Link>
                    </Button>
                </div>
            </div>

            {/* Restaurant Management */}
            {restaurantsByStatus && (
                <RestaurantManagement restaurants={restaurantsByStatus} />
            )}
        </div>
    );
}
