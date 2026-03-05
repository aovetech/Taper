import { auth, signOut } from '@/auth';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import {
    LayoutDashboard,
    ChefHat,
    Receipt,
    AlertTriangle,
    LifeBuoy,
} from 'lucide-react';
import { MobileSidebarToggle } from '@/components/layout/mobile-sidebar-toggle';

export default async function PartnerLayout({
    children,
}: {
    children: React.ReactNode;
}): Promise<React.ReactElement> {
    const session = await auth();

    if (!session?.user) {
        redirect('/login');
    }

    const isAdmin = session.user.role === 'ADMIN';
    const isRestaurant = session.user.role === 'RESTAURANT';

    if (!isAdmin && !isRestaurant) {
        redirect('/');
    }

    const navLinks = [
        { href: '/partner', label: 'Dashboard', icon: 'LayoutDashboard' as const },
        { href: '/partner/orders', label: 'Pedidos en Vivo', icon: 'ChefHat' as const },
        { href: '/partner/history', label: 'Historial y Facturas', icon: 'Receipt' as const, separator: true },
        { href: '/partner/claims', label: 'Reclamaciones', icon: 'AlertTriangle' as const },
        { href: '/partner/support', label: 'Soporte Táper', icon: 'LifeBuoy' as const },
    ];

    const iconMap = { LayoutDashboard, ChefHat, Receipt, AlertTriangle, LifeBuoy };

    return (
        <div className="flex min-h-screen flex-col md:flex-row">
            {/* Desktop Sidebar */}
            <aside className="hidden md:flex w-56 bg-slate-900 text-white p-5 flex-col flex-shrink-0">
                <div className="mb-6">
                    <Link href="/partner" className="block">
                        <h1 className="text-xl font-bold">🏪 Mi Negocio</h1>
                    </Link>
                    <p className="text-xs text-slate-400 mt-1 capitalize">
                        {session.user.role.toLowerCase()}
                    </p>
                </div>

                <nav className="flex-1 space-y-0.5">
                    {navLinks.map(({ href, label, icon, separator }) => {
                        const Icon = iconMap[icon];
                        return (
                            <div key={href}>
                                {separator && <div className="my-2 border-t border-slate-700" />}
                                <Link
                                    href={href}
                                    className="flex items-center gap-3 py-2.5 px-3 rounded-lg hover:bg-slate-800 transition-colors text-sm"
                                >
                                    <Icon className="h-4 w-4" />
                                    {label}
                                </Link>
                            </div>
                        );
                    })}
                </nav>
            </aside>

            {/* Mobile Header + Collapsible Nav */}
            <div className="md:hidden bg-slate-900 text-white relative">
                <div className="flex items-center justify-between p-4">
                    <Link href="/partner" className="block">
                        <h1 className="text-lg font-bold">🏪 Mi Negocio</h1>
                    </Link>
                    <MobileSidebarToggle>
                        <nav className="px-4 pb-4 space-y-0.5">
                            {navLinks.map(({ href, label, icon }) => {
                                const Icon = iconMap[icon];
                                return (
                                    <Link
                                        key={href}
                                        href={href}
                                        className="flex items-center gap-3 py-2.5 px-3 rounded-lg hover:bg-slate-800 transition-colors text-sm"
                                    >
                                        <Icon className="h-4 w-4" />
                                        {label}
                                    </Link>
                                );
                            })}
                        </nav>
                    </MobileSidebarToggle>
                </div>
            </div>

            <main className="flex-1 flex flex-col md:h-screen md:overflow-hidden bg-gray-50 dark:bg-gray-950">
                {/* Top Navigation Bar */}
                <header className="flex justify-end items-center px-4 py-3 md:px-10 md:py-4 bg-white dark:bg-gray-900 border-b dark:border-gray-200 shadow-sm z-10">
                    <div className="flex items-center gap-3 md:gap-4">
                        <span className="text-sm text-gray-500 truncate max-w-[120px] sm:max-w-xs">{session.user.email}</span>
                        <form
                            action={async () => {
                                'use server';
                                await signOut();
                            }}
                        >
                            <button className="bg-red-50 hover:bg-red-100 text-red-600 font-medium py-1.5 px-3 md:px-4 rounded-lg transition-colors border border-red-200 text-sm">
                                Cerrar Sesión
                            </button>
                        </form>
                    </div>
                </header>

                {/* Page Content */}
                <div className="flex-1 overflow-y-auto p-4 md:p-10">
                    {children}
                </div>
            </main>
        </div>
    );
}
