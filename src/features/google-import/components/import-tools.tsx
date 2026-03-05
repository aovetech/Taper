'use client'

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { AreaScanTab } from './area-scan-tab'
import { ManualSearchTab } from './manual-search-tab'

export function ImportTools() {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Herramientas de Importación</CardTitle>
                <CardDescription>
                    Importa restaurantes desde Google Maps usando escaneo de zona o búsqueda específica
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Tabs defaultValue="scan" className="w-full">
                    <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="scan">Escaneo de Zona</TabsTrigger>
                        <TabsTrigger value="search">Búsqueda Específica</TabsTrigger>
                    </TabsList>
                    <TabsContent value="scan">
                        <AreaScanTab />
                    </TabsContent>
                    <TabsContent value="search">
                        <ManualSearchTab />
                    </TabsContent>
                </Tabs>
            </CardContent>
        </Card>
    )
}
