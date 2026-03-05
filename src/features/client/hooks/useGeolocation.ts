/**
 * useGeolocation Hook
 *
 * Custom hook that encapsulates ALL interaction with the browser's
 * Geolocation API following SRP (Single Responsibility Principle).
 *
 * - Requests the user's position via `navigator.geolocation`
 * - Falls back to DEFAULT_MAP_CENTER if permission is denied or unavailable
 * - Exposes a typed GeolocationState (no `any` types)
 * - All configuration comes from client.constants.ts (no magic numbers)
 */

'use client'

import { useState, useEffect, useCallback } from 'react'
import type { GeolocationState } from '../geolocation.types'
import {
    DEFAULT_MAP_CENTER,
    GEOLOCATION_TIMEOUT_MS,
    GEOLOCATION_MAX_AGE_MS,
} from '../client.constants'

export function useGeolocation(): GeolocationState {
    const [state, setState] = useState<GeolocationState>({
        coordinates: DEFAULT_MAP_CENTER,
        error: null,
        isLoading: true,
        isUsingDefault: true,
    })

    const handleSuccess = useCallback((position: GeolocationPosition): void => {
        setState({
            coordinates: {
                lat: position.coords.latitude,
                lng: position.coords.longitude,
            },
            error: null,
            isLoading: false,
            isUsingDefault: false,
        })
    }, [])

    const handleError = useCallback((error: GeolocationPositionError): void => {
        let message: string

        switch (error.code) {
            case error.PERMISSION_DENIED:
                message = 'Permiso de ubicación denegado. Mostrando zona por defecto.'
                break
            case error.POSITION_UNAVAILABLE:
                message = 'Ubicación no disponible. Mostrando zona por defecto.'
                break
            case error.TIMEOUT:
                message = 'Tiempo de espera agotado. Mostrando zona por defecto.'
                break
            default:
                message = 'Error desconocido de geolocalización.'
        }

        setState({
            coordinates: DEFAULT_MAP_CENTER,
            error: message,
            isLoading: false,
            isUsingDefault: true,
        })
    }, [])

    useEffect(() => {
        // SSR guard: navigator is not available on the server
        if (typeof navigator === 'undefined' || !navigator.geolocation) {
            setState({
                coordinates: DEFAULT_MAP_CENTER,
                error: 'Geolocalización no soportada en este navegador.',
                isLoading: false,
                isUsingDefault: true,
            })
            return
        }

        navigator.geolocation.getCurrentPosition(handleSuccess, handleError, {
            enableHighAccuracy: false,
            timeout: GEOLOCATION_TIMEOUT_MS,
            maximumAge: GEOLOCATION_MAX_AGE_MS,
        })
    }, [handleSuccess, handleError])

    return state
}
