import { auth, signOut } from '@/auth'
import { redirect } from 'next/navigation'
import { getRiderStats } from '@/features/rider/rider.service'
import Link from 'next/link'
import { ProfileToggles } from '@/features/rider/components/ProfileToggles'

export const dynamic = 'force-dynamic';

export default async function RiderProfilePage() {
    const session = await auth()

    if (!session?.user?.id) {
        redirect('/rider/login')
    }

    const stats = await getRiderStats(session.user.id)

    return (
        <div className="px-4 pt-12 pb-8">
            {/* Profile Header */}
            <div className="flex flex-col items-center mb-8">
                <div className="w-20 h-20 rounded-full flex items-center justify-center mb-3" style={{ backgroundColor: 'var(--rider-surface)', border: '2px solid var(--rider-accent-border)' }}>
                    <span className="material-icons text-4xl" style={{ color: 'var(--rider-accent)' }}>person</span>
                </div>
                <h1 className="text-xl font-bold" style={{ color: 'var(--rider-text)' }}>{session.user.name}</h1>
                <p className="text-sm" style={{ color: 'var(--rider-text-secondary)' }}>{session.user.email}</p>
                <div className="flex items-center gap-2 mt-2">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider" style={{ backgroundColor: 'var(--rider-accent-muted)', color: 'var(--rider-accent)', border: '1px solid var(--rider-accent-border)' }}>
                        <span className="material-icons text-xs mr-1">verified</span>
                        Rider Activo
                    </span>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-3 mb-6">
                <div className="rounded-xl p-4 text-center" style={{ backgroundColor: 'var(--rider-surface)', border: '1px solid var(--rider-border)' }}>
                    <span className="material-icons text-2xl mb-1 block" style={{ color: 'var(--rider-accent)' }}>delivery_dining</span>
                    <span className="block text-2xl font-bold" style={{ color: 'var(--rider-text)' }}>{stats.totalDeliveries}</span>
                    <span className="text-xs uppercase tracking-wider" style={{ color: 'var(--rider-text-muted)' }}>Entregas</span>
                </div>
                <div className="rounded-xl p-4 text-center" style={{ backgroundColor: 'var(--rider-surface)', border: '1px solid var(--rider-border)' }}>
                    <span className="material-icons text-2xl mb-1 block" style={{ color: 'var(--rider-accent)' }}>account_balance_wallet</span>
                    <span className="block text-2xl font-bold" style={{ color: 'var(--rider-text)' }}>{stats.totalEarnings.toFixed(0)}€</span>
                    <span className="text-xs uppercase tracking-wider" style={{ color: 'var(--rider-text-muted)' }}>Ganancias</span>
                </div>
                <div className="rounded-xl p-4 text-center" style={{ backgroundColor: 'var(--rider-surface)', border: '1px solid var(--rider-border)' }}>
                    <span className="material-icons text-2xl mb-1 block" style={{ color: 'var(--rider-accent)' }}>speed</span>
                    <span className="block text-2xl font-bold" style={{ color: 'var(--rider-text)' }}>{stats.avgDeliveryTime}m</span>
                    <span className="text-xs uppercase tracking-wider" style={{ color: 'var(--rider-text-muted)' }}>Media Entrega</span>
                </div>
                <div className="rounded-xl p-4 text-center" style={{ backgroundColor: 'var(--rider-surface)', border: '1px solid var(--rider-border)' }}>
                    <span className="material-icons text-2xl mb-1 block" style={{ color: 'var(--rider-accent)' }}>schedule</span>
                    <span className="block text-2xl font-bold" style={{ color: 'var(--rider-text)' }}>{stats.onTimePercentage}%</span>
                    <span className="text-xs uppercase tracking-wider" style={{ color: 'var(--rider-text-muted)' }}>Puntualidad</span>
                </div>
            </div>

            {/* Menu Items */}
            <div className="space-y-2">
                <Link
                    href="/rider/support"
                    className="flex items-center justify-between rounded-xl p-4 transition-colors"
                    style={{ backgroundColor: 'var(--rider-surface)', border: '1px solid var(--rider-border)' }}
                >
                    <div className="flex items-center gap-3">
                        <div className="p-2 rounded-full" style={{ backgroundColor: 'var(--rider-accent-muted)' }}>
                            <span className="material-icons" style={{ color: 'var(--rider-accent)' }}>support_agent</span>
                        </div>
                        <div>
                            <p className="font-medium" style={{ color: 'var(--rider-text)' }}>Soporte e Incidencias</p>
                            <p className="text-xs" style={{ color: 'var(--rider-text-muted)' }}>Reportar problemas o contactar soporte</p>
                        </div>
                    </div>
                    <span className="material-icons" style={{ color: 'var(--rider-text-muted)' }}>chevron_right</span>
                </Link>

                <ProfileToggles />
            </div>

            {/* Version & Logout */}
            <div className="mt-8 space-y-4">
                <form
                    action={async () => {
                        'use server'
                        await signOut({ redirectTo: '/rider/login' })
                    }}
                >
                    <button
                        type="submit"
                        className="w-full py-3 rounded-xl text-red-400 border border-red-500/20 bg-red-500/5 hover:bg-red-500/10 font-medium text-sm uppercase tracking-wider transition-colors flex items-center justify-center gap-2"
                    >
                        <span className="material-icons text-lg">logout</span>
                        Cerrar Sesión
                    </button>
                </form>

                <div className="flex flex-col items-center space-y-1 opacity-50">
                    <div className="flex items-center space-x-2 text-[10px] font-mono uppercase tracking-widest" style={{ color: 'var(--rider-text-muted)' }}>
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ backgroundColor: 'var(--rider-accent)' }} />
                            <span className="relative inline-flex rounded-full h-2 w-2" style={{ backgroundColor: 'var(--rider-accent)' }} />
                        </span>
                        <span>v1.0.4 · Telemetría Activa</span>
                    </div>
                </div>
            </div>
        </div>
    )
}
