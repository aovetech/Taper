import { getRestaurantsByLocation } from '@/features/restaurant/restaurant.service'
import { enrichRestaurantsForDisplay } from '@/features/restaurant/restaurant-card.types'
import { CategoryFilter } from '@/features/restaurant/components/category-filter'
import { PromoBanners } from '@/features/restaurant/components/promo-banners'
import { RestaurantCarousel } from '@/features/restaurant/components/restaurant-carousel'
import { RestaurantCard } from '@/features/restaurant/components/restaurant-card'
import { DEFAULT_MAP_CENTER, DEFAULT_SEARCH_RADIUS_KM } from '@/features/client/client.constants'

/**
 * Restaurants Directory — Premium Delivery App Layout
 * 
 * Server Component: fetches data and renders the directory.
 * Layout: CategoryFilter → PromoBanners → Carousels → Full Grid
 * Only ACTIVE restaurants are returned by the service (gatekeeping).
 */

export const dynamic = 'force-dynamic';

interface RestaurantsPageProps {
    searchParams: {
        category?: string
        sort?: string
        filter?: string
        lat?: string
        lng?: string
    }
}

export default async function RestaurantsPage({ searchParams }: RestaurantsPageProps) {
    const { category, sort, filter } = searchParams

    // Parse coordinates from URL params or use defaults
    const lat = searchParams.lat ? parseFloat(searchParams.lat) : DEFAULT_MAP_CENTER.lat
    const lng = searchParams.lng ? parseFloat(searchParams.lng) : DEFAULT_MAP_CENTER.lng

    const rawRestaurants = await getRestaurantsByLocation(lat, lng, DEFAULT_SEARCH_RADIUS_KM, category)

    // Enrich with simulated delivery metadata (pure function, no DB calls)
    let restaurants = enrichRestaurantsForDisplay(rawRestaurants)

    // --- Client-side simulated filtering/sorting (MVP) ---

    // 1. Filter Logic
    if (filter === 'free-delivery') {
        restaurants = restaurants.filter(r => r.deliveryMeta.deliveryFee === 'Gratis')
    }

    // 2. Sort Logic
    if (sort === 'new') {
        restaurants.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    } else if (sort === 'popular') {
        // Sort by simulated rating
        restaurants.sort((a, b) => (b.deliveryMeta.rating || 0) - (a.deliveryMeta.rating || 0))
    }

    // Split restaurants for different sections
    const featured = restaurants.slice(0, Math.min(6, restaurants.length))
    const nearYou = restaurants.slice(0, Math.min(8, restaurants.length)).reverse()
    const isFiltering = (category && category !== 'all') || !!sort || !!filter

    return (
        <div className="min-h-screen bg-background">
            {/* Sticky Category Filter */}
            <div className="sticky top-16 z-30">
                <CategoryFilter />
            </div>

            {/* Promo Banners (only on pure browse view) */}
            {!isFiltering && (
                <div className="mt-4">
                    <PromoBanners />
                </div>
            )}

            {/* Active Filter Indicators */}
            {isFiltering && (
                <div className="px-4 md:px-6 pt-5 pb-1 flex flex-wrap gap-2">
                    {category && category !== 'all' && (
                        <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-medium">
                            Categoría: {category}
                        </span>
                    )}
                    {sort === 'new' && (
                        <span className="bg-violet-100 text-violet-700 px-3 py-1 rounded-full text-sm font-medium">
                            ✨ Nuevos
                        </span>
                    )}
                    {sort === 'popular' && (
                        <span className="bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-sm font-medium">
                            🔥 Populares
                        </span>
                    )}
                    {filter === 'free-delivery' && (
                        <span className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-sm font-medium">
                            🚚 Envío Gratis
                        </span>
                    )}
                </div>
            )}

            {/* Content */}
            {restaurants.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-24 px-4 container mx-auto text-center">
                    <div className="text-6xl mb-4">🍽️</div>
                    <h2 className="text-xl font-bold mb-2">No hay resultados</h2>
                    <p className="text-muted-foreground text-center max-w-md">
                        No se encontraron restaurantes con los filtros seleccionados.
                    </p>
                </div>
            ) : (
                <div className="pb-12">
                    {/* Carousel Sections (only on unfiltered or with enough results) */}
                    {!isFiltering && featured.length >= 3 && (
                        <>
                            <RestaurantCarousel
                                title="🔥 Destacados en Táper"
                                subtitle="Los favoritos de tu zona"
                                restaurants={featured}
                            />

                            {nearYou.length >= 3 && (
                                <RestaurantCarousel
                                    title="📍 Cerca de ti"
                                    subtitle="A pocos minutos de distancia"
                                    restaurants={nearYou}
                                />
                            )}
                        </>
                    )}

                    {/* Full Grid — "Todos los restaurantes" */}
                    <section className="px-4 md:px-6 pt-6 container mx-auto">
                        <h2 className="text-xl font-bold tracking-tight mb-1">
                            {isFiltering ? 'Resultados' : 'Todos los restaurantes'}
                        </h2>
                        <p className="text-sm text-muted-foreground mb-4">
                            {restaurants.length} restaurante{restaurants.length !== 1 ? 's' : ''} disponible{restaurants.length !== 1 ? 's' : ''}
                        </p>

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
