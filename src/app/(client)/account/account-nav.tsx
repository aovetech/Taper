/**
 * AccountNav — Client component for active tab highlighting
 */

'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const TABS = [
    { href: '/account/orders', label: 'Pedidos Activos', icon: '📍' },
    { href: '/account/history', label: 'Historial', icon: '📋' },
    { href: '/account/profile', label: 'Mi Perfil', icon: '👤' },
] as const

export function AccountNav(): React.ReactElement {
    const pathname = usePathname()

    return (
        <nav className="flex gap-1 p-1 rounded-xl bg-muted/50 border border-border/40">
            {TABS.map((tab) => {
                const isActive = pathname.startsWith(tab.href)
                return (
                    <Link
                        key={tab.href}
                        href={tab.href}
                        className={`
                            flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all
                            ${isActive
                                ? 'bg-background text-foreground shadow-sm'
                                : 'text-muted-foreground hover:text-foreground hover:bg-background/80'
                            }
                        `}
                    >
                        <span>{tab.icon}</span>
                        <span className="hidden sm:inline">{tab.label}</span>
                    </Link>
                )
            })}
        </nav>
    )
}
