import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import { getAvailableOrders, getActiveDeliveries, getAssignedPickups, getRiderStats } from '@/features/rider/rider.service'
import OrderCard from '@/features/rider/components/OrderCard'
import ActiveDeliveryCard from '@/features/rider/components/ActiveDeliveryCard'
import AvailableOrdersSection from '@/features/rider/components/AvailableOrdersSection'
import NotificationBar from '@/features/rider/components/NotificationBar'

export const dynamic = 'force-dynamic';

export default async function RiderDashboardPage() {
    const session = await auth()

    if (!session?.user?.id) {
        redirect('/rider/login')
    }

    const [availableOrders, activeDeliveries, assignedPickups, stats] = await Promise.all([
        getAvailableOrders(),
        getActiveDeliveries(session.user.id),
        getAssignedPickups(session.user.id),
        getRiderStats(session.user.id),
    ])

    return (
        <div className="px-4 pt-12 pb-8">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight" style={{ color: 'var(--rider-text)' }}>
                        ¡Hola, {session.user.name?.split(' ')[0]}!
                    </h1>
                    <p className="text-sm" style={{ color: 'var(--rider-text-secondary)' }}>Panel de Rider</p>
                </div>
                <div className="flex items-center gap-2">
                    <div className="p-2 rounded-full" style={{ backgroundColor: 'var(--rider-surface-alt)', border: '1px solid var(--rider-border-hover)' }}>
                        <span className="material-icons text-sm" style={{ color: 'var(--rider-accent)' }}>
                            signal_cellular_alt
                        </span>
                    </div>
                    <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: 'var(--rider-surface-alt)', border: '1px solid var(--rider-border-hover)' }}>
                        <span className="material-icons" style={{ color: 'var(--rider-text-secondary)' }}>person</span>
                    </div>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="flex gap-2 overflow-x-auto pb-2 mb-6 -mx-1 px-1">
                <div className="backdrop-blur-sm px-4 py-2 rounded-lg flex items-center space-x-2 whitespace-nowrap flex-none" style={{ backgroundColor: 'var(--rider-overlay)', border: '1px solid var(--rider-border)' }}>
                    <span className="text-xs uppercase tracking-wider" style={{ color: 'var(--rider-text-secondary)' }}>Hoy</span>
                    <span className="font-bold font-mono" style={{ color: 'var(--rider-accent)' }}>{stats.todayEarnings.toFixed(2)}€</span>
                </div>
                <div className="backdrop-blur-sm px-4 py-2 rounded-lg flex items-center space-x-2 whitespace-nowrap flex-none" style={{ backgroundColor: 'var(--rider-overlay)', border: '1px solid var(--rider-border)' }}>
                    <span className="text-xs uppercase tracking-wider" style={{ color: 'var(--rider-text-secondary)' }}>Entregas</span>
                    <span className="font-bold font-mono" style={{ color: 'var(--rider-text)' }}>{stats.todayDeliveries}</span>
                </div>
                <div className="backdrop-blur-sm px-4 py-2 rounded-lg flex items-center space-x-2 whitespace-nowrap flex-none" style={{ backgroundColor: 'var(--rider-overlay)', border: '1px solid var(--rider-border)' }}>
                    <span className="text-xs uppercase tracking-wider" style={{ color: 'var(--rider-text-secondary)' }}>On Time</span>
                    <span className="font-bold font-mono" style={{ color: 'var(--rider-text)' }}>{stats.onTimePercentage}%</span>
                </div>
            </div>

            {/* Active Deliveries List */}
            {activeDeliveries.length > 0 && (
                <div className="mb-6 space-y-3">
                    <h2 className="text-sm font-semibold uppercase tracking-wider px-1" style={{ color: 'var(--rider-text-secondary)' }}>
                        Entregas Activas ({activeDeliveries.length})
                    </h2>
                    {activeDeliveries.map((delivery) => (
                        <ActiveDeliveryCard key={delivery.id} order={delivery} />
                    ))}
                </div>
            )}

            <NotificationBar
                availableOrders={availableOrders}
                activeDeliveries={activeDeliveries}
                assignedPickups={assignedPickups}
            />

            {/* Available Orders */}
            <AvailableOrdersSection orders={availableOrders} />

            {/* Total Earnings Card */}
            <div className="mt-6 rounded-xl p-4 flex items-center justify-between shadow-lg" style={{ backgroundColor: 'var(--rider-surface)', borderLeft: '4px solid var(--rider-accent)' }}>
                <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: 'var(--rider-accent-muted)', color: 'var(--rider-accent)' }}>
                        <span className="material-icons">account_balance_wallet</span>
                    </div>
                    <div>
                        <p className="text-xs font-semibold uppercase" style={{ color: 'var(--rider-text-secondary)' }}>Ganancia Total</p>
                        <p className="font-bold text-lg" style={{ color: 'var(--rider-text)' }}>{stats.totalEarnings.toFixed(2)}€</p>
                    </div>
                </div>
                <div className="flex flex-col items-end">
                    <span className="text-xs font-medium" style={{ color: 'var(--rider-text-secondary)' }}>Total Entregas</span>
                    <span className="font-bold text-sm" style={{ color: 'var(--rider-text)' }}>{stats.totalDeliveries}</span>
                </div>
            </div>
        </div>
    )
}
