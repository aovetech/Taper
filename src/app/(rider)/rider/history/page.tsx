import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { getDeliveryHistory, getRiderStats } from '@/features/rider/rider.service'

export const dynamic = 'force-dynamic';

export default async function RiderHistoryPage() {
    const session = await auth()

    if (!session?.user?.id) {
        redirect('/rider/login')
    }

    const [history, stats] = await Promise.all([
        getDeliveryHistory(session.user.id),
        getRiderStats(session.user.id),
    ])

    return (
        <div className="px-4 pt-12 pb-8">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
                <h1 className="text-2xl font-bold tracking-tight" style={{ color: 'var(--rider-text)' }}>
                    Historial de Viajes
                </h1>
                <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: 'var(--rider-surface)', border: '1px solid var(--rider-border-hover)' }}>
                    <span className="material-icons text-sm" style={{ color: 'var(--rider-text-secondary)' }}>filter_list</span>
                </div>
            </div>

            {/* Summary Stats */}
            <div className="grid grid-cols-3 gap-2 mb-6">
                <div className="rounded-xl p-3 text-center" style={{ backgroundColor: 'var(--rider-surface)', border: '1px solid var(--rider-border)' }}>
                    <span className="block text-lg font-bold" style={{ color: 'var(--rider-accent)' }}>{stats.totalDeliveries}</span>
                    <span className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--rider-text-muted)' }}>Entregas</span>
                </div>
                <div className="rounded-xl p-3 text-center" style={{ backgroundColor: 'var(--rider-surface)', border: '1px solid var(--rider-border)' }}>
                    <span className="block text-lg font-bold" style={{ color: 'var(--rider-text)' }}>{stats.totalEarnings.toFixed(0)}€</span>
                    <span className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--rider-text-muted)' }}>Ganancia</span>
                </div>
                <div className="rounded-xl p-3 text-center" style={{ backgroundColor: 'var(--rider-surface)', border: '1px solid var(--rider-border)' }}>
                    <span className="block text-lg font-bold" style={{ color: 'var(--rider-text)' }}>{stats.avgDeliveryTime}m</span>
                    <span className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--rider-text-muted)' }}>Tiempo Promed.</span>
                </div>
            </div>

            {/* Delivery List */}
            <div className="space-y-3">
                {history.length > 0 ? (
                    history.map((entry) => {
                        const isDelivered = entry.status === 'DELIVERED'
                        const dateStr = new Date(entry.completedAt).toLocaleDateString('es-ES', {
                            weekday: 'long',
                            day: 'numeric',
                            month: 'short',
                        })
                        const timeStr = new Date(entry.completedAt).toLocaleTimeString('es-ES', {
                            hour: '2-digit',
                            minute: '2-digit',
                        })

                        return (
                            <Link href={`/rider/delivery/${entry.id}`} key={entry.id} className="block group">
                                <div
                                    className={`rounded-xl border overflow-hidden transition-all duration-200 active:scale-[0.98] ${!isDelivered ? 'opacity-60' : ''}`}
                                    style={{ backgroundColor: 'var(--rider-surface)', borderColor: 'var(--rider-border)' }}
                                >
                                    <div className="p-4">
                                        <div className="flex justify-between items-start mb-3">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2 rounded-full" style={{ backgroundColor: isDelivered ? 'var(--rider-accent-muted)' : 'var(--rider-surface-alt)', border: isDelivered ? 'none' : '1px solid var(--rider-border)' }}>
                                                    <span className="material-icons text-xl" style={{ color: isDelivered ? 'var(--rider-accent)' : 'var(--rider-text-muted)' }}>
                                                        {isDelivered ? 'check_circle' : 'cancel'}
                                                    </span>
                                                </div>
                                                <div>
                                                    <h3 className="font-bold text-base capitalize" style={{ color: 'var(--rider-text)' }}>{dateStr}</h3>
                                                    <p className="text-xs" style={{ color: 'var(--rider-text-secondary)' }}>
                                                        {timeStr} · {isDelivered ? 'Completado' : 'Cancelado'}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex flex-col items-end">
                                                <span className="font-bold text-lg" style={{ color: isDelivered ? 'var(--rider-accent)' : 'var(--rider-text-muted)' }}>
                                                    {isDelivered ? `${entry.earnings.toFixed(2)}€` : '0.00€'}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-3 gap-2">
                                            <div className="flex items-center gap-1.5 justify-center rounded py-2" style={{ backgroundColor: 'var(--rider-overlay-deep)' }}>
                                                <span className="material-icons text-sm" style={{ color: 'var(--rider-text-secondary)' }}>inventory_2</span>
                                                <span className="text-sm font-medium" style={{ color: 'var(--rider-text-secondary)' }}>
                                                    {entry.itemCount} <span className="text-[10px]" style={{ color: 'var(--rider-text-muted)' }}>Prods</span>
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-1.5 justify-center rounded py-2" style={{ backgroundColor: 'var(--rider-overlay-deep)' }}>
                                                <span className="material-icons text-sm" style={{ color: 'var(--rider-text-secondary)' }}>store</span>
                                                <span className="text-sm font-medium truncate max-w-[60px]" style={{ color: 'var(--rider-text-secondary)' }}>
                                                    {entry.restaurantName.split(' ')[0]}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-1.5 justify-center rounded py-2" style={{ backgroundColor: 'var(--rider-overlay-deep)' }}>
                                                <span className="material-icons text-sm" style={{ color: 'var(--rider-text-secondary)' }}>receipt</span>
                                                <span className="text-sm font-medium" style={{ color: 'var(--rider-text-secondary)' }}>
                                                    {entry.totalAmount.toFixed(0)}€
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="p-2 text-center text-xs font-medium transition-colors" style={{ backgroundColor: 'var(--rider-overlay-deep)', color: 'var(--rider-text-muted)' }}>
                                        Ver detalles e incidencia
                                    </div>
                                </div>
                            </Link>
                        )
                    })
                ) : (
                    <div className="text-center py-16 rounded-xl" style={{ backgroundColor: 'var(--rider-surface)', border: '1px solid var(--rider-border)' }}>
                        <span className="material-icons text-5xl mb-3 block" style={{ color: 'var(--rider-text-dim)' }}>history</span>
                        <p className="font-medium" style={{ color: 'var(--rider-text-muted)' }}>Sin historial de entregas</p>
                        <p className="text-xs mt-1" style={{ color: 'var(--rider-text-dim)' }}>Tus entregas completadas aparecerán aquí</p>
                    </div>
                )}
            </div>
        </div>
    )
}
