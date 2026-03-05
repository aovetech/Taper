'use client'

import { useState, useEffect } from 'react'
import { useRiderTheme } from '../hooks/useRiderTheme'

// ─── Local Storage Keys ───────────────────────────────────────
const NOTIFICATIONS_KEY = 'rider-notifications-enabled'

interface ToggleRowProps {
    icon: string
    label: string
    subtitle: string
    enabled: boolean
    onToggle: () => void
}

function ToggleRow({ icon, label, subtitle, enabled, onToggle }: ToggleRowProps): React.ReactElement {
    return (
        <div
            className="flex items-center justify-between rounded-xl p-4 cursor-pointer select-none transition-colors duration-200"
            style={{
                backgroundColor: 'var(--rider-surface)',
                borderWidth: '1px',
                borderColor: 'var(--rider-border)',
            }}
            onClick={onToggle}
        >
            <div className="flex items-center gap-3">
                <div className="p-2 rounded-full" style={{ backgroundColor: 'var(--rider-accent-muted)' }}>
                    <span className="material-icons" style={{ color: 'var(--rider-accent)' }}>{icon}</span>
                </div>
                <div>
                    <p className="font-medium" style={{ color: 'var(--rider-text)' }}>{label}</p>
                    <p className="text-xs" style={{ color: 'var(--rider-text-muted)' }}>{subtitle}</p>
                </div>
            </div>
            {/* Toggle switch */}
            <div className="relative inline-flex items-center">
                <div
                    className="w-10 h-5 rounded-full relative transition-colors duration-200"
                    style={{ backgroundColor: enabled ? 'var(--rider-accent)' : '#6b7280' }}
                >
                    <div
                        className="w-4 h-4 bg-white rounded-full absolute top-0.5 shadow-sm transition-all duration-200"
                        style={{ left: enabled ? '20px' : '2px' }}
                    />
                </div>
            </div>
        </div>
    )
}

export function ProfileToggles(): React.ReactElement {
    const [notifications, setNotifications] = useState(true)
    const { isDark, toggleTheme } = useRiderTheme()
    const [mounted, setMounted] = useState(false)

    // Read notifications from localStorage on mount
    useEffect(() => {
        const storedNotif = localStorage.getItem(NOTIFICATIONS_KEY)
        if (storedNotif !== null) setNotifications(storedNotif === 'true')
        setMounted(true)
    }, [])

    const handleToggleNotifications = (): void => {
        const next = !notifications
        setNotifications(next)
        localStorage.setItem(NOTIFICATIONS_KEY, String(next))

        if (next && typeof Notification !== 'undefined' && Notification.permission === 'default') {
            Notification.requestPermission()
        }
    }

    // Avoid hydration mismatch
    if (!mounted) {
        return (
            <>
                <ToggleRow icon="notifications" label="Notificaciones" subtitle="Push y alertas de pedidos" enabled={true} onToggle={() => { }} />
                <ToggleRow icon="dark_mode" label="Modo Oscuro" subtitle="Simbiosis Theme" enabled={true} onToggle={() => { }} />
            </>
        )
    }

    return (
        <>
            <ToggleRow
                icon="notifications"
                label="Notificaciones"
                subtitle={notifications ? 'Push y alertas de pedidos' : 'Alertas desactivadas'}
                enabled={notifications}
                onToggle={handleToggleNotifications}
            />
            <ToggleRow
                icon="dark_mode"
                label="Modo Oscuro"
                subtitle="Simbiosis Theme"
                enabled={isDark}
                onToggle={toggleTheme}
            />
        </>
    )
}
