import prisma from '@/lib/db'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { RestaurantHero } from '@/features/restaurant/components/restaurant-hero'
import { SidebarNav } from '@/features/restaurant/components/sidebar-nav'
import { UberProductCard } from '@/features/restaurant/components/uber-product-card'
import { PromoBanner } from '@/features/restaurant/components/promo-banner'
import { toId } from '@/features/restaurant/utils/category-utils'

export const dynamic = 'force-dynamic';

export default async function RestaurantDetailPage({ params }: { params: { slug: string } }) {
    const restaurant = await prisma.restaurant.findUnique({
        where: { slug: params.slug },
        include: {
            products: {
                where: { isAvailable: true },
                orderBy: { name: 'asc' }
            }
        }
    })

    if (!restaurant) {
        notFound()
    }

    // Group products by category
    const productsByCategory: Record<string, typeof restaurant.products> = {}

    // Filter featured/discounted products for the "Offers" section
    const featuredProducts = restaurant.products.filter(p =>
        p.isFeatured || (p.discountPrice && Number(p.discountPrice) < Number(p.price))
    )

    // restaurant.products.forEach... (next lines are unchanged but context needed)

    restaurant.products.forEach(product => {
        const category = product.category || 'Otros'
        if (!productsByCategory[category]) {
            productsByCategory[category] = []
        }
        productsByCategory[category].push(product)
    })

    const categories = Object.keys(productsByCategory)

    // Add "Ofertas" to navigation if there are featured products
    const navCategories = featuredProducts.length > 0
        ? ['Ofertas', ...categories]
        : categories

    return (
        <main className="min-h-screen bg-white">
            {/* Back Button */}
            <div className="absolute top-4 left-4 z-50">
                <Link
                    href="/"
                    className="flex items-center gap-2 px-4 py-2 bg-white/90 backdrop-blur-sm rounded-full shadow-lg hover:bg-white transition-colors text-sm font-medium border"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Volver
                </Link>
            </div>

            {/* Hero Section — Full Width */}
            <RestaurantHero
                name={restaurant.name}
                description={restaurant.description}
                address={restaurant.address}
                phone={restaurant.phone}
                imageUrl={restaurant.imageUrl}
                coverVideoUrl={restaurant.coverVideoUrl}
                isVerified={restaurant.isVerified}
                categories={restaurant.categories}
            />

            {/* Menu Content */}
            {categories.length === 0 && featuredProducts.length === 0 ? (
                <div className="text-center py-24">
                    <p className="text-muted-foreground text-lg">
                        Este restaurante aún no tiene productos disponibles.
                    </p>
                </div>
            ) : (
                <>
                    {/* Mobile Navigation (Horizontal Sticky Bar) */}
                    <div className="md:hidden sticky top-16 z-40">
                        <SidebarNav categories={navCategories} mode="mobile" />
                    </div>

                    {/* Contenedor Principal Limitado */}
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">

                        {/* Grid de 2 Columnas para Desktop */}
                        <div className="flex flex-col md:grid md:grid-cols-[240px_1fr] gap-8 lg:gap-12 items-start">

                            {/* COLUMNA IZQUIERDA: Sidebar Sticky (Solo visible en Desktop) */}
                            <aside className="hidden md:block sticky top-24 self-start">
                                <nav className="flex flex-col space-y-2">
                                    <SidebarNav categories={navCategories} mode="desktop" />
                                </nav>
                            </aside>

                            {/* COLUMNA DERECHA: Contenido Principal */}
                            <main className="min-w-0 w-full">
                                {/* Promo Banners */}
                                {restaurant.promoImages.length > 0 && (
                                    <div className="mb-12">
                                        <PromoBanner images={restaurant.promoImages} />
                                    </div>
                                )}

                                <div className="space-y-16 pb-32 md:pb-[40vh]">
                                    {/* Featured/Offers Section */}
                                    {featuredProducts.length > 0 && (
                                        <section
                                            id={toId('Ofertas')}
                                            className="scroll-mt-32 md:scroll-mt-40"
                                        >
                                            <h2 className="text-2xl font-bold mb-6 text-amber-600 flex items-center gap-2">
                                                🔥 Ofertas y Destacados
                                            </h2>
                                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                                                {featuredProducts.map((product) => (
                                                    <UberProductCard
                                                        key={`featured-${product.id}`}
                                                        id={product.id}
                                                        name={product.name}
                                                        description={product.description}
                                                        price={Number(product.price)}
                                                        imageUrl={product.imageUrl}
                                                        discountPrice={product.discountPrice ? Number(product.discountPrice) : undefined}
                                                        isBundle={product.isBundle}
                                                    />
                                                ))}
                                            </div>
                                        </section>
                                    )}

                                    {/* Regular Categories */}
                                    {categories.map((category) => (
                                        <section
                                            key={category}
                                            id={toId(category)}
                                            className="scroll-mt-32 md:scroll-mt-40"
                                        >
                                            <h2 className="text-2xl font-bold mb-6 text-gray-900">
                                                {category}
                                            </h2>

                                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                                                {productsByCategory[category].map((product) => (
                                                    <UberProductCard
                                                        key={product.id}
                                                        id={product.id}
                                                        name={product.name}
                                                        description={product.description}
                                                        price={Number(product.price)}
                                                        imageUrl={product.imageUrl}
                                                        discountPrice={product.discountPrice ? Number(product.discountPrice) : undefined}
                                                        isBundle={product.isBundle}
                                                    />
                                                ))}
                                            </div>
                                        </section>
                                    ))}
                                </div>
                            </main>
                        </div>
                    </div>
                </>
            )}
        </main>
    )
}
