/**
 * Restaurant Card Component — Premium Delivery App Style
 * 
 * "Dumb" component: receives data, renders UI only.
 * Uses 16:9 images, minimal badges, and simulated delivery info.
 */

import Link from 'next/link'
import { Star, Clock, Bike } from 'lucide-react'
import { RestaurantCardData } from '../restaurant-card.types'
import { formatDistance } from '../utils/format-distance'

interface RestaurantCardProps {
    restaurant: RestaurantCardData
    /** Optional: render as a fixed-width carousel item */
    variant?: 'grid' | 'carousel'
}

export function RestaurantCard({ restaurant, variant = 'grid' }: RestaurantCardProps) {
    const { deliveryMeta } = restaurant
    const fallbackImage = 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=80'

    return (
        <Link
            href={`/restaurants/${restaurant.slug}`}
            className={`
                group block rounded-2xl overflow-hidden
                transition-all duration-300 ease-out
                hover:shadow-xl hover:shadow-black/8
                hover:-translate-y-1
                ${variant === 'carousel'
                    ? 'w-[78vw] sm:w-[55vw] md:w-[38vw] lg:w-[28vw] flex-shrink-0 snap-start'
                    : 'w-full'
                }
            `}
        >
            {/* Image Container — 16:9 */}
            <div className="relative aspect-video overflow-hidden rounded-2xl bg-muted">
                <img
                    src={restaurant.imageUrl || fallbackImage}
                    alt={restaurant.name}
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    loading="lazy"
                />

                {/* Gradient overlay for badges */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                {/* Delivery fee floating badge */}
                {deliveryMeta.deliveryFee === 'Gratis' && (
                    <div className="absolute top-3 left-3 bg-primary text-primary-foreground text-xs font-bold px-2.5 py-1 rounded-full shadow-lg">
                        Envío Gratis
                    </div>
                )}

                {/* Verified badge */}
                {restaurant.isVerified && (
                    <div className="absolute top-3 right-3 bg-blue-500 text-white text-xs font-bold px-2 py-1 rounded-full shadow-lg flex items-center gap-1">
                        ✓ Verificado
                    </div>
                )}
            </div>

            {/* Content */}
            <div className="px-1 pt-3 pb-1">
                {/* Row 1: Name + Rating */}
                <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-base leading-tight line-clamp-1 group-hover:text-primary transition-colors">
                        {restaurant.name}
                    </h3>
                    {deliveryMeta.rating && (
                        <span className="flex items-center gap-1 bg-secondary text-secondary-foreground text-xs font-semibold px-2 py-0.5 rounded-md flex-shrink-0">
                            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                            {deliveryMeta.rating.toFixed(1)}
                        </span>
                    )}
                </div>

                {/* Row 2: Delivery info */}
                <div className="flex items-center gap-3 mt-1.5 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                        <Bike className="h-3.5 w-3.5" />
                        {deliveryMeta.deliveryFee === 'Gratis' ? 'Envío Gratis' : `Envío ${deliveryMeta.deliveryFee}`}
                    </span>
                    <span className="text-border">•</span>
                    <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {deliveryMeta.estimatedTime}
                    </span>
                    <span className="text-border">•</span>
                    <span>{formatDistance(restaurant.distanceInKm)}</span>
                </div>
            </div>
        </Link>
    )
}
