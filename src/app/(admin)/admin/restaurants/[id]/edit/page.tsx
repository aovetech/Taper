import { getRestaurantById } from '@/features/restaurant/restaurant.service'
import { getProductsByRestaurant } from '@/features/restaurant/restaurant-management.service'
import { RestaurantForm } from '@/features/restaurant/components/restaurant-form'
import { ProductList } from '@/features/restaurant/components/product-list'
import { Badge } from '@/components/ui/badge'
import { notFound } from 'next/navigation'

export const dynamic = 'force-dynamic';

export default async function EditRestaurantPage({ params }: { params: { id: string } }) {
    const restaurant = await getRestaurantById(params.id)

    if (!restaurant) {
        notFound()
    }

    const products = await getProductsByRestaurant(params.id)

    return (
        <div className="space-y-8">
            <div>
                <div className="flex items-center gap-3">
                    <h1 className="text-3xl font-bold">Editar Restaurante</h1>
                    {restaurant.googlePlaceId ? (
                        <Badge variant="outline">🌍 Google Import</Badge>
                    ) : (
                        <Badge variant="outline">✏️ Manual</Badge>
                    )}
                </div>
                <p className="text-muted-foreground mt-2">
                    {restaurant.name}
                </p>
            </div>

            <RestaurantForm
                mode="edit"
                initialData={{
                    id: restaurant.id,
                    name: restaurant.name,
                    description: restaurant.description || undefined,
                    address: restaurant.address,
                    phone: restaurant.phone,
                    imageUrl: restaurant.imageUrl || undefined,
                    coverVideoUrl: restaurant.coverVideoUrl || undefined,
                    location: restaurant.location,
                    categories: [], // Will be populated from DB if needed
                    status: restaurant.status,
                    googlePlaceId: restaurant.googlePlaceId || undefined,
                    promoImages: restaurant.promoImages || []
                }}
            />

            <hr className="my-8" />

            <ProductList
                products={products.map(p => ({
                    id: p.id,
                    name: p.name,
                    description: p.description ?? undefined,
                    price: Number(p.price),
                    imageUrl: p.imageUrl ?? undefined,
                    category: p.category ?? undefined,
                    isAvailable: p.isAvailable,
                    isFeatured: p.isFeatured,
                    discountPrice: p.discountPrice ? Number(p.discountPrice) : undefined,
                    isBundle: p.isBundle
                }))}
                restaurantId={params.id}
            />
        </div>
    )
}
