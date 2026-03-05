import { ProductForm } from '@/features/restaurant/components/product-form'
import prisma from '@/lib/db'

export const dynamic = 'force-dynamic';

export default async function NewProductPage({ params }: { params: { id: string } }) {
    const products = await prisma.product.findMany({
        where: { restaurantId: params.id },
        select: { id: true, name: true, price: true },
        orderBy: { name: 'asc' }
    })

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold">Añadir Producto</h1>
                <p className="text-muted-foreground mt-2">
                    Crea un nuevo producto para este restaurante
                </p>
            </div>

            <ProductForm
                mode="create"
                restaurantId={params.id}
                restaurantProducts={products.map(p => ({
                    id: p.id,
                    name: p.name,
                    price: Number(p.price)
                }))}
            />
        </div>
    )
}
