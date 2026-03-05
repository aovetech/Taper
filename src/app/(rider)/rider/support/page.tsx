'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { submitRiderIncidentAction } from '@/features/rider/rider.actions'
import { RIDER_INCIDENT_CATEGORIES } from '@/features/rider/rider.constants'

export default function RiderSupportPage(): React.ReactElement {
    const router = useRouter()
    const [selectedAction, setSelectedAction] = useState<string | null>(null)
    const [description, setDescription] = useState('')
    const [isPending, startTransition] = useTransition()
    const [result, setResult] = useState<{
        type: 'success' | 'error'
        message: string
    } | null>(null)

    const handleSubmit = (e: React.FormEvent): void => {
        e.preventDefault()
        if (!selectedAction && !description.trim()) return

        const category = selectedAction ?? 'General'

        setResult(null)
        startTransition(async () => {
            const res = await submitRiderIncidentAction(category, description)

            if (res.success) {
                const msg =
                    res.affectedOrders && res.affectedOrders > 0
                        ? `Incidencia reportada. ${res.affectedOrders} pedido(s) notificado(s) al comercio y admin.`
                        : 'Ticket de soporte creado. El equipo lo revisará pronto.'
                setResult({ type: 'success', message: msg })
                setSelectedAction(null)
                setDescription('')
            } else {
                setResult({ type: 'error', message: res.error ?? 'Error desconocido' })
            }
        })
    }

    return (
        <div className="px-4 pt-12 pb-8">
            {/* Header */}
            <div className="flex items-center gap-3 mb-6">
                <button
                    onClick={() => router.back()}
                    className="transition-colors"
                    style={{ color: 'var(--rider-text-secondary)' }}
                >
                    <span className="material-icons text-xl">arrow_back</span>
                </button>
                <h1 className="text-2xl font-bold tracking-tight" style={{ color: 'var(--rider-text)' }}>
                    Soporte e Incidencias
                </h1>
            </div>

            {/* Quick Actions */}
            <div className="mb-6">
                <h2 className="text-sm font-semibold uppercase tracking-wider mb-3" style={{ color: 'var(--rider-text-secondary)' }}>
                    Reporte Rápido
                </h2>
                <div className="grid grid-cols-2 gap-3">
                    {RIDER_INCIDENT_CATEGORIES.map((action) => (
                        <button
                            key={action.label}
                            onClick={() =>
                                setSelectedAction(
                                    selectedAction === action.label ? null : action.label
                                )
                            }
                            className={`p-4 rounded-xl border transition-all duration-200 flex flex-col items-center gap-2`}
                            style={{
                                backgroundColor: selectedAction === action.label ? 'var(--rider-accent-muted)' : 'var(--rider-surface)',
                                borderColor: selectedAction === action.label ? 'var(--rider-accent-border)' : 'var(--rider-border)',
                                boxShadow: selectedAction === action.label ? '0 0 10px var(--rider-accent-muted)' : 'none',
                            }}
                        >
                            <div className={`${action.bgColor} p-2 rounded-full`}>
                                <span className={`material-icons ${action.color} text-xl`}>
                                    {action.icon}
                                </span>
                            </div>
                            <span className="text-xs font-medium text-center" style={{ color: 'var(--rider-text-secondary)' }}>
                                {action.label}
                            </span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Detailed Report */}
            <form onSubmit={handleSubmit}>
                <div className="mb-4">
                    <h2 className="text-sm font-semibold uppercase tracking-wider mb-3" style={{ color: 'var(--rider-text-secondary)' }}>
                        Descripción Detallada
                    </h2>
                    <textarea
                        className="w-full rounded-xl p-4 text-sm resize-none h-32 transition-all duration-200 focus:ring-2 focus:border-transparent"
                        style={{
                            backgroundColor: 'var(--rider-surface)',
                            border: '1px solid var(--rider-border-hover)',
                            color: 'var(--rider-text)',
                            outline: 'none',
                        }}
                        placeholder="Describe la incidencia con el mayor detalle posible..."
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                    />
                </div>

                {/* Result feedback */}
                {result && (
                    <div
                        className={`w-full py-3 px-4 rounded-xl mb-4 text-sm font-medium text-center ${result.type === 'success'
                            ? 'bg-green-500/10 border border-green-500/30 text-green-600'
                            : 'bg-red-500/10 border border-red-500/30 text-red-400'
                            }`}
                    >
                        <div className="flex items-center justify-center gap-2">
                            <span className="material-icons text-lg">
                                {result.type === 'success' ? 'check_circle' : 'error'}
                            </span>
                            {result.message}
                        </div>
                    </div>
                )}

                {/* Submit */}
                <button
                    type="submit"
                    disabled={isPending || (!selectedAction && !description.trim())}
                    className="w-full py-4 rounded-xl font-bold text-sm uppercase tracking-wider transition-all active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    style={{
                        backgroundColor: 'var(--rider-accent)',
                        color: 'var(--rider-btn-text)',
                        boxShadow: '0 0 15px var(--rider-accent-muted)',
                    }}
                >
                    {isPending ? (
                        <>
                            <span className="material-icons text-lg animate-spin">sync</span>
                            Enviando...
                        </>
                    ) : (
                        <>
                            <span className="material-icons text-lg">send</span>
                            Enviar Reporte
                        </>
                    )}
                </button>
            </form>

            {/* Emergency */}
            <div className="mt-8">
                <div className="bg-red-500/5 border border-red-500/20 rounded-xl p-4 flex items-center gap-3">
                    <div className="bg-red-500/10 p-3 rounded-full">
                        <span className="material-icons text-red-400 text-2xl">emergency</span>
                    </div>
                    <div className="flex-1">
                        <h3 className="font-bold" style={{ color: 'var(--rider-text)' }}>Emergencia</h3>
                        <p className="text-xs" style={{ color: 'var(--rider-text-secondary)' }}>Accidente o situación de peligro</p>
                    </div>
                    <a
                        href="tel:112"
                        className="bg-red-500/20 border border-red-500/30 px-4 py-2 rounded-lg text-red-400 font-bold text-sm hover:bg-red-500/30 transition-colors"
                    >
                        112
                    </a>
                </div>
            </div>
        </div>
    )
}
