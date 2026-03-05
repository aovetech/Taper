'use client'

/**
 * Sidebar Navigation Component
 * 
 * Desktop: Clean text links with left border indicator
 * Mobile: Horizontal scrollable text links with bottom border indicator
 */

import { useEffect, useState, useRef } from 'react'
import { cn } from '@/lib/utils'
import { toId } from '@/features/restaurant/utils/category-utils'

interface SidebarNavProps {
    categories: string[]
    mode?: 'desktop' | 'mobile'
}

export function SidebarNav({ categories, mode }: SidebarNavProps) {
    const [activeId, setActiveId] = useState<string>(categories[0] ? toId(categories[0]) : '')
    const navRef = useRef<HTMLDivElement>(null)
    const activeBtnRef = useRef<HTMLAnchorElement>(null)

    // Scroll-spy: track which section is currently in view
    const isManualScroll = useRef(false)

    useEffect(() => {
        if (categories.length === 0) return

        const observer = new IntersectionObserver(
            (entries) => {
                if (isManualScroll.current) return

                const visible = entries
                    .filter(e => e.isIntersecting)
                    .sort((a, b) => b.intersectionRatio - a.intersectionRatio)

                if (visible.length > 0) {
                    const id = visible[0].target.getAttribute('id')
                    if (id) {
                        setActiveId(id)
                    }
                }
            },
            {
                // Root margin calculated to trigger update when section is near top
                // -80px compensates for header height approximately
                rootMargin: '-80px 0px -60% 0px',
                threshold: 0
            }
        )

        categories.forEach(cat => {
            const el = document.getElementById(toId(cat))
            if (el) observer.observe(el)
        })

        return () => observer.disconnect()
    }, [categories])

    // Auto-scroll mobile nav to keep active item visible
    useEffect(() => {
        if (activeBtnRef.current && navRef.current) {
            const btn = activeBtnRef.current
            const nav = navRef.current
            const scrollLeft = btn.offsetLeft - nav.offsetWidth / 2 + btn.offsetWidth / 2
            nav.scrollTo({ left: scrollLeft, behavior: 'smooth' })
        }
    }, [activeId])

    if (categories.length === 0) return null

    return (
        <>
            {/* Desktop: Sticky Sidebar - Clean List */}
            {(!mode || mode === 'desktop') && (
                <nav className={cn("hidden md:flex flex-col space-y-1", mode === 'desktop' && "flex")}>
                    {categories.map((category) => {
                        const slug = toId(category)
                        const isActive = activeId === slug
                        return (
                            <a
                                key={category}
                                href={`#${slug}`}
                                onClick={(e) => {
                                    e.preventDefault()
                                    // Manual smooth scroll with offset handling via CSS scroll-margin-top
                                    const el = document.getElementById(slug)
                                    if (el) {
                                        isManualScroll.current = true
                                        setActiveId(slug)
                                        el.scrollIntoView({ behavior: 'smooth' })
                                        // Update URL hash without jump
                                        window.history.pushState(null, '', `#${slug}`)

                                        // Reset manual scroll lock after animation
                                        setTimeout(() => {
                                            isManualScroll.current = false
                                        }, 1000)
                                    }
                                }}
                                className={cn(
                                    "w-full text-left px-4 py-2 text-sm transition-all duration-200 border-l-2 block",
                                    isActive
                                        ? "border-black font-bold text-black"
                                        : "border-transparent text-gray-500 hover:text-black hover:border-gray-200"
                                )}
                            >
                                {category}
                            </a>
                        )
                    })}
                </nav>
            )}

            {/* Mobile: Horizontal Sticky Bar - Clean Text */}
            {(!mode || mode === 'mobile') && (
                <div className={cn("md:hidden sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b", mode === 'mobile' && "block md:block sticky top-16")}>
                    <div
                        ref={navRef}
                        className="flex overflow-x-auto snap-x scrollbar-hide px-2"
                    >
                        {categories.map((category) => {
                            const slug = toId(category)
                            const isActive = activeId === slug
                            return (
                                <a
                                    key={category}
                                    href={`#${slug}`}
                                    ref={isActive ? activeBtnRef : undefined}
                                    onClick={(e) => {
                                        e.preventDefault()
                                        const el = document.getElementById(slug)
                                        if (el) {
                                            setActiveId(slug)
                                            el.scrollIntoView({ behavior: 'smooth' })
                                        }
                                    }}
                                    className={cn(
                                        "snap-start whitespace-nowrap px-4 py-3 text-sm transition-all duration-200 border-b-2 shrink-0 block",
                                        isActive
                                            ? "border-black font-bold text-black"
                                            : "border-transparent text-gray-500 font-medium"
                                    )}
                                >
                                    {category}
                                </a>
                            )
                        })}
                    </div>
                </div>
            )}
        </>
    )
}
