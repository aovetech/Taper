'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loader2, Save, X, ImagePlus } from 'lucide-react'
import { createManualRestaurantAction, updateRestaurantAction } from '../restaurant-management.actions'
import { RESTAURANT_CATEGORIES } from '../restaurant.constants'
import { FileUpload } from '@/components/file-upload'

interface RestaurantFormProps {
    mode: 'create' | 'edit'
    initialData?: {
        id: string
        name: string
        description?: string
        address: string
        phone: string
        imageUrl?: string
        coverVideoUrl?: string
        location: { lat: number; lng: number }
        categories: string[]
        status: 'DRAFT' | 'ACTIVE' | 'ARCHIVED'
        googlePlaceId?: string
        promoImages?: string[]
    }
}

export function RestaurantForm({ mode, initialData }: RestaurantFormProps) {
    const router = useRouter()
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [selectedCategories, setSelectedCategories] = useState<string[]>(
        initialData?.categories || []
    )

    const [imageUrl, setImageUrl] = useState<string | undefined>(initialData?.imageUrl)
    const [promoImages, setPromoImages] = useState<string[]>(initialData?.promoImages || [])
    const [currentPromoUrl, setCurrentPromoUrl] = useState<string | undefined>(undefined)

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        setIsLoading(true)
        setError(null)

        const formData = new FormData(e.currentTarget)
        formData.set('categories', JSON.stringify(selectedCategories))
        // Always set imageUrl, even if empty/undefined, to support deletion
        formData.set('imageUrl', imageUrl || '')
        formData.set('promoImages', JSON.stringify(promoImages))

        const result = mode === 'create'
            ? await createManualRestaurantAction(formData)
            : await updateRestaurantAction(initialData!.id, formData)

        if (result.success) {
            if (mode === 'create' && result.data?.id) {
                router.push(`/admin/restaurants/${result.data.id}/manage`) // Updated to manage
            } else {
                router.push('/admin')
            }
        } else {
            setError(result.error || 'Error desconocido')
            setIsLoading(false)
        }
    }

    const toggleCategory = (categoryId: string) => {
        setSelectedCategories(prev =>
            prev.includes(categoryId)
                ? prev.filter(c => c !== categoryId)
                : [...prev, categoryId]
        )
    }

    const availableCategories = RESTAURANT_CATEGORIES.filter(
        cat => cat.id !== 'all' && !cat.isSpecialAction
    )

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
                <Alert variant="destructive">
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}

            {initialData?.googlePlaceId && (
                <Alert>
                    <AlertDescription>
                        🌍 Este restaurante fue importado desde Google Maps (ID: {initialData.googlePlaceId})
                    </AlertDescription>
                </Alert>
            )}

            <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                    <Label htmlFor="name">Nombre *</Label>
                    <Input
                        id="name"
                        name="name"
                        defaultValue={initialData?.name}
                        required
                        disabled={isLoading}
                    />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="phone">Teléfono *</Label>
                    <Input
                        id="phone"
                        name="phone"
                        type="tel"
                        defaultValue={initialData?.phone}
                        required
                        disabled={isLoading}
                    />
                </div>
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

            <div className="space-y-2">
                <Label htmlFor="address">Dirección *</Label>
                <Input
                    id="address"
                    name="address"
                    defaultValue={initialData?.address}
                    required
                    disabled={isLoading}
                />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                    <Label htmlFor="lat">Latitud *</Label>
                    <Input
                        id="lat"
                        name="lat"
                        type="number"
                        step="0.000001"
                        min="-90"
                        max="90"
                        defaultValue={initialData?.location.lat}
                        required
                        disabled={isLoading}
                    />
                    <p className="text-xs text-muted-foreground">
                        Ejemplo: 38.0889 (Bailén)
                    </p>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="lng">Longitud *</Label>
                    <Input
                        id="lng"
                        name="lng"
                        type="number"
                        step="0.000001"
                        min="-180"
                        max="180"
                        defaultValue={initialData?.location.lng}
                        required
                        disabled={isLoading}
                    />
                    <p className="text-xs text-muted-foreground">
                        Ejemplo: -3.7782 (Bailén)
                    </p>
                </div>
            </div>

            <div className="space-y-2">
                <Label>Categorías *</Label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {availableCategories.map(category => (
                        <button
                            key={category.id}
                            type="button"
                            onClick={() => toggleCategory(category.id)}
                            className={`p-2 text-sm rounded-md border transition-colors ${selectedCategories.includes(category.id)
                                ? 'bg-primary text-primary-foreground border-primary'
                                : 'bg-background hover:bg-accent'
                                }`}
                            disabled={isLoading}
                        >
                            <category.icon className="inline-block mr-1 h-4 w-4" /> {category.label}
                        </button>
                    ))}
                </div>
                {selectedCategories.length === 0 && (
                    <p className="text-xs text-destructive">Selecciona al menos una categoría</p>
                )}
            </div>

            <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                    <Label>Imagen del Restaurante</Label>
                    <FileUpload
                        endpoint="imageUploader"
                        value={imageUrl}
                        onChange={(url) => setImageUrl(url)}
                    />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="coverVideoUrl">URL de Video de Portada</Label>
                    <Input
                        id="coverVideoUrl"
                        name="coverVideoUrl"
                        type="url"
                        defaultValue={initialData?.coverVideoUrl}
                        disabled={isLoading}
                    />
                </div>
            </div>

            {/* Promo Banners Section */}
            <div className="space-y-4">
                <div>
                    <Label className="text-base font-semibold">Banners Promocionales (Ofertas)</Label>
                    <p className="text-sm text-muted-foreground mt-1">
                        Imágenes de ofertas que aparecerán en la página del restaurante
                    </p>
                </div>

                {/* Existing promo images */}
                {promoImages.length > 0 && (
                    <div className="flex flex-wrap gap-3">
                        {promoImages.map((url, index) => (
                            <div key={index} className="relative group">
                                <img
                                    src={url}
                                    alt={`Promo ${index + 1}`}
                                    className="h-24 w-40 object-cover rounded-lg border"
                                />
                                <button
                                    type="button"
                                    onClick={() => setPromoImages(prev => prev.filter((_, i) => i !== index))}
                                    className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-rose-500 hover:bg-rose-600 text-white flex items-center justify-center shadow-sm"
                                >
                                    <X className="h-3 w-3" />
                                </button>
                            </div>
                        ))}
                    </div>
                )}

                {/* Add new promo image */}
                {!currentPromoUrl ? (
                    <div className="max-w-[400px]">
                        <FileUpload
                            endpoint="imageUploader"
                            value={currentPromoUrl}
                            onChange={(url) => {
                                if (url) {
                                    setPromoImages(prev => [...prev, url])
                                    setCurrentPromoUrl(undefined)
                                }
                            }}
                        />
                    </div>
                ) : null}
            </div>

            <div className="space-y-2">
                <Label htmlFor="status">Estado</Label>
                <Select name="status" defaultValue={initialData?.status || 'DRAFT'} disabled={isLoading}>
                    <SelectTrigger>
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="DRAFT">Borrador</SelectItem>
                        <SelectItem value="ACTIVE">Activo</SelectItem>
                        <SelectItem value="ARCHIVED">Archivado</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            <div className="flex gap-4">
                <Button
                    type="submit"
                    disabled={isLoading || selectedCategories.length === 0}
                >
                    {isLoading ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Guardando...
                        </>
                    ) : (
                        <>
                            <Save className="mr-2 h-4 w-4" />
                            {mode === 'create' ? 'Crear Restaurante' : 'Guardar Cambios'}
                        </>
                    )}
                </Button>
                <Button
                    type="button"
                    variant="outline"
                    onClick={() => router.back()}
                    disabled={isLoading}
                >
                    Cancelar
                </Button>
            </div>
        </form>
    )
}
