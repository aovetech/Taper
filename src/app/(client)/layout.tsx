import Image from 'next/image'
import { CartSheet } from '@/features/cart/components/cart-sheet'
import { getCart } from '@/features/cart/cart.service'
import Link from 'next/link'
import { auth } from '@/auth'
import { LogoutButton } from '@/components/auth/logout-button'

export default async function ClientLayout({
    children,
}: {
    children: React.ReactNode
}): Promise<React.ReactElement> {
    const cart = await getCart();
    const session = await auth();

    return (
        <>
            {/* Premium Navigation Bar */}
            <nav className="sticky top-0 z-40 w-full border-b border-primary-foreground/10 bg-primary/95 backdrop-blur-xl">
                <div className="container flex h-16 items-center justify-between px-4">
                    {/* Logo */}
                    <Link
                        href="/"
                        className="flex items-center group"
                    >
                        <Image
                            src="/logo.svg"
                            alt="Táper Logo"
                            width={110}
                            height={40}
                            className="object-contain transition-transform group-hover:scale-105 drop-shadow-sm"
                            priority
                        />
                    </Link>

                    {/* Right side actions */}
                    <div className="flex items-center gap-3">
                        {session?.user ? (() => {
                            const role = session.user.role || 'CLIENT';
                            const href = role === 'CLIENT'
                                ? '/account/orders'
                                : role === 'RIDER'
                                    ? '/rider/dashboard'
                                    : role === 'RESTAURANT'
                                        ? '/partner'
                                        : '/admin';
                            const label = role === 'ADMIN'
                                ? '⚙️ Admin'
                                : role === 'RESTAURANT'
                                    ? '🏪 Mi Negocio'
                                    : '👤 Mi Cuenta';
                            return (
                                <div className="flex items-center gap-2">
                                    <Link
                                        href={href}
                                        className="text-sm font-medium text-primary-foreground hover:bg-primary-foreground hover:text-primary bg-transparent border-2 border-primary-foreground px-3 py-1.5 rounded-lg flex items-center gap-2 shadow-sm transition-all"
                                    >
                                        {label}
                                    </Link>
                                    <div className="w-px h-4 bg-primary-foreground/20 mx-1" />
                                    <LogoutButton />
                                </div>
                            );
                        })() : (
                            <Link
                                href="/login"
                                className="text-sm font-semibold bg-transparent text-primary-foreground border-2 border-primary-foreground hover:bg-primary-foreground hover:text-primary shadow-sm transition-all px-4 py-2 rounded-lg"
                            >
                                Iniciar Sesión
                            </Link>
                        )}
                        <CartSheet cart={cart} />
                    </div>
                </div>
            </nav>

            {/* Page content */}
            {children}

            {/* Footer */}
            <footer className="border-t border-border/40 bg-background/95">
                <div className="container mx-auto px-4 py-8">
                    <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                        <div className="flex items-center gap-2 opacity-80">
                            <Image
                                src="/logo.svg"
                                alt="Táper"
                                width={60}
                                height={22}
                                className="object-contain drop-shadow-sm grayscale contrast-200 brightness-0 dark:invert transition-all hover:grayscale-0 hover:brightness-100 hover:contrast-100 dark:hover:invert-0"
                            />
                            <span className="text-xs text-muted-foreground ml-1">© {new Date().getFullYear()}</span>
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Lo que quieras, cuando quieras, como en casa · Bailén
                        </p>
                    </div>
                </div>
            </footer>
        </>
    )
}
