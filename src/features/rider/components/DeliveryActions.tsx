'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { completeDeliveryAction, sendRiderFeedbackAction, notifyAtDoorAction } from '../rider.actions'
import SwipeToConfirm from './SwipeToConfirm'

interface DeliveryActionsProps {
    orderId: string
    isDelayed?: boolean
    riderAtDoorAt?: Date | null
}

type ReportType = 'delay' | 'incident' | null

export default function DeliveryActions({ orderId, isDelayed: initialIsDelayed, riderAtDoorAt }: DeliveryActionsProps) {
    const [loading, setLoading] = useState(false)
    const [reportType, setReportType] = useState<ReportType>(null)
    const [reason, setReason] = useState('')
    const [atDoor, setAtDoor] = useState(!!riderAtDoorAt)
    const router = useRouter()

    const handleComplete = async () => {
        setLoading(true)
        try {
            const result = await completeDeliveryAction(orderId)
            if (result.success) {
                router.refresh()
                router.push('/rider/dashboard')
            } else {
                alert(result.error || 'Error al completar el pedido')
            }
        } catch (error) {
            console.error(error)
            alert('Error al completar el pedido')
        } finally {
            setLoading(false)
        }
    }

    const handleAtDoor = async () => {
        if (atDoor) return

        setLoading(true)
        try {
            const result = await notifyAtDoorAction(orderId)
            if (result.success) {
                setAtDoor(true)
                router.refresh()
            } else {
                alert(result.error || 'Error al notificar llegada')
            }
        } catch (error) {
            console.error(error)
            alert('Error al notificar llegada')
        } finally {
            setLoading(false)
        }
    }

    const handleSubmitReport = async () => {
        if (!reason.trim()) return

        setLoading(true)
        try {
            const prefix = reportType === 'incident' ? '[INCIDENCIA] ' : ''
            const result = await sendRiderFeedbackAction(orderId, `${prefix}${reason}`)
            if (result.success) {
                setReportType(null)
                setReason('')
                router.refresh()
                alert(reportType === 'incident'
                    ? 'Incidencia reportada correctamente. El equipo de soporte lo revisará.'
                    : 'Demora notificada correctamente')
            } else {
                alert(result.error || 'Error al enviar reporte')
            }
        } catch (error) {
            console.error(error)
            alert('Error al enviar reporte')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="space-y-3">
            {/* At the door notification */}
            <button
                onClick={handleAtDoor}
                disabled={loading || atDoor}
                className={`w-full py-3.5 rounded-xl font-bold text-sm uppercase tracking-wider transition-all duration-200 flex items-center justify-center gap-2.5 active:scale-[0.98] ${atDoor
                    ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30 cursor-default'
                    : 'bg-blue-600 hover:bg-blue-700 text-white shadow-[0_0_15px_rgba(59,130,246,0.3)]'
                    } disabled:opacity-70 disabled:cursor-not-allowed`}
            >
                <span className="material-icons text-base">{atDoor ? 'done' : 'doorbell'}</span>
                {atDoor ? 'Cliente Notificado ✓' : 'Estoy en la Puerta'}
            </button>

            {/* Confirm Delivery */}
            <SwipeToConfirm
                onConfirm={handleComplete}
                isPending={loading}
                label="Confirmar Entrega"
            />

            {/* Unified Report Section */}
            {!reportType && (
                <div className="bg-red-500/5 rounded-xl p-4 border border-red-500/10">
                    <h3 className="text-sm font-bold text-red-500 uppercase tracking-wider mb-2 flex items-center gap-2">
                        <span className="material-icons text-base">report_problem</span>
                        Reportar Incidencia
                    </h3>
                    <p className="text-xs mb-3" style={{ color: 'var(--rider-text-secondary)' }}>
                        Si tuviste algún problema con este pedido (restaurante cerrado, cliente no aparece, producto dañado, demora...), repórtalo aquí.
                    </p>
                    <div className="flex gap-2">
                        <button
                            onClick={() => setReportType('incident')}
                            disabled={loading}
                            className="flex-1 py-2.5 rounded-lg bg-red-500/10 text-red-500 text-xs font-bold border border-red-500/20 hover:bg-red-500/20 transition-colors uppercase tracking-wider flex items-center justify-center gap-1.5"
                        >
                            <span className="material-icons text-sm">error_outline</span>
                            Incidencia
                        </button>
                        {!initialIsDelayed && (
                            <button
                                onClick={() => setReportType('delay')}
                                disabled={loading}
                                className="flex-1 py-2.5 rounded-lg bg-amber-500/10 text-amber-500 text-xs font-bold border border-amber-500/20 hover:bg-amber-500/20 transition-colors uppercase tracking-wider flex items-center justify-center gap-1.5"
                            >
                                <span className="material-icons text-sm">schedule</span>
                                Demora
                            </button>
                        )}
                    </div>
                </div>
            )}

            {/* Report Form */}
            {reportType && (
                <div className={`rounded-xl p-4 border space-y-3 animate-in fade-in slide-in-from-top-2 ${reportType === 'incident'
                    ? 'bg-red-500/5 border-red-500/10'
                    : 'bg-amber-500/5 border-amber-500/10'
                    }`}>
                    <h3 className={`text-sm font-bold uppercase tracking-wider flex items-center gap-2 ${reportType === 'incident' ? 'text-red-500' : 'text-amber-500'
                        }`}>
                        <span className="material-icons text-base">
                            {reportType === 'incident' ? 'error_outline' : 'schedule'}
                        </span>
                        {reportType === 'incident' ? 'Reportar Incidencia' : 'Reportar Demora'}
                    </h3>
                    <textarea
                        className={`w-full border rounded-lg p-3 placeholder:text-gray-600 focus:outline-none transition-colors text-sm ${reportType === 'incident'
                            ? 'border-red-500/30 focus:border-red-500'
                            : 'border-amber-500/30 focus:border-amber-500'
                            }`}
                        style={{ backgroundColor: 'var(--rider-overlay)', color: 'var(--rider-text)' }}
                        rows={3}
                        placeholder={reportType === 'incident'
                            ? 'Describe detalladamente el problema...'
                            : 'Ej: Tráfico intenso, restaurante retrasado...'
                        }
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        autoFocus
                    />
                    <div className="flex gap-2">
                        <button
                            onClick={() => { setReportType(null); setReason('') }}
                            className="flex-1 py-2 rounded-lg text-sm font-medium transition-colors"
                            style={{ backgroundColor: 'var(--rider-overlay)', color: 'var(--rider-text-secondary)' }}
                        >
                            Cancelar
                        </button>
                        <button
                            onClick={handleSubmitReport}
                            disabled={!reason.trim() || loading}
                            className={`flex-1 py-2 rounded-lg text-white text-sm font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 ${reportType === 'incident'
                                ? 'bg-red-600 hover:bg-red-700'
                                : 'bg-amber-600 hover:bg-amber-700'
                                }`}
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
            )}
        </div>
    )
}
