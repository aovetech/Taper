'use client'

/**
 * Visual Product Card Component
 * 
 * Premium product card with large image and floating Quick Add button
 */

import { Plus } from 'lucide-react'
import { AddToCartButton } from '@/features/cart/components/add-to-cart-button'

interface VisualProductCardProps {
    id: string
    name: string
    description: string | null
    price: number
    imageUrl: string | null
    discountPrice?: number
    isBundle?: boolean
}

export function VisualProductCard({
    id,
    name,
    description,
    price,
    imageUrl,
    discountPrice,
    isBundle
}: VisualProductCardProps) {
    const hasDiscount = discountPrice !== undefined && discountPrice !== null && discountPrice < price
    const currentPrice = hasDiscount ? discountPrice : price
    const discountPercent = hasDiscount ? Math.round(((price - discountPrice) / price) * 100) : 0

    return (
        <div className="group relative rounded-xl overflow-hidden border bg-card hover:shadow-xl transition-all duration-300 hover:scale-[1.02]">
            {/* Product Image - 60% height */}
            <div className="aspect-[4/3] relative overflow-hidden bg-muted">
                {imageUrl ? (
                    <img
                        src={imageUrl}
                        alt={name}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                        <span className="text-6xl">🍽️</span>
                    </div>
                )}

                {/* Badges */}
                <div className="absolute top-2 left-2 flex flex-col gap-1">
                    {isBundle && (
                        <span className="bg-blue-600 text-white text-xs font-bold px-2 py-1 rounded-full shadow-md">
                            📦 Pack
                        </span>
                    )}
                    {hasDiscount && (
                        <span className="bg-red-600 text-white text-xs font-bold px-2 py-1 rounded-full shadow-md">
                            -{discountPercent}%
                        </span>
                    )}
                </div>

                {/* Floating Quick Add Button - Desktop Only */}
                <div className="hidden md:block absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0">
                    <AddToCartButton productId={id} variant="floating" />
                </div>
            </div>

            {/* Product Info */}
            <div className="p-4">
                <div className="flex justify-between items-start mb-2">
                    <h3 className="font-semibold text-lg leading-tight flex-1 pr-2">
                        {name}
                    </h3>
                    <div className="flex flex-col items-end">
                        <span className={`font-bold text-xl whitespace-nowrap ${hasDiscount ? 'text-red-600' : 'text-primary'}`}>
                            {Number(currentPrice).toFixed(2)}€
                        </span>
                        {hasDiscount && (
                            <span className="text-sm text-muted-foreground line-through">
                                {Number(price).toFixed(2)}€
                            </span>
                        )}
                    </div>
                </div>

                {description && (
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                        {description}
                    </p>
                )}

                {/* Mobile Add Button - Always Visible */}
                <div className="md:hidden">
                    <AddToCartButton productId={id} />
                </div>
            </div>
        </div>
    )
}
