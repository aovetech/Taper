import type { Metadata } from 'next'
import RiderBottomNav from '@/features/rider/components/RiderBottomNav'
import RiderThemeProvider from '@/features/rider/components/RiderThemeProvider'

export const metadata: Metadata = {
    title: 'Táper Riders',
    description: 'Panel de control para riders de Táper',
}

export default async function RiderLayout({
    children,
}: {
    children: React.ReactNode
}): Promise<React.ReactElement> {
    return (
        <>
            {/* Google Material Icons */}
            <link
                href="https://fonts.googleapis.com/icon?family=Material+Icons"
                rel="stylesheet"
            />
            <RiderThemeProvider>
                {/* Main Content */}
                <main className="max-w-md mx-auto pb-24">
                    {children}
                </main>

                {/* Bottom Navigation */}
                <RiderBottomNav />
            </RiderThemeProvider>
        </>
    )
}
