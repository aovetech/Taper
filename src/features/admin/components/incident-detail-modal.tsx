'use client'

import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
    X,
    Loader2,
    Phone,
    Mail,
    MapPin,
    Clock,
    CheckCircle2,
    AlertTriangle,
    Package,
    Send,
} from 'lucide-react'
import {
    getIncidentDetailAction,
    resolveIncidentAction,
    addIncidentNoteAction,
} from '@/features/admin/admin.actions'
import type { IncidentDetail } from '@/features/admin/admin.types'
import { INCIDENT_RESOLVED_PREFIX } from '@/features/partner/partner.constants'
import { useRouter } from 'next/navigation'

interface IncidentDetailModalProps {
    orderId: string
    triggerLabel?: string
}

export function IncidentDetailModal({ orderId, triggerLabel = 'Ver Detalle' }: IncidentDetailModalProps): React.ReactElement {
    const router = useRouter()
    const [open, setOpen] = useState(false)
    const [incident, setIncident] = useState<IncidentDetail | null>(null)
    const [loading, setLoading] = useState(false)
    const [isPending, startTransition] = useTransition()
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState<string | null>(null)
    const [noteText, setNoteText] = useState('')
    const [resolutionText, setResolutionText] = useState('')

    const handleOpen = async (): Promise<void> => {
        setOpen(true)
        setLoading(true)
        setError(null)
        setSuccess(null)

        const result = await getIncidentDetailAction(orderId)
        if (result.success && result.data) {
            setIncident(result.data)
        } else {
            setError(result.error || 'Error desconocido')
        }
        setLoading(false)
    }

    const handleResolve = (): void => {
        if (!resolutionText.trim()) return
        setError(null)
        startTransition(async () => {
            const result = await resolveIncidentAction(orderId, resolutionText)
            if (result.success) {
                setSuccess('Incidencia resuelta correctamente')
                setResolutionText('')
                router.refresh()
                // Re-fetch to update view
                const updated = await getIncidentDetailAction(orderId)
                if (updated.success && updated.data) setIncident(updated.data)
            } else {
                setError(result.error || 'Error al resolver')
            }
        })
    }

    const handleAddNote = (): void => {
        if (!noteText.trim()) return
        setError(null)
        startTransition(async () => {
            const result = await addIncidentNoteAction(orderId, noteText)
            if (result.success) {
                setSuccess('Nota añadida correctamente')
                setNoteText('')
                router.refresh()
                const updated = await getIncidentDetailAction(orderId)
                if (updated.success && updated.data) setIncident(updated.data)
            } else {
                setError(result.error || 'Error al añadir nota')
            }
        })
    }

    const handleClose = (): void => {
        setOpen(false)
        setIncident(null)
        setError(null)
        setSuccess(null)
        setNoteText('')
        setResolutionText('')
    }

    const isResolved = incident?.delayMessage?.startsWith(INCIDENT_RESOLVED_PREFIX) ?? false

    const formatDate = (date: Date | null): string => {
        if (!date) return '—'
        return new Date(date).toLocaleString('es-ES', {
            day: '2-digit', month: '2-digit', year: 'numeric',
            hour: '2-digit', minute: '2-digit',
        })
    }

    return (
        <>
            <Button size="sm" variant="outline" onClick={handleOpen}>
                {triggerLabel}
            </Button>

            {open && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={handleClose}>
                    <div
                        className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between p-6 border-b shrink-0">
                            <div>
                                <h3 className="text-lg font-semibold">Detalle de Incidencia</h3>
                                {incident && (
                                    <p className="text-sm text-muted-foreground">
                                        Pedido #{incident.orderNumber}
                                    </p>
                                )}
                            </div>
                            <div className="flex items-center gap-2">
                                {incident && (
                                    <Badge variant={isResolved ? 'default' : 'destructive'}>
                                        {isResolved ? '✅ Resuelto' : '🔴 Pendiente'}
                                    </Badge>
                                )}
                                <Button variant="ghost" size="icon" onClick={handleClose}>
                                    <X className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>

                        {/* Content */}
                        <ScrollArea className="flex-1 overflow-auto">
                            <div className="p-6 space-y-6">
                                {loading && (
                                    <div className="flex items-center justify-center py-12">
                                        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                                    </div>
                                )}

                                {error && !loading && (
                                    <div className="p-4 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-lg text-sm">
                                        {error}
                                    </div>
                                )}

                                {success && (
                                    <div className="p-4 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 rounded-lg text-sm">
                                        {success}
                                    </div>
                                )}

                                {incident && !loading && (
                                    <>
                                        {/* Delay Message */}
                                        {incident.delayMessage && (
                                            <div className="p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg">
                                                <div className="flex items-start gap-2">
                                                    <AlertTriangle className="h-5 w-5 text-amber-500 mt-0.5 shrink-0" />
                                                    <div>
                                                        <p className="font-medium text-amber-700 dark:text-amber-400 text-sm">
                                                            Mensaje del Rider
                                                        </p>
                                                        <p className="text-sm mt-1">{incident.delayMessage}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        {/* Timeline */}
                                        <div className="space-y-2">
                                            <h4 className="font-semibold text-sm flex items-center gap-2">
                                                <Clock className="h-4 w-4" /> Timeline
                                            </h4>
                                            <div className="grid grid-cols-2 gap-2 text-sm">
                                                <div className="p-2 bg-gray-50 dark:bg-gray-800 rounded">
                                                    <span className="text-muted-foreground">Creado:</span>{' '}
                                                    {formatDate(incident.createdAt)}
                                                </div>
                                                <div className="p-2 bg-gray-50 dark:bg-gray-800 rounded">
                                                    <span className="text-muted-foreground">Listo:</span>{' '}
                                                    {formatDate(incident.readyAt)}
                                                </div>
                                                <div className="p-2 bg-gray-50 dark:bg-gray-800 rounded">
                                                    <span className="text-muted-foreground">Recogido:</span>{' '}
                                                    {formatDate(incident.pickedUpAt)}
                                                </div>
                                                <div className="p-2 bg-gray-50 dark:bg-gray-800 rounded">
                                                    <span className="text-muted-foreground">Entregado:</span>{' '}
                                                    {formatDate(incident.deliveredAt)}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Contact Section */}
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {/* Customer */}
                                            <div className="p-4 border rounded-lg space-y-2">
                                                <h4 className="font-semibold text-sm">👤 Cliente</h4>
                                                <p className="text-sm">{incident.customer.name || 'Sin nombre'}</p>
                                                <div className="space-y-1">
                                                    <a href={`mailto:${incident.customer.email}`}
                                                        className="flex items-center gap-2 text-xs text-blue-600 hover:underline">
                                                        <Mail className="h-3 w-3" /> {incident.customer.email}
                                                    </a>
                                                    {incident.customer.phone && (
                                                        <a href={`tel:${incident.customer.phone}`}
                                                            className="flex items-center gap-2 text-xs text-blue-600 hover:underline">
                                                            <Phone className="h-3 w-3" /> {incident.customer.phone}
                                                        </a>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Restaurant */}
                                            <div className="p-4 border rounded-lg space-y-2">
                                                <h4 className="font-semibold text-sm">🍽️ Comercio</h4>
                                                <p className="text-sm">{incident.restaurant.name}</p>
                                                <div className="space-y-1">
                                                    {incident.restaurant.phone && (
                                                        <a href={`tel:${incident.restaurant.phone}`}
                                                            className="flex items-center gap-2 text-xs text-blue-600 hover:underline">
                                                            <Phone className="h-3 w-3" /> {incident.restaurant.phone}
                                                        </a>
                                                    )}
                                                    {incident.restaurant.address && (
                                                        <p className="flex items-center gap-2 text-xs text-muted-foreground">
                                                            <MapPin className="h-3 w-3" /> {incident.restaurant.address}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Rider */}
                                        {incident.rider && (
                                            <div className="p-4 border rounded-lg space-y-2">
                                                <h4 className="font-semibold text-sm">🚴 Rider</h4>
                                                <div className="flex items-center justify-between">
                                                    <p className="text-sm">{incident.rider.name || 'Sin nombre'}</p>
                                                    <div className="flex gap-3">
                                                        <a href={`mailto:${incident.rider.email}`}
                                                            className="flex items-center gap-1 text-xs text-blue-600 hover:underline">
                                                            <Mail className="h-3 w-3" /> Email
                                                        </a>
                                                        {incident.rider.phone && (
                                                            <a href={`tel:${incident.rider.phone}`}
                                                                className="flex items-center gap-1 text-xs text-blue-600 hover:underline">
                                                                <Phone className="h-3 w-3" /> Llamar
                                                            </a>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        {/* Order Items */}
                                        <div className="space-y-2">
                                            <h4 className="font-semibold text-sm flex items-center gap-2">
                                                <Package className="h-4 w-4" /> Productos ({incident.items.length})
                                            </h4>
                                            <div className="border rounded-lg divide-y">
                                                {incident.items.map((item) => (
                                                    <div key={item.id} className="flex items-center justify-between p-3 text-sm">
                                                        <span>{item.quantity}x {item.product.name}</span>
                                                        <span className="font-medium">€{item.price}</span>
                                                    </div>
                                                ))}
                                                <div className="flex items-center justify-between p-3 font-semibold bg-gray-50 dark:bg-gray-800">
                                                    <span>Total</span>
                                                    <span>€{incident.totalAmount}</span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Delivery Info */}
                                        <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg space-y-1">
                                            <p className="text-sm"><strong>Dirección:</strong> {incident.deliveryAddress}</p>
                                            {incident.deliveryNotes && (
                                                <p className="text-sm"><strong>Notas:</strong> {incident.deliveryNotes}</p>
                                            )}
                                        </div>

                                        {/* Admin Actions */}
                                        {!isResolved && (
                                            <div className="space-y-4 pt-4 border-t">
                                                {/* Add Note */}
                                                <div className="space-y-2">
                                                    <label className="text-sm font-medium">Añadir Nota del Admin</label>
                                                    <div className="flex gap-2">
                                                        <input
                                                            value={noteText}
                                                            onChange={(e) => setNoteText(e.target.value)}
                                                            placeholder="Escribir nota..."
                                                            className="flex-1 px-3 py-2 border rounded-lg bg-transparent text-sm focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                                                        />
                                                        <Button
                                                            size="sm"
                                                            variant="outline"
                                                            onClick={handleAddNote}
                                                            disabled={isPending || !noteText.trim()}
                                                        >
                                                            <Send className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                </div>

                                                {/* Resolve */}
                                                <div className="space-y-2">
                                                    <label className="text-sm font-medium">Resolver Incidencia</label>
                                                    <textarea
                                                        value={resolutionText}
                                                        onChange={(e) => setResolutionText(e.target.value)}
                                                        placeholder="Describe la resolución de la incidencia..."
                                                        rows={3}
                                                        className="w-full px-3 py-2 border rounded-lg bg-transparent text-sm focus:ring-2 focus:ring-primary focus:border-transparent outline-none resize-none"
                                                    />
                                                    <Button
                                                        onClick={handleResolve}
                                                        disabled={isPending || !resolutionText.trim()}
                                                        className="w-full"
                                                    >
                                                        {isPending ? (
                                                            <>
                                                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                                                Procesando...
                                                            </>
                                                        ) : (
                                                            <>
                                                                <CheckCircle2 className="h-4 w-4 mr-2" />
                                                                Marcar como Resuelto
                                                            </>
                                                        )}
                                                    </Button>
                                                </div>
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>
                        </ScrollArea>
                    </div>
                </div>
            )}
        </>
    )
}
