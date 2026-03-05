'use client'

/**
 * Uber Eats-Style Product Card
 * 
 * Visual card with 4:3 image, floating quick-add button,
 * and hover scale effect. Connected to existing cart system.
 */

import { AddToCartButton } from '@/features/cart/components/add-to-cart-button'

interface UberProductCardProps {
    id: string
    name: string
    description: string | null
    price: number
    imageUrl: string | null
    discountPrice?: number
    isBundle?: boolean
}

export function UberProductCard({
    id,
    name,
    description,
    price,
    imageUrl,
    discountPrice,
    isBundle
}: UberProductCardProps) {
    const hasDiscount = discountPrice !== undefined && discountPrice !== null && discountPrice < price
    const currentPrice = hasDiscount ? discountPrice : price

    return (
        <div className="group relative">
            {/* Image Container */}
            <div className="aspect-[4/3] relative rounded-xl overflow-hidden bg-muted mb-3">
                {imageUrl ? (
                    <img
                        src={imageUrl}
                        alt={name}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-muted to-muted/50">
                        <span className="text-5xl opacity-40">🍽️</span>
                    </div>
                )}

                {/* Badges */}
                <div className="absolute top-2 left-2 flex flex-col gap-1">
                    {isBundle && (
                        <span className="bg-blue-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">
                            Pack
                        </span>
                    )}
                    {hasDiscount && (
                        <span className="bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">
                            Oferta
                        </span>
                    )}
                </div>

                {/* Floating Quick Add Button */}
                <div className="absolute bottom-2 right-2">
                    <AddToCartButton productId={id} variant="floating" />
                </div>
            </div>

            {/* Text Content */}
            <div className="space-y-1">
                <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-[15px] leading-tight line-clamp-2">
                        {name}
                    </h3>
                    <div className="flex flex-col items-end">
                        <span className={`font-bold text-[15px] whitespace-nowrap shrink-0 ${hasDiscount ? 'text-red-600' : 'text-primary'}`}>
                            {currentPrice.toFixed(2)}€
                        </span>
                        {hasDiscount && (
                            <span className="text-[11px] text-muted-foreground line-through">
                                {price.toFixed(2)}€
                            </span>
                        )}
                    </div>
                </div>

                {description && (
                    <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                        {description}
                    </p>
                )}
            </div>
        </div>
    )
}
