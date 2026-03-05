'use client'

import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Loader2, Send, CheckCircle2, Clock } from 'lucide-react'
import { submitSupportTicketAction } from '@/features/partner/partner.actions'
import { useRouter } from 'next/navigation'

const CATEGORIES = [
    { value: 'tecnico', label: '🔧 Técnico' },
    { value: 'pagos', label: '💳 Pagos' },
    { value: 'pedidos', label: '📦 Pedidos' },
    { value: 'otros', label: '📝 Otros' },
]

interface SupportTicket {
    id: string
    subject: string
    category: string
    status: string
    createdAt: Date
    response: string | null
}

interface SupportFormProps {
    tickets: SupportTicket[]
}

export function SupportForm({ tickets }: SupportFormProps): React.ReactElement {
    const router = useRouter()
    const [isPending, startTransition] = useTransition()
    const [subject, setSubject] = useState('')
    const [message, setMessage] = useState('')
    const [category, setCategory] = useState('tecnico')
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState<string | null>(null)

    const handleSubmit = (e: React.FormEvent): void => {
        e.preventDefault()
        if (!subject.trim() || !message.trim()) return
        setError(null)
        setSuccess(null)

        startTransition(async () => {
            const result = await submitSupportTicketAction(subject, message, category)
            if (result.success) {
                setSuccess('Ticket enviado correctamente. Recibirás una respuesta pronto.')
                setSubject('')
                setMessage('')
                setCategory('tecnico')
                router.refresh()
            } else {
                setError(result.error || 'Error al enviar')
            }
        })
    }

    const statusBadge = (status: string): React.ReactElement => {
        switch (status) {
            case 'OPEN':
                return <Badge variant="destructive">Abierto</Badge>
            case 'IN_PROGRESS':
                return <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100">En progreso</Badge>
            case 'RESOLVED':
                return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Resuelto</Badge>
            case 'CLOSED':
                return <Badge variant="secondary">Cerrado</Badge>
            default:
                return <Badge variant="secondary">{status}</Badge>
        }
    }

    const categoryLabel = (value: string): string => {
        return CATEGORIES.find(c => c.value === value)?.label || value
    }

    return (
        <div className="space-y-6">
            {/* New ticket form */}
            <div className="bg-white dark:bg-gray-900 rounded-lg border p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <Send className="h-5 w-5" /> Nuevo Ticket de Soporte
                </h3>

                {error && (
                    <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 text-red-600 rounded-lg text-sm">{error}</div>
                )}
                {success && (
                    <div className="mb-4 p-3 bg-green-50 dark:bg-green-900/20 text-green-600 rounded-lg text-sm">{success}</div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label className="text-sm font-medium">Asunto</label>
                            <input
                                value={subject}
                                onChange={(e) => setSubject(e.target.value)}
                                placeholder="Describe brevemente tu problema"
                                required
                                className="w-full px-3 py-2.5 border rounded-lg bg-transparent text-sm focus:ring-2 focus:ring-primary outline-none"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-sm font-medium">Categoría</label>
                            <select
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                                className="w-full px-3 py-2.5 border rounded-lg bg-transparent text-sm focus:ring-2 focus:ring-primary outline-none"
                            >
                                {CATEGORIES.map(c => (
                                    <option key={c.value} value={c.value}>{c.label}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-sm font-medium">Mensaje</label>
                        <textarea
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            placeholder="Explica la incidencia con el mayor detalle posible..."
                            rows={4}
                            required
                            className="w-full px-3 py-2.5 border rounded-lg bg-transparent text-sm focus:ring-2 focus:ring-primary outline-none resize-none"
                        />
                    </div>

                    <Button type="submit" disabled={isPending || !subject.trim() || !message.trim()} className="w-full md:w-auto">
                        {isPending ? (
                            <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Enviando...</>
                        ) : (
                            <><Send className="h-4 w-4 mr-2" /> Enviar Ticket</>
                        )}
                    </Button>
                </form>
            </div>

            {/* Ticket history */}
            <div className="bg-white dark:bg-gray-900 rounded-lg border p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <Clock className="h-5 w-5" /> Historial de Tickets ({tickets.length})
                </h3>

                {tickets.length === 0 ? (
                    <div className="text-center py-8 text-gray-400 text-sm">
                        No has enviado ningún ticket todavía.
                    </div>
                ) : (
                    <div className="space-y-3">
                        {tickets.map(ticket => (
                            <div key={ticket.id} className="p-4 rounded-lg border hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                                <div className="flex justify-between items-start mb-2">
                                    <div className="flex items-center gap-2">
                                        {statusBadge(ticket.status)}
                                        <span className="text-xs text-muted-foreground">{categoryLabel(ticket.category)}</span>
                                    </div>
                                    <span className="text-xs text-gray-500">
                                        {new Date(ticket.createdAt).toLocaleDateString('es-ES', {
                                            day: '2-digit', month: '2-digit', year: 'numeric',
                                            hour: '2-digit', minute: '2-digit',
                                        })}
                                    </span>
                                </div>
                                <p className="font-medium text-sm">{ticket.subject}</p>
                                {ticket.response && (
                                    <div className="mt-2 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg text-sm">
                                        <p className="text-xs font-medium text-blue-600 mb-1">Respuesta del soporte:</p>
                                        <p>{ticket.response}</p>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
