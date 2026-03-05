import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({
    subsets: ['latin'],
    variable: '--font-inter',
})

export const metadata: Metadata = {
    title: 'Táper — Lo que quieras, cuando quieras, como en casa',
    description: 'Pide lo que quieras a domicilio en Bailén. Comida, farmacia, mascotas y más. Entregas rápidas, como en casa.',
}

export default function RootLayout({
    children,
}: {
    children: React.ReactNode
}): React.ReactElement {
    return (
        <html lang="es" className={inter.variable}>
            <body className="font-sans">
                {children}
            </body>
        </html>
    )
}
