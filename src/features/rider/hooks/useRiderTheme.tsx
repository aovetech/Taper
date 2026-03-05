/**
 * useRiderTheme Hook + RiderThemeContext
 *
 * SRP: Manages rider theme state (dark/light) and persists to localStorage.
 * Uses React Context so that the provider and all consumers share ONE state.
 */

'use client'

import { useState, useEffect, useCallback, createContext, useContext } from 'react'

const STORAGE_KEY = 'rider-dark-mode-enabled'

export type RiderTheme = 'dark' | 'light'

interface RiderThemeContextValue {
    theme: RiderTheme
    isDark: boolean
    toggleTheme: () => void
}

const RiderThemeContext = createContext<RiderThemeContextValue | null>(null)

/**
 * Provider component — must wrap the rider layout.
 * Creates the single source of truth for theme state.
 */
export function RiderThemeContextProvider({ children }: { children: React.ReactNode }): React.ReactElement {
    const [theme, setTheme] = useState<RiderTheme>('dark')
    const [mounted, setMounted] = useState(false)

    // Read from localStorage on mount
    useEffect(() => {
        const stored = localStorage.getItem(STORAGE_KEY)
        // stored === 'false' means user disabled dark mode → light
        if (stored === 'false') {
            setTheme('light')
        }
        setMounted(true)
    }, [])

    const toggleTheme = useCallback((): void => {
        setTheme((prev) => {
            const next = prev === 'dark' ? 'light' : 'dark'
            localStorage.setItem(STORAGE_KEY, String(next === 'dark'))
            return next
        })
    }, [])

    const value: RiderThemeContextValue = {
        theme: mounted ? theme : 'dark',
        isDark: mounted ? theme === 'dark' : true,
        toggleTheme,
    }

    return (
        <RiderThemeContext.Provider value= { value } >
        { children }
        </RiderThemeContext.Provider>
    )
}

/**
 * Hook to consume the rider theme from any child of RiderThemeContextProvider.
 * All consumers share the SAME state instance.
 */
export function useRiderTheme(): RiderThemeContextValue {
    const ctx = useContext(RiderThemeContext)
    if (!ctx) {
        throw new Error('useRiderTheme must be used within a RiderThemeContextProvider')
    }
    return ctx
}
