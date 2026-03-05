import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import { getOrderDetail } from '@/features/rider/rider.service'
import DeliveryActions from '@/features/rider/components/DeliveryActions'
import ExpandableItems from '@/features/rider/components/ExpandableItems'
import Link from 'next/link'

interface PageProps {
    params: {
        id: string
    }
}

export const dynamic = 'force-dynamic';

export default async function DeliveryDetailPage({ params }: PageProps) {
    const session = await auth()

    if (!session?.user?.id) {
        redirect('/rider/login')
    }

    const order = await getOrderDetail(params.id, session.user.id)

    if (!order) {
        redirect('/rider/dashboard')
    }

    const isActive = order.status === 'IN_TRANSIT'
    const isCompleted = order.status === 'DELIVERED'

    const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(order.deliveryAddress)}`

    return (
        <div className="min-h-screen pb-24" style={{ backgroundColor: 'var(--rider-surface-deep)', color: 'var(--rider-text)' }}>
            {/* Header */}
            <div className="sticky top-0 z-10 backdrop-blur-md px-4 py-4 flex items-center gap-4" style={{ backgroundColor: 'var(--rider-overlay)', borderBottom: '1px solid var(--rider-border)' }}>
                <Link href={isActive ? "/rider/dashboard" : "/rider/history"} className="p-2 -ml-2 rounded-full transition-colors" style={{ color: 'var(--rider-text-secondary)' }}>
                    <span className="material-icons">arrow_back</span>
                </Link>
                <div>
                    <h1 className="font-bold text-lg" style={{ color: 'var(--rider-text)' }}>Detalle del Pedido</h1>
                    <p className="text-xs" style={{ color: 'var(--rider-text-secondary)' }}>#{order.orderNumber}</p>
                </div>
            </div>

            <div className="p-4 space-y-6">
                {/* Status Card */}
                <div className="rounded-xl p-4 border" style={{
                    backgroundColor: isActive ? 'var(--rider-surface)' : 'var(--rider-overlay-deep)',
                    borderColor: isActive ? 'var(--rider-accent-border)' : 'var(--rider-border-hover)',
                    boxShadow: isActive ? '0 0 20px var(--rider-accent-muted)' : 'none',
                }}>
                    <div className="flex justify-between items-center mb-4">
                        {isActive ? (
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider" style={{ backgroundColor: 'var(--rider-accent-muted)', color: 'var(--rider-accent)', border: '1px solid var(--rider-accent-border)' }}>
                                <span className="material-icons text-sm mr-1">schedule</span>
                                En Reparto
                            </span>
                        ) : (
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-gray-500/20 text-gray-400 uppercase tracking-wider border border-gray-500/30">
                                <span className="material-icons text-sm mr-1">check_circle</span>
                                {isCompleted ? 'Entregado' : order.status}
                            </span>
                        )}

                        <div className="text-right">
                            <p className="text-xs uppercase tracking-wider" style={{ color: 'var(--rider-text-secondary)' }}>Ganancia</p>
                            <p className="font-bold text-lg" style={{ color: isActive ? 'var(--rider-accent)' : 'var(--rider-text)' }}>
                                {(order.totalAmount * 0.15).toFixed(2)}€
                            </p>
                        </div>
                    </div>

                    {/* Restaurant Info */}
                    <div className="mb-4 rounded-lg p-3" style={{ backgroundColor: 'var(--rider-overlay-deep)' }}>
                        <p className="text-xs uppercase tracking-wider mb-1" style={{ color: 'var(--rider-text-muted)' }}>Recoger en</p>
                        <h3 className="font-bold text-lg" style={{ color: 'var(--rider-text)' }}>{order.restaurantName}</h3>
                        <p className="text-sm flex items-start gap-1 mt-1" style={{ color: 'var(--rider-text-secondary)' }}>
                            <span className="material-icons text-sm mt-0.5" style={{ color: 'var(--rider-text-muted)' }}>place</span>
                            {order.restaurantAddress}
                        </p>
                    </div>

                    {/* Customer Info */}
                    <div className="rounded-lg p-3" style={{ backgroundColor: 'var(--rider-overlay-deep)' }}>
                        <p className="text-xs uppercase tracking-wider mb-1" style={{ color: 'var(--rider-text-muted)' }}>Entregar a</p>
                        <h3 className="font-bold text-lg" style={{ color: 'var(--rider-text)' }}>{order.customerName}</h3>
                        <p className="text-sm flex items-start gap-1 mt-1" style={{ color: 'var(--rider-text-secondary)' }}>
                            <span className="material-icons text-sm mt-0.5" style={{ color: 'var(--rider-text-muted)' }}>home</span>
                            {order.deliveryAddress}
                        </p>
                        {order.deliveryNotes && (
                            <div className="mt-2 text-xs bg-amber-500/10 text-amber-500 p-2 rounded border border-amber-500/20">
                                📝 Notas: {order.deliveryNotes}
                            </div>
                        )}
                        {isActive && (
                            <a
                                href={googleMapsUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-3 w-full py-2 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-colors"
                                style={{ backgroundColor: 'var(--rider-accent-muted)', color: 'var(--rider-accent)', border: '1px solid var(--rider-accent-border)' }}
                            >
                                <span className="material-icons text-sm">navigation</span>
                                Abrir en Google Maps
                            </a>
                        )}
                    </div>
                </div>

                {/* Items List */}
                <div>
                    <h3 className="text-sm font-semibold uppercase tracking-wider mb-3 px-1" style={{ color: 'var(--rider-text-secondary)' }}>
                        Artículos ({order.items.reduce((acc, item) => acc + item.quantity, 0)})
                    </h3>
                    <ExpandableItems items={order.items} />
                </div>

                {/* Actions (Only Active) */}
                {isActive && (
                    <DeliveryActions orderId={order.id} isDelayed={order.isDelayed} riderAtDoorAt={order.riderAtDoorAt} />
                )}
            </div>
        </div>
    )
}
