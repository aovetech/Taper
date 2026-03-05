'use client'

import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'

export default function RiderLoginPage() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)
    const router = useRouter()

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError('')
        setLoading(true)

        try {
            const result = await signIn('credentials', {
                email,
                password,
                redirect: false,
            })

            if (result?.error) {
                setError('Credenciales incorrectas')
            } else {
                router.refresh()
                router.push('/rider/dashboard')
            }
        } catch {
            setError('Error de conexión')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden px-6 py-8">
            {/* Ambient Background Effects */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
                <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full blur-3xl opacity-50" style={{ backgroundColor: 'var(--rider-accent-muted)' }} />
                <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full blur-3xl opacity-40" style={{ backgroundColor: 'var(--rider-accent-muted)' }} />
            </div>

            <div className="relative z-10 w-full max-w-md flex flex-col h-full justify-between sm:h-auto sm:justify-center">
                {/* Header */}
                <div className="flex flex-col items-center space-y-8 mt-10 sm:mt-0">
                    {/* Logo */}
                    <div className="relative group">
                        <div className="absolute -inset-1 bg-gradient-to-r from-green-500/50 to-emerald-600/50 rounded-xl blur opacity-25 group-hover:opacity-50 transition duration-1000" />
                        <div className="relative w-20 h-20 rounded-xl flex items-center justify-center shadow-xl" style={{ backgroundColor: 'var(--rider-surface-alt)', border: '1px solid var(--rider-border)' }}>
                            <span className="material-icons text-5xl" style={{ color: 'var(--rider-accent)' }}>
                                local_shipping
                            </span>
                        </div>
                    </div>

                    {/* Title */}
                    <div className="text-center space-y-2">
                        <h1 className="text-4xl font-bold tracking-tight" style={{ color: 'var(--rider-text)' }}>
                            Táper Riders
                        </h1>
                        <p className="text-sm font-medium tracking-widest uppercase" style={{ color: 'var(--rider-accent)' }}>
                            Simbiosis Operativa Local
                        </p>
                    </div>
                </div>

                {/* Form */}
                <form className="mt-12 space-y-6 w-full" onSubmit={handleSubmit}>
                    {error && (
                        <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-lg text-center">
                            {error}
                        </div>
                    )}

                    {/* Email */}
                    <div className="space-y-1 relative group">
                        <label
                            className="text-xs font-semibold ml-1 uppercase tracking-wider"
                            htmlFor="email"
                            style={{ color: 'var(--rider-text-secondary)' }}
                        >
                            Correo electrónico
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <span className="material-icons text-xl transition-colors" style={{ color: 'var(--rider-text-secondary)' }}>
                                    alternate_email
                                </span>
                            </div>
                            <input
                                className="block w-full pl-10 pr-3 py-4 border-0 rounded-lg ring-1 ring-inset text-sm leading-6 transition-all duration-200 focus:ring-2 focus:ring-inset"
                                id="email"
                                placeholder="rider@tupper.com"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                style={{
                                    backgroundColor: 'var(--rider-input-bg)',
                                    color: 'var(--rider-text)',
                                    '--tw-ring-color': 'var(--rider-border-hover)',
                                } as React.CSSProperties}
                            />
                        </div>
                    </div>

                    {/* Password */}
                    <div className="space-y-1 relative group">
                        <label
                            className="text-xs font-semibold ml-1 uppercase tracking-wider"
                            htmlFor="password"
                            style={{ color: 'var(--rider-text-secondary)' }}
                        >
                            Contraseña
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <span className="material-icons text-xl transition-colors" style={{ color: 'var(--rider-text-secondary)' }}>
                                    lock_outline
                                </span>
                            </div>
                            <input
                                className="block w-full pl-10 pr-10 py-4 border-0 rounded-lg ring-1 ring-inset text-sm leading-6 transition-all duration-200 focus:ring-2 focus:ring-inset"
                                id="password"
                                placeholder="••••••••"
                                type={showPassword ? 'text' : 'password'}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                style={{
                                    backgroundColor: 'var(--rider-input-bg)',
                                    color: 'var(--rider-text)',
                                    '--tw-ring-color': 'var(--rider-border-hover)',
                                } as React.CSSProperties}
                            />
                            <button
                                type="button"
                                className="absolute inset-y-0 right-0 pr-3 flex items-center transition-colors"
                                onClick={() => setShowPassword(!showPassword)}
                                style={{ color: 'var(--rider-text-secondary)' }}
                            >
                                <span className="material-icons text-xl">
                                    {showPassword ? 'visibility_off' : 'visibility'}
                                </span>
                            </button>
                        </div>
                    </div>

                    {/* Submit */}
                    <div className="pt-4 space-y-4">
                        <button
                            className="group relative w-full flex justify-center py-4 px-4 border border-transparent text-sm font-bold rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all duration-200 transform active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-wider"
                            type="submit"
                            disabled={loading}
                            style={{
                                backgroundColor: 'var(--rider-accent)',
                                color: 'var(--rider-btn-text)',
                                boxShadow: '0 0 15px var(--rider-accent-muted)',
                            }}
                        >
                            <span className="absolute left-0 inset-y-0 flex items-center pl-3">
                                <span className="material-icons text-lg opacity-60">
                                    login
                                </span>
                            </span>
                            {loading ? 'Iniciando...' : 'Iniciar Sesión'}
                        </button>
                    </div>
                </form>

                {/* Footer */}
                <div className="mt-16 sm:mt-12 flex flex-col items-center space-y-2 opacity-60">
                    <div className="h-px w-16 bg-gradient-to-r from-transparent via-gray-500 to-transparent" />
                    <div className="flex items-center space-x-2 text-[10px] font-mono uppercase tracking-widest" style={{ color: 'var(--rider-text-muted)' }}>
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ backgroundColor: 'var(--rider-accent)' }} />
                            <span className="relative inline-flex rounded-full h-2 w-2" style={{ backgroundColor: 'var(--rider-accent)' }} />
                        </span>
                        <span>Versión 1.0.4 · Telemetría Activa</span>
                    </div>
                </div>
            </div>
        </div>
    )
}
