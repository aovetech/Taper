/**
 * Account Layout
 * 
 * Clean, light layout for client zone
 * Horizontal tab navigation: Pedidos Activos, Historial, Mi Perfil
 */

import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import { AccountNav } from './account-nav'

export default async function AccountLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const session = await auth()

    if (!session?.user?.id) {
        redirect('/login')
    }

    return (
        <div className="min-h-[calc(100vh-4rem)] bg-background">
            <div className="max-w-4xl mx-auto px-4 py-6">
                {/* Header */}
                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-foreground">
                        Mi Cuenta
                    </h1>
                    <p className="text-sm text-muted-foreground mt-1">
                        Hola, {session.user.name} 👋
                    </p>
                </div>

                {/* Tab Navigation */}
                <AccountNav />

                {/* Content */}
                <div className="mt-6">
                    {children}
                </div>
            </div>
        </div>
    )
}
