'use client'

import { RiderThemeContextProvider, useRiderTheme } from '../hooks/useRiderTheme'

interface RiderThemeProviderProps {
    children: React.ReactNode
}

/**
 * Inner wrapper that reads the theme from context and applies
 * the `data-rider-theme` attribute so CSS variables resolve correctly.
 */
function RiderThemeWrapper({ children }: { children: React.ReactNode }): React.ReactElement {
    const { theme } = useRiderTheme()

    return (
        <div
            data-rider-theme={theme}
            className="min-h-screen font-sans antialiased transition-colors duration-300"
            style={{
                backgroundColor: 'var(--rider-bg)',
                color: 'var(--rider-text)',
            }}
        >
            {children}
        </div>
    )
}

/**
 * RiderThemeProvider
 *
 * Wraps the rider layout with the theme context provider + the styled wrapper.
 * Context provider is the OUTERMOST layer so all children share the same state.
 */
export default function RiderThemeProvider({ children }: RiderThemeProviderProps): React.ReactElement {
    return (
        <RiderThemeContextProvider>
            <RiderThemeWrapper>{children}</RiderThemeWrapper>
        </RiderThemeContextProvider>
    )
}
