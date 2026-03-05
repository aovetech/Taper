'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { sendRiderFeedbackAction } from '../rider.actions'

interface IncidentModalProps {
    orderId: string
}

export default function IncidentModal({ orderId }: IncidentModalProps) {
    const [isOpen, setIsOpen] = useState(false)
    const [reason, setReason] = useState('')
    const [loading, setLoading] = useState(false)
    const router = useRouter()

    const handleSubmit = async () => {
        if (!reason.trim()) return

        setLoading(true)
        try {
            const result = await sendRiderFeedbackAction(orderId, `[INCIDENCIA] ${reason}`)
            if (result.success) {
                setIsOpen(false)
                setReason('')
                alert('Incidencia reportada correctamente. El equipo de soporte lo revisará.')
                router.refresh()
            } else {
                alert(result.error || 'Error al reportar incidencia')
            }
        } catch (error) {
            console.error(error)
            alert('Error al reportar incidencia')
        } finally {
            setLoading(false)
        }
    }

    if (!isOpen) {
        return (
            <button
                onClick={() => setIsOpen(true)}
                className="w-full py-2 rounded-lg bg-red-500/10 text-red-500 text-sm font-bold border border-red-500/20 hover:bg-red-500/20 transition-colors uppercase tracking-wider"
            >
                Abrir Formulario de Incidencia
            </button>
        )
    }

    return (
        <div className="space-y-3 animate-in fade-in slide-in-from-top-2">
            <textarea
                className="w-full border border-red-500/30 rounded-lg p-3 placeholder:text-gray-600 focus:outline-none focus:border-red-500 transition-colors text-sm"
                style={{ backgroundColor: 'var(--rider-overlay)', color: 'var(--rider-text)' }}
                rows={4}
                placeholder="Describe detalladamente el problema..."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                autoFocus
            />
            <div className="flex gap-2">
                <button
                    onClick={() => setIsOpen(false)}
                    className="flex-1 py-2 rounded-lg text-sm font-medium transition-colors"
                    style={{ backgroundColor: 'var(--rider-overlay)', color: 'var(--rider-text-secondary)' }}
                >
                    Cancelar
                </button>
                <button
                    onClick={handleSubmit}
                    disabled={!reason.trim() || loading}
                    className="flex-1 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                    {loading ? (
                        <span className="material-icons animate-spin text-sm">autorenew</span>
                    ) : (
                        <span className="material-icons text-sm">send</span>
                    )}
                    Enviar
                </button>
            </div>
        </div>
    )
}
