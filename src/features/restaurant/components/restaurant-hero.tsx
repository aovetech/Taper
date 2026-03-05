'use client'

/**
 * Restaurant Hero Component
 * 
 * Instagram-style hero section with video/image background
 * Displays restaurant info with floating badges
 */

import { CheckCircle2, MapPin, Phone, Star } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

interface RestaurantHeroProps {
    name: string
    description: string | null
    address: string
    phone: string
    imageUrl: string | null
    coverVideoUrl: string | null
    isVerified: boolean
    categories: string[]
}

export function RestaurantHero({
    name,
    description,
    address,
    phone,
    imageUrl,
    coverVideoUrl,
    isVerified,
    categories
}: RestaurantHeroProps) {
    return (
        <div className="relative h-[60vh] min-h-[500px] w-full overflow-hidden">
            {/* Background Media */}
            {coverVideoUrl ? (
                <video
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="absolute inset-0 w-full h-full object-cover"
                >
                    <source src={coverVideoUrl} type="video/mp4" />
                </video>
            ) : imageUrl ? (
                <img
                    src={imageUrl}
                    alt={name}
                    className="absolute inset-0 w-full h-full object-cover"
                />
            ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-primary/5" />
            )}

            {/* Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />

            {/* Content */}
            <div className="absolute inset-0 flex flex-col justify-end">
                <div className="container mx-auto px-4 pb-12 md:pb-16">
                    <div className="max-w-4xl">
                        {/* Verified Badge */}
                        {isVerified && (
                            <div className="flex items-center gap-2 mb-4">
                                <div className="flex items-center gap-1.5 bg-blue-500 text-white px-3 py-1.5 rounded-full text-sm font-medium">
                                    <CheckCircle2 className="h-4 w-4" />
                                    <span>Verificado</span>
                                </div>
                                <div className="flex items-center gap-1 bg-white/20 backdrop-blur-sm text-white px-3 py-1.5 rounded-full text-sm">
                                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                                    <span className="font-medium">4.8</span>
                                </div>
                            </div>
                        )}

                        {/* Restaurant Name */}
                        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-3 drop-shadow-lg">
                            {name}
                        </h1>

                        {/* Description */}
                        {description && (
                            <p className="text-lg md:text-xl text-white/90 mb-4 max-w-2xl drop-shadow">
                                {description}
                            </p>
                        )}

                        {/* Categories */}
                        {categories && categories.length > 0 && (
                            <div className="flex flex-wrap gap-2 mb-4">
                                {categories.map((category) => (
                                    <Badge
                                        key={category}
                                        className="bg-white/20 backdrop-blur-sm text-white border-white/30 hover:bg-white/30"
                                    >
                                        {category}
                                    </Badge>
                                ))}
                            </div>
                        )}

                        {/* Location & Contact */}
                        <div className="flex flex-col sm:flex-row gap-3 sm:gap-6 text-white/90 text-sm md:text-base">
                            <div className="flex items-center gap-2">
                                <MapPin className="h-4 w-4 flex-shrink-0" />
                                <span className="drop-shadow">{address}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Phone className="h-4 w-4 flex-shrink-0" />
                                <span className="drop-shadow">{phone}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
