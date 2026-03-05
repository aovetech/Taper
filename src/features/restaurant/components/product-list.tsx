'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Plus, Edit, Trash2, Loader2 } from 'lucide-react'
import { deleteProductAction } from '../restaurant-management.actions'

interface Product {
    id: string
    name: string
    description?: string
    price: number
    category?: string
    imageUrl?: string
    isAvailable: boolean
    isFeatured?: boolean
    discountPrice?: number
    isBundle?: boolean
}

interface ProductListProps {
    products: Product[]
    restaurantId: string
}

export function ProductList({ products, restaurantId }: ProductListProps) {
    const [deletingId, setDeletingId] = useState<string | null>(null)
    const [error, setError] = useState<string | null>(null)

    const handleDelete = async (productId: string, productName: string) => {
        const confirmed = confirm(`¿Eliminar "${productName}"?`)
        if (!confirmed) return

        setDeletingId(productId)
        setError(null)

        const result = await deleteProductAction(productId)

        if (result.success) {
            // Page will auto-refresh due to revalidatePath
            window.location.reload()
        } else {
            setError(result.error || 'Error al eliminar producto')
            setDeletingId(null)
        }
    }

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Productos ({products.length})</h3>
                <Button asChild size="sm">
                    <Link href={`/admin/restaurants/${restaurantId}/products/new`}>
                        <Plus className="mr-2 h-4 w-4" />
                        Añadir Producto
                    </Link>
                </Button>
            </div>

            {error && (
                <Alert variant="destructive">
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}

            {products.length === 0 ? (
                <Card>
                    <CardContent className="pt-6">
                        <p className="text-center text-muted-foreground">
                            No hay productos. Añade el primer producto para comenzar.
                        </p>
                    </CardContent>
                </Card>
            ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {products.map(product => (
                        <Card key={product.id} className={product.isFeatured ? 'border-amber-200 bg-amber-50/30' : ''}>
                            <CardHeader>
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <CardTitle className="text-base">{product.name}</CardTitle>
                                            {product.isFeatured && (
                                                <Badge variant="secondary" className="bg-amber-100 text-amber-800 hover:bg-amber-200 border-amber-200">
                                                    ⭐ Destacado
                                                </Badge>
                                            )}
                                            {product.isBundle && (
                                                <Badge variant="secondary" className="bg-blue-100 text-blue-800 hover:bg-blue-200 border-blue-200">
                                                    📦 Pack
                                                </Badge>
                                            )}
                                        </div>
                                        {product.category && (
                                            <Badge variant="outline" className="mt-1">
                                                {product.category}
                                            </Badge>
                                        )}
                                    </div>
                                    <Badge variant={product.isAvailable ? 'default' : 'secondary'}>
                                        {product.isAvailable ? 'Disponible' : 'No disponible'}
                                    </Badge>
                                </div>
                            </CardHeader>
                            <CardContent>
                                {product.description && (
                                    <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                                        {product.description}
                                    </p>
                                )}
                                <div className="flex items-center justify-between">
                                    <div className="flex flex-col">
                                        {product.discountPrice ? (
                                            <>
                                                <span className="text-lg font-bold text-red-600">
                                                    {product.discountPrice.toFixed(2)} €
                                                </span>
                                                <span className="text-sm text-muted-foreground line-through">
                                                    {product.price.toFixed(2)} €
                                                </span>
                                            </>
                                        ) : (
                                            <span className="text-lg font-bold">
                                                {product.price.toFixed(2)} €
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex gap-2">
                                        <Button
                                            asChild
                                            variant="outline"
                                            size="sm"
                                        >
                                            <Link href={`/admin/restaurants/${restaurantId}/products/${product.id}/edit`}>
                                                <Edit className="h-4 w-4" />
                                            </Link>
                                        </Button>
                                        <Button
                                            variant="destructive"
                                            size="sm"
                                            onClick={() => handleDelete(product.id, product.name)}
                                            disabled={deletingId === product.id}
                                        >
                                            {deletingId === product.id ? (
                                                <Loader2 className="h-4 w-4 animate-spin" />
                                            ) : (
                                                <Trash2 className="h-4 w-4" />
                                            )}
                                        </Button>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    )
}
