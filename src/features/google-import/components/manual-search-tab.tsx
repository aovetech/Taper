'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { importSingleRestaurantAction } from '../google-import.actions'
import { Loader2, Search, CheckCircle2, XCircle } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'

export function ManualSearchTab() {
    const [query, setQuery] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [result, setResult] = useState<{
        success: boolean
        message: string
    } | null>(null)

    const handleSearch = async () => {
        if (!query.trim()) return

        setIsLoading(true)
        setResult(null)

        const res = await importSingleRestaurantAction(query)

        if (res.success && res.message) {
            setResult({
                success: true,
                message: `✅ ${res.message}`
            })
            setQuery('')
        } else {
            setResult({
                success: false,
                message: res.error || 'Error desconocido'
            })
        }

        setIsLoading(false)
    }

    return (
        <div className="space-y-4 pt-4">
            <div className="space-y-2">
                <p className="text-sm text-muted-foreground">
                    Busca un negocio específico por nombre para importarlo a la base de datos.
                </p>
                <Label htmlFor="business-name">Nombre del comercio</Label>
                <div className="flex gap-2">
                    <Input
                        id="business-name"
                        placeholder='Ej: "Pepita Bendita"'
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                        disabled={isLoading}
                    />
                    <Button onClick={handleSearch} disabled={isLoading || !query.trim()}>
                        {isLoading ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                            <>
                                <Search className="mr-2 h-4 w-4" />
                                Buscar
                            </>
                        )}
                    </Button>
                </div>
            </div>

            {result && (
                <Alert variant={result.success ? 'default' : 'destructive'}>
                    {result.success ? (
                        <CheckCircle2 className="h-4 w-4" />
                    ) : (
                        <XCircle className="h-4 w-4" />
                    )}
                    <AlertTitle>
                        {result.success ? 'Importación Exitosa' : 'Error'}
                    </AlertTitle>
                    <AlertDescription>{result.message}</AlertDescription>
                </Alert>
            )}
        </div>
    )
}
