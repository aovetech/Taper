/**
 * Profile Page — /account/profile
 * 
 * Shows user name, email, and basic account info
 */

import { auth } from '@/auth'
import { redirect } from 'next/navigation'

export const dynamic = 'force-dynamic';

export default async function AccountProfilePage(): Promise<React.ReactElement> {
    const session = await auth()

    if (!session?.user?.id) {
        redirect('/login')
    }

    return (
        <div className="max-w-md">
            <div className="rounded-xl border border-border/60 bg-card p-6 shadow-sm">
                {/* Avatar */}
                <div className="flex items-center gap-4 mb-6">
                    <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="text-2xl font-bold text-primary">
                            {session.user.name?.charAt(0)?.toUpperCase() ?? '?'}
                        </span>
                    </div>
                    <div>
                        <h2 className="text-lg font-semibold text-foreground">
                            {session.user.name}
                        </h2>
                        <p className="text-sm text-muted-foreground">
                            {session.user.email}
                        </p>
                    </div>
                </div>

                {/* Info fields */}
                <div className="space-y-4">
                    <div className="flex justify-between items-center py-3 border-b border-border/40">
                        <span className="text-sm text-muted-foreground">Nombre</span>
                        <span className="text-sm font-medium text-foreground">
                            {session.user.name}
                        </span>
                    </div>
                    <div className="flex justify-between items-center py-3 border-b border-border/40">
                        <span className="text-sm text-muted-foreground">Email</span>
                        <span className="text-sm font-medium text-foreground">
                            {session.user.email}
                        </span>
                    </div>
                    <div className="flex justify-between items-center py-3 border-b border-border/40">
                        <span className="text-sm text-muted-foreground">Rol</span>
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary">
                            Cliente
                        </span>
                    </div>
                </div>

                {/* Help text */}
                <p className="text-xs text-muted-foreground mt-6">
                    Para cambios en tu perfil, contacta con soporte a través de la app.
                </p>
            </div>
        </div>
    )
}
