/**
 * HomePageClient — Client Bridge Component
 *
 * This 'use client' component bridges the browser's Geolocation API
 * with the Server Component page. It captures coordinates and injects
 * them into the URL as search params, triggering a server re-render
 * with the real location data.
 *
 * Following Vertical Slices: Client → URL params → Server Component → Service
 */

'use client'

import { useEffect, useRef } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useGeolocation } from '@/features/client/hooks/useGeolocation'
import { DEFAULT_MAP_CENTER } from '@/features/client/client.constants'

export function HomePageClient(): React.ReactElement | null {
    const router = useRouter()
    const searchParams = useSearchParams()
    const { coordinates, isLoading, isUsingDefault } = useGeolocation()
    const hasRedirected = useRef(false)

    useEffect(() => {
        // Don't act while still loading or if we already redirected
        if (isLoading || hasRedirected.current) return

        // Check if the URL already has coordinates
        const existingLat = searchParams.get('lat')
        const existingLng = searchParams.get('lng')

        // If we got real GPS coordinates and the URL doesn't already have them
        // OR if the URL has no coordinates at all (first visit)
        const needsUpdate =
            (!existingLat && !existingLng) ||
            (!isUsingDefault && (
                existingLat !== coordinates.lat.toFixed(4) ||
                existingLng !== coordinates.lng.toFixed(4)
            ))

        if (needsUpdate) {
            hasRedirected.current = true

            // Build new URL preserving existing params
            const params = new URLSearchParams(searchParams.toString())
            params.set('lat', coordinates.lat.toFixed(4))
            params.set('lng', coordinates.lng.toFixed(4))

            router.replace(`?${params.toString()}`, { scroll: false })
        }
    }, [isLoading, coordinates, isUsingDefault, searchParams, router])

    // This component renders nothing visible — it's purely a side-effect bridge
    return null
}
