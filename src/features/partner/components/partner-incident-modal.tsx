'use client'

import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
    Loader2,
    Phone,
    Mail,
    Clock,
    CheckCircle2,
    AlertTriangle,
    Package,
    Send,
    X,
} from 'lucide-react'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
    resolvePartnerIncidentAction,
    addPartnerIncidentNoteAction,
} from '@/features/partner/partner.actions'
import { INCIDENT_RESOLVED_PREFIX } from '@/features/partner/partner.constants'
import { useRouter } from 'next/navigation'

interface IncidentOrder {
    id: string
    orderNumber: string
    totalAmount: unknown
    delayMessage: string | null
    deliveryNotes: string | null
    createdAt: Date
    updatedAt: Date
    customer: { name: string; email: string }
    rider: { name: string } | null
}

interface PartnerIncidentModalProps {
    order: IncidentOrder
    triggerLabel?: string
}

export function PartnerIncidentModal({ order, triggerLabel = 'Gestionar' }: PartnerIncidentModalProps): React.ReactElement {
    const router = useRouter()
    const [open, setOpen] = useState(false)
    const [isPending, startTransition] = useTransition()
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState<string | null>(null)
    const [noteText, setNoteText] = useState('')
    const [resolutionText, setResolutionText] = useState('')

    const isResolved = order.delayMessage?.startsWith(INCIDENT_RESOLVED_PREFIX) ?? false

    const handleResolve = (): void => {
        if (!resolutionText.trim()) return
        setError(null)
        startTransition(async () => {
            const result = await resolvePartnerIncidentAction(order.id, resolutionText)
            if (result.success) {
                setSuccess('Incidencia resuelta correctamente')
                setResolutionText('')
                router.refresh()
            } else {
                setError(result.error || 'Error')
            }
        })
    }

    const handleAddNote = (): void => {
        if (!noteText.trim()) return
        setError(null)
        startTransition(async () => {
            const result = await addPartnerIncidentNoteAction(order.id, noteText)
            if (result.success) {
                setSuccess('Nota añadida')
                setNoteText('')
                router.refresh()
            } else {
                setError(result.error || 'Error')
            }
        })
    }

    return (
        <>
            <Button size="sm" variant="outline" onClick={() => setOpen(true)}>
                {triggerLabel}
            </Button>

            {open && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setOpen(false)}>
                    <div
                        className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-lg max-h-[80vh] flex flex-col"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between p-5 border-b shrink-0">
                            <div>
                                <h3 className="text-lg font-semibold">Incidencia #{order.orderNumber}</h3>
                                <p className="text-xs text-muted-foreground">
                                    {new Date(order.createdAt).toLocaleString('es-ES')}
                                </p>
                            </div>
                            <div className="flex items-center gap-2">
                                <Badge variant={isResolved ? 'default' : 'destructive'}>
                                    {isResolved ? '✅ Resuelto' : '🔴 Pendiente'}
                                </Badge>
                                <Button variant="ghost" size="icon" onClick={() => setOpen(false)}>
                                    <X className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>

                        <ScrollArea className="flex-1 overflow-auto">
                            <div className="p-5 space-y-4">
                                {error && (
                                    <div className="p-3 bg-red-50 dark:bg-red-900/20 text-red-600 rounded-lg text-sm">{error}</div>
                                )}
                                {success && (
                                    <div className="p-3 bg-green-50 dark:bg-green-900/20 text-green-600 rounded-lg text-sm">{success}</div>
                                )}

                                {/* Delay Message */}
                                {order.delayMessage && (
                                    <div className="p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg">
                                        <div className="flex items-start gap-2">
                                            <AlertTriangle className="h-4 w-4 text-amber-500 mt-0.5 shrink-0" />
                                            <div>
                                                <p className="font-medium text-amber-700 text-xs">Mensaje del Rider</p>
                                                <p className="text-sm mt-1">{order.delayMessage}</p>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Contact */}
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="p-3 border rounded-lg">
                                        <h4 className="font-semibold text-xs mb-1.5">👤 Cliente</h4>
                                        <p className="text-sm">{order.customer.name}</p>
                                        <a href={`mailto:${order.customer.email}`} className="flex items-center gap-1 text-xs text-blue-600 hover:underline mt-1">
                                            <Mail className="h-3 w-3" /> {order.customer.email}
                                        </a>
                                    </div>
                                    <div className="p-3 border rounded-lg">
                                        <h4 className="font-semibold text-xs mb-1.5">🚴 Rider</h4>
                                        <p className="text-sm">{order.rider?.name || 'Sin asignar'}</p>
                                    </div>
                                </div>

                                {/* Order Info */}
                                <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg text-sm">
                                    <p><strong>Total:</strong> {Number(order.totalAmount).toFixed(2)}€</p>
                                    {order.deliveryNotes && (
                                        <p className="mt-1"><strong>Notas:</strong> {order.deliveryNotes}</p>
                                    )}
                                </div>

                                {/* Actions */}
                                {!isResolved && (
                                    <div className="space-y-3 pt-3 border-t">
                                        <div className="space-y-1.5">
                                            <label className="text-sm font-medium">Añadir Nota</label>
                                            <div className="flex gap-2">
                                                <input
                                                    value={noteText}
                                                    onChange={(e) => setNoteText(e.target.value)}
                                                    placeholder="Escribir nota..."
                                                    className="flex-1 px-3 py-2 border rounded-lg bg-transparent text-sm focus:ring-2 focus:ring-primary outline-none"
                                                />
                                                <Button size="sm" variant="outline" onClick={handleAddNote} disabled={isPending || !noteText.trim()}>
                                                    <Send className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </div>

                                        <div className="space-y-1.5">
                                            <label className="text-sm font-medium">Resolver Incidencia</label>
                                            <textarea
                                                value={resolutionText}
                                                onChange={(e) => setResolutionText(e.target.value)}
                                                placeholder="Describe la resolución..."
                                                rows={2}
                                                className="w-full px-3 py-2 border rounded-lg bg-transparent text-sm focus:ring-2 focus:ring-primary outline-none resize-none"
                                            />
                                            <Button onClick={handleResolve} disabled={isPending || !resolutionText.trim()} className="w-full">
                                                {isPending ? (
                                                    <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Procesando...</>
                                                ) : (
                                                    <><CheckCircle2 className="h-4 w-4 mr-2" /> Marcar como Resuelto</>
                                                )}
                                            </Button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </ScrollArea>
                    </div>
                </div>
            )}
        </>
    )
}
