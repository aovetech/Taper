import { getRestaurantsByLocation } from '@/features/restaurant/restaurant.service'
import { enrichRestaurantsForDisplay } from '@/features/restaurant/restaurant-card.types'
import { CategoryFilter } from '@/features/restaurant/components/category-filter'
import { PromoBanners } from '@/features/restaurant/components/promo-banners'
import { RestaurantCarousel } from '@/features/restaurant/components/restaurant-carousel'
import { RestaurantCard } from '@/features/restaurant/components/restaurant-card'
import { HomePageClient } from './HomePageClient'
import { auth } from '@/auth'
import Link from 'next/link'
import { MapPin, Store, ShoppingBag, Bike, Utensils, Coffee } from 'lucide-react'
import { DEFAULT_MAP_CENTER, DEFAULT_SEARCH_RADIUS_KM } from '@/features/client/client.constants'

/**
 * Home Page — Premium Delivery App Landing
 * 
 * Server Component: full delivery app experience.
 * Shows category filter, promos, and restaurant carousels.
 * 
 * Coordinates are received via URL search params from the HomePageClient bridge.
 */

export const dynamic = 'force-dynamic';

interface HomePageProps {
    searchParams: { category?: string; lat?: string; lng?: string }
}

export default async function HomePage({ searchParams }: HomePageProps) {
    const session = await auth()
    const category = searchParams.category

    // Parse coordinates from URL params (injected by HomePageClient) or use defaults
    const lat = searchParams.lat ? parseFloat(searchParams.lat) : DEFAULT_MAP_CENTER.lat
    const lng = searchParams.lng ? parseFloat(searchParams.lng) : DEFAULT_MAP_CENTER.lng
    const isUsingDefaultLocation = !searchParams.lat || !searchParams.lng

    const rawRestaurants = await getRestaurantsByLocation(lat, lng, DEFAULT_SEARCH_RADIUS_KM, category)
    const restaurants = enrichRestaurantsForDisplay(rawRestaurants)

    // Derived lists for carousels
    // 1. Featured: First 6 (simulating curated list)
    const featured = restaurants.slice(0, Math.min(6, restaurants.length))

    // 2. Near You: First 8 reversed (simulating diverse proximity)
    const nearYou = restaurants.slice(0, Math.min(8, restaurants.length)).reverse()

    // 3. Newest: Sort by createdAt desc (real "New on Táper")
    const newest = [...restaurants].sort((a, b) => {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    }).slice(0, 8)

    // Check if we are filtering
    const isFiltering = category && category !== 'all'

    return (
        <div className="min-h-screen bg-background">
            {/* Client Bridge — Captures geolocation and injects into URL */}
            <HomePageClient />
            {/* Hero Section */}
            <section className="relative overflow-hidden bg-accent/40 dark:bg-accent/5">
                <div className="container mx-auto px-4 py-8 md:py-12">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center relative">
                        <div className="max-w-2xl z-10">
                            {session?.user ? (
                                <p className="text-sm font-medium text-primary mb-1.5">
                                    👋 Hola, {session.user.name || session.user.email}
                                </p>
                            ) : null}
                            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight leading-tight">
                                Lo que quieras, cuando quieras,
                                <br />
                                <span className="text-primary italic">como en casa.</span>
                            </h1>
                            <div className="flex items-center gap-2 mt-3 text-muted-foreground">
                                <MapPin className="h-4 w-4 text-primary" />
                                <span className="text-sm font-medium">
                                    {isUsingDefaultLocation ? 'Bailén, Jaén' : 'Tu ubicación'}
                                </span>
                                <span className="text-xs text-muted-foreground/60">·</span>
                                <span className="text-xs text-muted-foreground/80">Radio {DEFAULT_SEARCH_RADIUS_KM} km</span>
                            </div>
                        </div>

                        {/* Right side floating elements - Modern visual balance */}
                        <div className="hidden lg:flex justify-end items-center relative h-64 pr-8 z-10">
                            {/* Decorative background glow */}
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-primary/20 rounded-full blur-3xl mix-blend-multiply opacity-60"></div>

                            <div className="relative w-64 h-64">
                                {/* Center badge */}
                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 bg-white dark:bg-gray-900 border-4 border-accent p-6 rounded-full flex flex-col items-center justify-center h-40 w-40 -rotate-3 shadow-xl hover:rotate-0 hover:scale-105 transition-all duration-300">
                                    <MapPin className="h-10 w-10 text-primary mb-1" />
                                    <span className="text-base font-extrabold text-foreground italic uppercase tracking-wider">Bailén</span>
                                </div>

                                {/* Floating icon top right */}
                                <div className="absolute top-0 right-2 z-30 bg-primary text-primary-foreground p-4 rounded-2xl shadow-xl rotate-12 hover:rotate-6 hover:-translate-y-1 transition-all duration-300">
                                    <Store className="h-7 w-7" />
                                </div>

                                {/* Floating icon bottom left */}
                                <div className="absolute bottom-2 left-0 z-30 bg-white dark:bg-gray-800 text-primary p-4 rounded-2xl shadow-xl -rotate-12 hover:-rotate-6 hover:-translate-y-1 transition-all duration-300">
                                    <ShoppingBag className="h-7 w-7" />
                                </div>

                                {/* Extra Decorative Mini Icons */}
                                <div className="absolute -top-4 left-10 z-10 text-primary/40 rotate-45 animate-pulse">
                                    <Utensils className="h-8 w-8" />
                                </div>

                                <div className="absolute top-1/2 -right-10 z-10 text-primary/40 -rotate-12 animate-bounce flex">
                                    <Bike className="h-10 w-10" />
                                </div>

                                <div className="absolute -bottom-8 right-16 z-10 text-accent-foreground/50 text-amber-500/40 rotate-12">
                                    <Coffee className="h-6 w-6" />
                                </div>

                                {/* Small dots */}
                                <div className="absolute top-1/4 -left-8 w-3 h-3 rounded-full bg-primary/50"></div>
                                <div className="absolute bottom-1/4 -right-4 w-4 h-4 rounded-full bg-accent"></div>
                                <div className="absolute -top-2 right-1/4 w-2 h-2 rounded-full bg-primary"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Category Filter */}
            <div className="sticky top-16 z-30">
                <CategoryFilter />
            </div>

            {/* Promo Banners - hide if filtering */}
            {!isFiltering && (
                <div className="mt-4">
                    <PromoBanners />
                </div>
            )}

            {/* Restaurant Sections */}
            {restaurants.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-24 px-4">
                    <div className="text-6xl mb-4">🍽️</div>
                    <h2 className="text-xl font-bold mb-2">Sin restaurantes activos</h2>
                    <p className="text-muted-foreground text-center max-w-md">
                        {isFiltering
                            ? `No hay restaurantes en la categoría "${category}".`
                            : "No hay restaurantes activos cerca de tu ubicación todavía."}
                    </p>
                    {isFiltering && (
                        <Link href="/" className="mt-4 text-primary font-medium hover:underline">
                            Ver todos
                        </Link>
                    )}
                </div>
            ) : (
                <div className="pb-12">
                    {/* Only show carousels if NOT filtering (or if we want to show filtered results in grid only) */}

                    {!isFiltering ? (
                        <>
                            {featured.length >= 2 && (
                                <RestaurantCarousel
                                    title="🔥 Destacados en Táper"
                                    subtitle="Los favoritos de tu zona"
                                    restaurants={featured}
                                />
                            )}

                            {newest.length >= 1 && (
                                <RestaurantCarousel
                                    title="✨ Nuevos en Táper"
                                    subtitle="Recién llegados a la plataforma"
                                    restaurants={newest}
                                />
                            )}

                            {nearYou.length >= 2 && (
                                <RestaurantCarousel
                                    title="📍 Cerca de ti"
                                    subtitle="A pocos minutos de distancia"
                                    restaurants={nearYou}
                                />
                            )}
                        </>
                    ) : null}

                    {/* Full Grid */}
                    <section className="px-4 md:px-6 pt-6 container mx-auto">
                        <div className="flex items-center justify-between mb-4">
                            <div>
                                <h2 className="text-xl font-bold tracking-tight">
                                    Restaurantes
                                </h2>
                                <p className="text-sm text-muted-foreground">
                                    {restaurants.length} disponible{restaurants.length !== 1 ? 's' : ''} en tu zona
                                </p>
                            </div>
                            <Link
                                href="/restaurants"
                                className="text-sm font-semibold text-primary hover:text-primary/80 transition-colors"
                            >
                                Ver lista completa →
                            </Link>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                            {restaurants.map((restaurant) => (
                                <RestaurantCard
                                    key={restaurant.id}
                                    restaurant={restaurant}
                                    variant="grid"
                                />
                            ))}
                        </div>
                    </section>
                </div>
            )}
        </div>
    )
}
