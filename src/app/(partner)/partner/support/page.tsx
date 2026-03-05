import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import { getSupportTickets } from '@/features/partner/partner.service';
import { SupportForm } from '@/features/partner/components/support-form';

export const dynamic = 'force-dynamic';

export default async function SupportPage(): Promise<React.ReactElement> {
    const session = await auth();
    if (!session?.user) redirect('/login');

    const tickets = await getSupportTickets(session.user.id);

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold tracking-tight">Soporte Táper</h1>
            <p className="text-muted-foreground">
                ¿Necesitas ayuda? Envía un ticket al equipo de soporte y te responderemos lo antes posible.
            </p>

            <SupportForm tickets={tickets} />
        </div>
    );
}
