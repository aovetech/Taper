/**
 * Promo Banners Component — Horizontal Carousel
 * 
 * Static promotional cards with gradients and copy.
 * "Dumb" component: no data fetching, pure UI.
 * 
 * Now with clickable Links to filtered views.
 */

import { Truck, Flame, Sparkles } from 'lucide-react'
import { type LucideIcon } from 'lucide-react'
import Link from 'next/link'

interface PromoBanner {
    id: string
    title: string
    subtitle: string
    gradient: string
    icon: LucideIcon
    accentColor: string
    href: string // URL to navigate to
}

const PROMO_BANNERS: PromoBanner[] = [
    {
        id: 'free-delivery',
        title: 'Envío Gratis',
        subtitle: 'En tu primer pedido con código TAPER1',
        gradient: 'from-amber-400 via-yellow-500 to-amber-600',
        icon: Truck,
        accentColor: 'text-amber-100',
        href: '/restaurants?filter=free-delivery',
    },
    {
        id: 'trending',
        title: 'Lo más pedido 🔥',
        subtitle: 'Descubre los favoritos de tu barrio',
        gradient: 'from-orange-500 via-red-500 to-pink-600',
        icon: Flame,
        accentColor: 'text-orange-100',
        href: '/restaurants?sort=popular',
    },
    {
        id: 'new',
        title: 'Nuevos en Táper',
        subtitle: 'Restaurantes recién llegados a la plataforma',
        gradient: 'from-violet-500 via-purple-600 to-indigo-700',
        icon: Sparkles,
        accentColor: 'text-violet-100',
        href: '/restaurants?sort=new',
    },
]

export function PromoBanners() {
    return (
        <section className="py-2">
            <div className="flex gap-4 overflow-x-auto scrollbar-hide snap-x-mandatory px-4 md:px-6">
                {PROMO_BANNERS.map((banner) => {
                    const Icon = banner.icon
                    return (
                        <Link
                            key={banner.id}
                            href={banner.href}
                            className={`
                                relative flex-shrink-0 snap-start
                                w-[82vw] sm:w-[60vw] md:w-[38vw] lg:w-[30vw]
                                h-36 md:h-40
                                rounded-2xl overflow-hidden
                                bg-gradient-to-br ${banner.gradient}
                                cursor-pointer
                                transition-all duration-300 ease-out
                                hover:scale-[1.02] hover:shadow-xl hover:shadow-black/15
                                group
                            `}
                        >
                            {/* Decorative circle */}
                            <div className="absolute -right-6 -bottom-6 w-32 h-32 rounded-full bg-white/10 group-hover:bg-white/15 transition-colors duration-300" />
                            <div className="absolute -right-2 -top-4 w-20 h-20 rounded-full bg-white/5" />

                            {/* Content */}
                            <div className="relative z-10 flex flex-col justify-between h-full p-5">
                                <div>
                                    <h3 className="text-white font-bold text-lg md:text-xl leading-tight">
                                        {banner.title}
                                    </h3>
                                    <p className={`${banner.accentColor} text-sm mt-1 max-w-[70%] leading-snug`}>
                                        {banner.subtitle}
                                    </p>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <span className="text-white/90 text-xs font-semibold">Ver más</span>
                                    <span className="text-white/90 text-xs group-hover:translate-x-1 transition-transform duration-200">→</span>
                                </div>
                            </div>

                            {/* Icon */}
                            <div className="absolute right-5 top-1/2 -translate-y-1/2 opacity-20 group-hover:opacity-30 transition-opacity duration-300">
                                <Icon className="w-16 h-16 text-white" strokeWidth={1.5} />
                            </div>
                        </Link>
                    )
                })}
            </div>
        </section>
    )
}
