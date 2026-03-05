'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loader2, Save } from 'lucide-react'
import { createProductAction, updateProductAction } from '../restaurant-management.actions'

interface ProductFormProps {
    mode: 'create' | 'edit'
    restaurantId: string
    restaurantProducts?: {
        id: string
        name: string
        price: number
    }[]
    initialData?: {
        id: string
        name: string
        description?: string
        price: number
        imageUrl?: string
        category?: string
        isAvailable: boolean
        isFeatured?: boolean
        discountPrice?: number
        isBundle?: boolean
        bundleItemIds?: string[]
    }
}

export function ProductForm({ mode, restaurantId, initialData, restaurantProducts = [] }: ProductFormProps) {
    const router = useRouter()
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [isAvailable, setIsAvailable] = useState(initialData?.isAvailable ?? true)

    // Offers & Bundles state
    const [isFeatured, setIsFeatured] = useState(initialData?.isFeatured ?? false)
    const [isBundle, setIsBundle] = useState(initialData?.isBundle ?? false)
    const [selectedBundleItems, setSelectedBundleItems] = useState<string[]>(initialData?.bundleItemIds ?? [])

    const handleBundleItemToggle = (productId: string) => {
        setSelectedBundleItems(prev =>
            prev.includes(productId)
                ? prev.filter(id => id !== productId)
                : [...prev, productId]
        )
    }

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        setIsLoading(true)
        setError(null)

        const formData = new FormData(e.currentTarget)
        formData.set('isAvailable', isAvailable.toString())
        formData.set('isFeatured', isFeatured.toString())
        formData.set('isBundle', isBundle.toString())

        if (isBundle) {
            formData.set('bundleItemIds', JSON.stringify(selectedBundleItems))
        }

        const result = mode === 'create'
            ? await createProductAction(restaurantId, formData)
            : await updateProductAction(initialData!.id, formData)

        if (result.success) {
            router.push(`/admin/restaurants/${restaurantId}/manage`)
            router.refresh()
        } else {
            setError(result.error || 'Error desconocido')
            setIsLoading(false)
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-8">
            {error && (
                <Alert variant="destructive">
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}

            <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-6">
                    <div className="space-y-2">
                        <Label htmlFor="name">Nombre del Producto *</Label>
                        <Input
                            id="name"
                            name="name"
                            defaultValue={initialData?.name}
                            required
                            disabled={isLoading}
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="description">Descripción</Label>
                        <Textarea
                            id="description"
                            name="description"
                            rows={3}
                            defaultValue={initialData?.description}
                            disabled={isLoading}
                        />
                    </div>

                    <div className="grid gap-4 grid-cols-2">
                        <div className="space-y-2">
                            <Label htmlFor="price">Precio (€) *</Label>
                            <Input
                                id="price"
                                name="price"
                                type="number"
                                step="0.01"
                                min="0"
                                defaultValue={initialData?.price}
                                required
                                disabled={isLoading}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="category">Categoría</Label>
                            <Input
                                id="category"
                                name="category"
                                defaultValue={initialData?.category}
                                disabled={isLoading}
                                placeholder="Ej: Entrantes"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="imageUrl">URL de Imagen</Label>
                        <Input
                            id="imageUrl"
                            name="imageUrl"
                            type="url"
                            defaultValue={initialData?.imageUrl}
                            disabled={isLoading}
                        />
                    </div>
                </div>

                {/* Right Column: Settings & Config */}
                <div className="space-y-6 bg-muted/30 p-6 rounded-lg border">
                    <h3 className="font-semibold text-lg">Configuración de Venta</h3>

                    {/* Status Toggles */}
                    <div className="space-y-4">
                        <div className="flex items-center space-x-2">
                            <Checkbox
                                id="isAvailable"
                                checked={isAvailable}
                                onCheckedChange={(c) => setIsAvailable(!!c)}
                                disabled={isLoading}
                            />
                            <Label htmlFor="isAvailable" className="cursor-pointer">
                                Disponible para pedidos
                            </Label>
                        </div>

                        <div className="flex items-center space-x-2">
                            <Checkbox
                                id="isFeatured"
                                checked={isFeatured}
                                onCheckedChange={(c) => setIsFeatured(!!c)}
                                disabled={isLoading}
                            />
                            <Label htmlFor="isFeatured" className="cursor-pointer font-medium text-amber-600">
                                ⭐ Destacar en el menú
                            </Label>
                        </div>
                    </div>

                    <div className="my-4 border-t border-dashed" />

                    {/* Discount Section */}
                    <div className="space-y-2">
                        <Label htmlFor="discountPrice" className="text-red-500 font-medium">
                            Precio de Oferta (Opcional)
                        </Label>
                        <Input
                            id="discountPrice"
                            name="discountPrice"
                            type="number"
                            step="0.01"
                            min="0"
                            placeholder="Dejar vacío si no tiene oferta"
                            defaultValue={initialData?.discountPrice}
                            disabled={isLoading}
                            className="border-red-200 focus:ring-red-500"
                        />
                        <p className="text-xs text-muted-foreground">
                            Si se establece, se mostrará el precio original tachado.
                        </p>
                    </div>

                    <div className="my-4 border-t border-dashed" />

                    {/* Bundle Configuration */}
                    <div className="space-y-4">
                        <div className="flex items-center space-x-2">
                            <Checkbox
                                id="isBundle"
                                checked={isBundle}
                                onCheckedChange={(c) => setIsBundle(!!c)}
                                disabled={isLoading}
                            />
                            <Label htmlFor="isBundle" className="cursor-pointer font-bold">
                                📦 Es un Pack / Combo
                            </Label>
                        </div>

                        {isBundle && (
                            <div className="space-y-3 pl-6 border-l-2 border-primary/20">
                                <Label>Seleccionar productos incluidos:</Label>
                                <div className="max-h-[200px] overflow-y-auto space-y-2 p-2 bg-white rounded border">
                                    {restaurantProducts.length > 0 ? (
                                        restaurantProducts.map((prod) => (
                                            <div key={prod.id} className="flex items-center space-x-2">
                                                <Checkbox
                                                    id={`bundle-item-${prod.id}`}
                                                    checked={selectedBundleItems.includes(prod.id)}
                                                    onCheckedChange={() => handleBundleItemToggle(prod.id)}
                                                />
                                                <label
                                                    htmlFor={`bundle-item-${prod.id}`}
                                                    className="text-sm cursor-pointer flex-1 truncate"
                                                >
                                                    {prod.name} ({Number(prod.price).toFixed(2)}€)
                                                </label>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-sm text-muted-foreground p-2">
                                            No hay otros productos disponibles.
                                        </p>
                                    )}
                                </div>
                                <p className="text-xs text-muted-foreground">
                                    Selecciona los productos que componen este combo.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="flex gap-4 pt-4 border-t">
                <Button type="submit" disabled={isLoading} className="w-full sm:w-auto">
                    {isLoading ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Guardando...
                        </>
                    ) : (
                        <>
                            <Save className="mr-2 h-4 w-4" />
                            {mode === 'create' ? 'Crear Producto' : 'Guardar Cambios'}
                        </>
                    )}
                </Button>
                <Button
                    type="button"
                    variant="outline"
                    onClick={() => router.back()}
                    disabled={isLoading}
                    className="w-full sm:w-auto"
                >
                    Cancelar
                </Button>
            </div>
        </form>
    )
}
