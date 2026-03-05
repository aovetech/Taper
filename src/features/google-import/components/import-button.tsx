/**
 * Import Restaurants Button Component
 * 
 * Following SRP: Component only renders UI
 * All logic is in the server action
 */

'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { importAllRestaurantsAction } from '../google-import.actions'
import { Loader2, DownloadCloud, CheckCircle2, XCircle } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'

export function ImportRestaurantsButton() {
    const [isLoading, setIsLoading] = useState(false)
    const [result, setResult] = useState<{
        success: boolean
        message: string
    } | null>(null)

    const handleImport = async () => {
        const confirmed = confirm(
            '¿Estás seguro? Esto importará restaurantes de Google Maps a la base de datos.'
        )

        if (!confirmed) return

        setIsLoading(true)
        setResult(null)

        try {
            const res = await importAllRestaurantsAction()

            if (res.success && res.stats) {
                setResult({
                    success: true,
                    message: `✅ Importados: ${res.stats.created}, Saltados: ${res.stats.skipped}, Errores: ${res.stats.errors}`
                })
            } else {
                setResult({
                    success: false,
                    message: res.error || 'Error desconocido'
                })
            }
        } catch (error) {
            setResult({
                success: false,
                message: 'Error de conexión con el servidor'
            })
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="space-y-4">
            <Button
                onClick={handleImport}
                disabled={isLoading}
                variant="outline"
                size="lg"
            >
                {isLoading ? (
                    <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Sincronizando...
                    </>
                ) : (
                    <>
                        <DownloadCloud className="mr-2 h-4 w-4" />
                        Importar Restaurantes de Google
                    </>
                )}
            </Button>

            {result && (
                <Alert variant={result.success ? 'default' : 'destructive'}>
                    {result.success ? (
                        <CheckCircle2 className="h-4 w-4" />
                    ) : (
                        <XCircle className="h-4 w-4" />
                    )}
                    <AlertTitle>
                        {result.success ? 'Importación Exitosa' : 'Error en Importación'}
                    </AlertTitle>
                    <AlertDescription>{result.message}</AlertDescription>
                </Alert>
            )}
        </div>
    )
}
