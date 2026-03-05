import { getProductById } from '@/features/restaurant/restaurant-management.service'
import { ProductForm } from '@/features/restaurant/components/product-form'
import { notFound } from 'next/navigation'
import prisma from '@/lib/db'


export const dynamic = 'force-dynamic';

export default async function EditProductPage({
    params
}: {
    params: { id: string; productId: string }
}) {
    // Fetch product with bundle relations
    const product = await prisma.product.findUnique({
        where: { id: params.productId },
        include: {
            restaurant: { select: { id: true, name: true } },
            bundleItems: { select: { id: true } }
        }
    })

    if (!product) {
        notFound()
    }

    // Fetch other products for bundle selection
    const otherProducts = await prisma.product.findMany({
        where: {
            restaurantId: params.id,
            id: { not: params.productId }
        },
        select: { id: true, name: true, price: true },
        orderBy: { name: 'asc' }
    })

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold">Editar Producto</h1>
                <p className="text-muted-foreground mt-2">
                    {product.name} - {product.restaurant.name}
                </p>
            </div>

            <ProductForm
                mode="edit"
                restaurantId={params.id}
                restaurantProducts={otherProducts.map(p => ({
                    id: p.id,
                    name: p.name,
                    price: Number(p.price)
                }))}
                initialData={{
                    id: product.id,
                    name: product.name,
                    description: product.description || undefined,
                    price: Number(product.price),
                    imageUrl: product.imageUrl || undefined,
                    category: product.category || undefined,
                    isAvailable: product.isAvailable,
                    // Offers & Bundles
                    isFeatured: product.isFeatured,
                    discountPrice: product.discountPrice ? Number(product.discountPrice) : undefined,
                    isBundle: product.isBundle,
                    bundleItemIds: product.bundleItems.map(item => item.id)
                }}
            />
        </div>
    )
}
