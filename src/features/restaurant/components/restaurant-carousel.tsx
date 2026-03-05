/**
 * Restaurant Carousel Component
 * 
 * Horizontal scroll section with a title, showing restaurant cards.
 * "Dumb" component: receives data, renders UI.
 */

import { RestaurantCard } from './restaurant-card'
import { RestaurantCardData } from '../restaurant-card.types'

interface RestaurantCarouselProps {
    title: string
    subtitle?: string
    restaurants: RestaurantCardData[]
}

export function RestaurantCarousel({ title, subtitle, restaurants }: RestaurantCarouselProps) {
    if (restaurants.length === 0) return null

    return (
        <section className="py-4">
            {/* Section header */}
            <div className="px-4 md:px-6 mb-3">
                <h2 className="text-xl font-bold tracking-tight">{title}</h2>
                {subtitle && (
                    <p className="text-sm text-muted-foreground mt-0.5">{subtitle}</p>
                )}
            </div>

            {/* Horizontal scroll */}
            <div className="flex gap-4 overflow-x-auto scrollbar-hide snap-x-mandatory px-4 md:px-6 pb-2">
                {restaurants.map((restaurant) => (
                    <RestaurantCard
                        key={restaurant.id}
                        restaurant={restaurant}
                        variant="carousel"
                    />
                ))}
            </div>
        </section>
    )
}
