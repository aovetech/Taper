import { auth, signOut } from '@/auth';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import {
    LayoutDashboard,
    Store,
    Users,
    AlertTriangle,
} from 'lucide-react';
import { MobileSidebarToggle } from '@/components/layout/mobile-sidebar-toggle';

export default async function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}): Promise<React.ReactElement> {
    const session = await auth();

    if (!session?.user) {
        redirect('/login');
    }

    if (session.user.role !== 'ADMIN') {
        if (session.user.role === 'RESTAURANT') {
            redirect('/partner');
        }
        if (session.user.role === 'RIDER') {
            redirect('/rider/dashboard');
        }
        redirect('/');
    }

    const navLinks = [
        { href: '/admin', label: 'Dashboard', icon: 'LayoutDashboard' as const },
        { href: '/admin/restaurants', label: 'Restaurantes', icon: 'Store' as const },
        { href: '/admin/users', label: 'Usuarios', icon: 'Users' as const },
        { href: '/admin/incidents', label: 'Incidencias', icon: 'AlertTriangle' as const },
    ];

    const iconMap = { LayoutDashboard, Store, Users, AlertTriangle };

    return (
        <div className="flex min-h-screen flex-col md:flex-row">
            {/* Desktop Sidebar */}
            <aside className="hidden md:flex w-64 bg-gray-900 text-white p-6 flex-col flex-shrink-0">
                <div className="mb-8">
                    <Link href="/admin" className="block">
                        <h1 className="text-2xl font-bold">Táper Admin</h1>
                    </Link>
                    <p className="text-sm text-gray-400 mt-1">
                        SuperAdmin
                    </p>
                </div>

                <nav className="flex-1 space-y-1">
                    {navLinks.map(({ href, label, icon }) => {
                        const Icon = iconMap[icon];
                        return (
                            <Link
                                key={href}
                                href={href}
                                className="flex items-center gap-3 py-2 px-3 rounded hover:bg-gray-800 transition-colors"
                            >
                                <Icon className="h-4 w-4" />
                                {label}
                            </Link>
                        );
                    })}
                </nav>
            </aside>

            {/* Mobile Header + Collapsible Nav */}
            <div className="md:hidden bg-gray-900 text-white">
                <div className="flex items-center justify-between p-4">
                    <Link href="/admin" className="block">
                        <h1 className="text-lg font-bold">Táper Admin</h1>
                    </Link>
                    <MobileSidebarToggle>
                        <nav className="px-4 pb-4 space-y-1">
                            {navLinks.map(({ href, label, icon }) => {
                                const Icon = iconMap[icon];
                                return (
                                    <Link
                                        key={href}
                                        href={href}
                                        className="flex items-center gap-3 py-2 px-3 rounded hover:bg-gray-800 transition-colors text-sm"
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
                <header className="flex justify-end items-center px-4 py-3 md:px-12 md:py-4 bg-white dark:bg-gray-900 border-b dark:border-gray-200 shadow-sm z-10">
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
                <div className="flex-1 overflow-y-auto p-4 md:p-12">
                    {children}
                </div>
            </main>
        </div>
    );
}
