
import { auth } from '@/auth';
import { getUsersByRole } from '@/features/admin/admin.service';
import { UserManagement } from '@/features/admin/components/user-management';


export const dynamic = 'force-dynamic';

export default async function AdminUsersPage() {
    const session = await auth();
    if (!session?.user || session.user.role !== 'ADMIN') return <div>No autorizado</div>;

    // Fetch all users mostly static or SWR?
    // For admin panel, fetching everything server-side initially is fine for MVP
    const [clients, restaurants, riders] = await Promise.all([
        getUsersByRole('CLIENT'),
        getUsersByRole('RESTAURANT'),
        getUsersByRole('RIDER'),
    ]);

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold tracking-tight">Gestión de Usuarios</h1>

            <UserManagement
                clients={clients}
                restaurants={restaurants}
                riders={riders}
            />
        </div>
    );
}
