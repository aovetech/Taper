'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const navItems = [
    { href: '/rider/dashboard', icon: 'home', label: 'Inicio' },
    { href: '/rider/history', icon: 'history', label: 'Historial' },
    { href: '/rider/profile', icon: 'person', label: 'Perfil' },
]

export default function RiderBottomNav() {
    const pathname = usePathname()

    return (
        <nav
            className="fixed bottom-0 left-0 right-0 z-50 backdrop-blur-md pb-6 pt-3 px-6 transition-colors duration-300"
            style={{
                backgroundColor: 'var(--rider-nav-bg)',
                borderTop: '1px solid var(--rider-border-hover)',
            }}
        >
            <div className="max-w-md mx-auto flex justify-between items-center">
                {navItems.map((item) => {
                    const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className="flex flex-col items-center gap-1 transition-colors"
                            style={{
                                color: isActive ? 'var(--rider-accent)' : 'var(--rider-text-muted)',
                            }}
                        >
                            <span className="material-icons text-2xl">{item.icon}</span>
                            <span className="text-[10px] font-medium">{item.label}</span>
                        </Link>
                    )
                })}
            </div>
        </nav>
    )
}
