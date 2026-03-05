'use client'

/**
 * Restaurant Management Component
 * 
 * Displays restaurants grouped by status with tabs
 * Allows admins to activate/deactivate restaurants
 */

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { toggleRestaurantStatus } from '@/features/admin/admin.actions'
import { RestaurantsByStatus, RestaurantListItem } from '@/features/admin/admin.types'
import { CheckCircle2, XCircle, Clock, Settings } from 'lucide-react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { RESTAURANT_CATEGORIES } from '@/features/restaurant/restaurant.constants'
import { cn } from '@/lib/utils'
import { RestaurantHistoryModal } from './restaurant-history-modal'

interface RestaurantManagementProps {
    restaurants: RestaurantsByStatus
}

export function RestaurantManagement({ restaurants }: RestaurantManagementProps) {
    const router = useRouter()
    const [loading, setLoading] = useState<string | null>(null)
    const [selectedCategory, setSelectedCategory] = useState<string>('all')

    const handleStatusChange = async (restaurantId: string, newStatus: 'DRAFT' | 'ACTIVE' | 'ARCHIVED') => {
        setLoading(restaurantId)
        try {
            const result = await toggleRestaurantStatus(restaurantId, newStatus)
            if (result.success) {
                router.refresh()
            } else {
                alert(result.error || 'Error al cambiar el estado')
            }
        } catch (error) {
            alert('Error al cambiar el estado del restaurante')
        } finally {
            setLoading(null)
        }
    }

    const getStatusBadge = (status: 'DRAFT' | 'ACTIVE' | 'ARCHIVED') => {
        const variants = {
            DRAFT: { label: 'Borrador', className: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' },
            ACTIVE: { label: 'Activo', className: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' },
            ARCHIVED: { label: 'Archivado', className: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200' },
        }
        const variant = variants[status]
        return <Badge className={variant.className}>{variant.label}</Badge>
    }

    // Filter logic
    const filterRestaurants = (list: RestaurantListItem[]) => {
        if (selectedCategory === 'all') return list;

        const categoryDef = RESTAURANT_CATEGORIES.find(c => c.id === selectedCategory);
        if (!categoryDef) return list;

        return list.filter(r => {
            if (!r.categories || r.categories.length === 0) return false;
            // Match against ID (e.g., 'pizza') or Label (e.g., 'Pizzería') to be safe
            return r.categories.includes(categoryDef.id) || r.categories.includes(categoryDef.label);
        });
    }

    const filteredDrafts = filterRestaurants(restaurants.draft);
    const filteredActive = filterRestaurants(restaurants.active);
    const filteredArchived = filterRestaurants(restaurants.archived);

    const RestaurantCard = ({ restaurant, showActivateButton, showArchiveButton }: {
        restaurant: RestaurantListItem
        showActivateButton: boolean
        showArchiveButton: boolean
    }) => (
        <Card key={restaurant.id} className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                    <div className="flex-1">
                        <CardTitle className="text-lg flex items-center gap-2">
                            {restaurant.name}
                            {restaurant.isVerified && (
                                <CheckCircle2 className="h-4 w-4 text-blue-500" />
                            )}
                        </CardTitle>
                        <p className="text-sm text-muted-foreground mt-1">{restaurant.address}</p>
                    </div>
                    {getStatusBadge(restaurant.status)}
                </div>
            </CardHeader>
            <CardContent>
                <div className="space-y-3">
                    {restaurant.categories && restaurant.categories.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                            {restaurant.categories.map((cat: string) => (
                                <Badge key={cat} variant="outline" className="text-xs">
                                    {cat}
                                </Badge>
                            ))}
                        </div>
                    )}
                </div>
            </CardContent>

            {/* Actions Footer */}
            <div className="px-4 py-3 bg-gray-50 dark:bg-gray-900/50 border-t flex flex-wrap gap-3 justify-between items-center">
                <div className="flex flex-wrap gap-2">
                    <Button variant="outline" size="sm" asChild>
                        <Link href={`/admin/restaurants/${restaurant.id}`}>
                            <Settings className="h-4 w-4 mr-2" />
                            Gestionar
                        </Link>
                    </Button>
                    {/* History Button (Only for established restaurants) */}
                    {restaurant.status !== 'DRAFT' && (
                        <RestaurantHistoryModal restaurantId={restaurant.id} restaurantName={restaurant.name} />
                    )}
                </div>

                <div className="flex flex-wrap gap-2">
                    {showActivateButton && (
                        <Button
                            size="sm"
                            onClick={() => handleStatusChange(restaurant.id, 'ACTIVE')}
                            disabled={loading === restaurant.id}
                            className="bg-green-600 hover:bg-green-700 text-white"
                        >
                            {loading === restaurant.id ? 'Procesando...' : 'Activar'}
                        </Button>
                    )}

                    {showArchiveButton && (
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleStatusChange(restaurant.id, 'ARCHIVED')}
                            disabled={loading === restaurant.id}
                            className="text-red-500 hover:text-red-600 hover:bg-red-50"
                        >
                            {loading === restaurant.id ? 'Procesando...' : 'Archivar'}
                        </Button>
                    )}
                    {restaurant.status === 'ACTIVE' && (
                        <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleStatusChange(restaurant.id, 'DRAFT')}
                            disabled={loading === restaurant.id}
                            className="flex-1"
                        >
                            {loading === restaurant.id ? 'Procesando...' : 'Desactivar'}
                        </Button>
                    )}
                </div>
            </div>
        </Card>
    )

    return (
        <div className="mt-8 space-y-6">
            <div className="flex items-center justify-between">
                <h3 className="text-2xl font-bold">Gestión de Restaurantes</h3>
            </div>

            {/* Category Filter */}
            <div className="bg-white dark:bg-gray-900 p-4 rounded-lg border shadow-sm">
                <p className="text-sm font-medium text-muted-foreground mb-3">Filtrar por tipo de negocio:</p>
                <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-2">
                    {RESTAURANT_CATEGORIES.filter(c => !c.isSpecialAction).map((category) => {
                        const Icon = category.icon;
                        const isSelected = selectedCategory === category.id;

                        return (
                            <button
                                key={category.id}
                                onClick={() => setSelectedCategory(category.id)}
                                className={cn(
                                    "flex items-center gap-2 px-3 py-2 rounded-full border text-sm transition-all whitespace-nowrap",
                                    isSelected
                                        ? "bg-primary text-primary-foreground border-primary shadow-sm"
                                        : "bg-background hover:bg-muted text-muted-foreground border-border"
                                )}
                            >
                                <Icon className="h-4 w-4" />
                                {category.label}
                            </button>
                        );
                    })}
                </div>
            </div>

            <Tabs defaultValue="draft" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="draft" className="flex items-center gap-2">
                        <Clock className="h-4 w-4" />
                        Borradores ({filteredDrafts.length})
                    </TabsTrigger>
                    <TabsTrigger value="active" className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4" />
                        Activos ({filteredActive.length})
                    </TabsTrigger>
                    <TabsTrigger value="archived" className="flex items-center gap-2">
                        <XCircle className="h-4 w-4" />
                        Archivados ({filteredArchived.length})
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="draft" className="mt-6">
                    <div className="mb-4 p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                        <p className="text-sm text-yellow-800 dark:text-yellow-200">
                            <strong>Borradores:</strong> Restaurantes importados de Google o creados manualmente que aún no están visibles públicamente.
                            Actívalos para que aparezcan en la aplicación.
                        </p>
                    </div>
                    {filteredDrafts.length === 0 ? (
                        <Card>
                            <CardContent className="py-8 text-center text-muted-foreground">
                                {selectedCategory === 'all'
                                    ? 'No hay restaurantes en borrador'
                                    : `No hay borradores de tipo "${RESTAURANT_CATEGORIES.find(c => c.id === selectedCategory)?.label}"`}
                            </CardContent>
                        </Card>
                    ) : (
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                            {filteredDrafts.map((restaurant) => (
                                <RestaurantCard
                                    key={restaurant.id}
                                    restaurant={restaurant}
                                    showActivateButton={true}
                                    showArchiveButton={true}
                                />
                            ))}
                        </div>
                    )}
                </TabsContent>

                <TabsContent value="active" className="mt-6">
                    <div className="mb-4 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                        <p className="text-sm text-green-800 dark:text-green-200">
                            <strong>Activos:</strong> Restaurantes visibles públicamente en la aplicación. Los usuarios pueden ver y pedir de estos restaurantes.
                        </p>
                    </div>
                    {filteredActive.length === 0 ? (
                        <Card>
                            <CardContent className="py-8 text-center text-muted-foreground">
                                {selectedCategory === 'all'
                                    ? 'No hay restaurantes activos. Activa algunos borradores para que aparezcan en la app.'
                                    : `No hay restaurantes activos de tipo "${RESTAURANT_CATEGORIES.find(c => c.id === selectedCategory)?.label}"`}
                            </CardContent>
                        </Card>
                    ) : (
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                            {filteredActive.map((restaurant) => (
                                <RestaurantCard
                                    key={restaurant.id}
                                    restaurant={restaurant}
                                    showActivateButton={false}
                                    showArchiveButton={true}
                                />
                            ))}
                        </div>
                    )}
                </TabsContent>

                <TabsContent value="archived" className="mt-6">
                    <div className="mb-4 p-4 bg-gray-50 dark:bg-gray-900/20 border border-gray-200 dark:border-gray-800 rounded-lg">
                        <p className="text-sm text-gray-800 dark:text-gray-200">
                            <strong>Archivados:</strong> Restaurantes que ya no están activos pero se mantienen en el sistema.
                        </p>
                    </div>
                    {filteredArchived.length === 0 ? (
                        <Card>
                            <CardContent className="py-8 text-center text-muted-foreground">
                                {selectedCategory === 'all'
                                    ? 'No hay restaurantes archivados'
                                    : `No hay restaurantes archivados de tipo "${RESTAURANT_CATEGORIES.find(c => c.id === selectedCategory)?.label}"`}
                            </CardContent>
                        </Card>
                    ) : (
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                            {filteredArchived.map((restaurant) => (
                                <RestaurantCard
                                    key={restaurant.id}
                                    restaurant={restaurant}
                                    showActivateButton={true}
                                    showArchiveButton={false}
                                />
                            ))}
                        </div>
                    )}
                </TabsContent>
            </Tabs>
        </div>
    )
}

