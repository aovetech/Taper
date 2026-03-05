'use client'

/**
 * Category Filter Component — Compact Premium Style
 * 
 * Horizontal scrollable category filter bar with:
 * - Compact circular icons (fits more on mobile)
 * - Smooth snap scrolling
 * - Active state with primary accent
 * - Special action categories support
 * 
 * "Dumb" component with URL-based state management.
 */

import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import { cn } from '@/lib/utils'
import { RESTAURANT_CATEGORIES } from '../restaurant.constants'

export function CategoryFilter() {
    const router = useRouter()
    const pathname = usePathname()
    const searchParams = useSearchParams()

    const activeCategory = searchParams.get('category') || 'all'

    const handleCategoryClick = (category: typeof RESTAURANT_CATEGORIES[number]): void => {
        // Handle special action categories (e.g., "Compra Personalizada")
        if (category.isSpecialAction) {
            router.push('/courier/request')
            return
        }

        // Handle normal filtering categories
        const params = new URLSearchParams(searchParams.toString())

        if (category.id === 'all') {
            params.delete('category')
        } else {
            params.set('category', category.id)
        }

        // Update URL without page reload
        router.push(`${pathname}?${params.toString()}`, { scroll: false })
    }

    return (
        <div className="bg-accent/40 dark:bg-accent/5 backdrop-blur-xl border-b border-border/50">
            <div className="container mx-auto px-4 py-3">
                <div className="flex gap-3 overflow-x-auto scrollbar-hide snap-x-mandatory py-1.5 px-1">
                    {RESTAURANT_CATEGORIES.map((category) => {
                        const isActive = activeCategory === category.id
                        const Icon = category.icon

                        return (
                            <button
                                key={category.id}
                                onClick={() => handleCategoryClick(category)}
                                className={cn(
                                    'flex flex-col items-center gap-1.5 min-w-fit snap-start transition-all duration-200',
                                    'focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 rounded-xl px-1'
                                )}
                            >
                                <div
                                    className={cn(
                                        'h-12 w-12 rounded-full flex items-center justify-center transition-all duration-200',
                                        isActive
                                            ? 'bg-primary text-primary-foreground shadow-md shadow-primary/25 scale-105'
                                            : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 hover:scale-105'
                                    )}
                                >
                                    <Icon className="h-5 w-5" />
                                </div>
                                <span
                                    className={cn(
                                        'text-[11px] font-medium transition-colors whitespace-nowrap',
                                        isActive ? 'text-primary font-semibold' : 'text-gray-600 dark:text-gray-400 font-medium'
                                    )}
                                >
                                    {category.label}
                                </span>
                            </button>
                        )
                    })}
                </div>
            </div>
        </div>
    )
}
