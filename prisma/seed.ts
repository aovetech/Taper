import prisma from '../src/lib/db'
import { createRestaurant } from '../src/features/restaurant/restaurant.service'
import { hash } from 'bcryptjs'

/**
 * Database Seed Script (SAFE VERSION)
 * 
 * This script is non-destructive. It checks if data exists before creating it.
 * It is safe to run multiple times.
 */

async function main() {
    console.log('🌱 Starting database seed (SAFE MODE)...')

    // Hash password dynamically to ensure consistency
    const passwordHash = await hash('123456', 10);

    // ----------------------------------------------------------------------
    // NOTE: Destructive operations commented out to preserve existing data
    // ----------------------------------------------------------------------
    // console.log('🧹 Cleaning existing data...')
    // await prisma.orderItem.deleteMany()
    // await prisma.order.deleteMany()
    // await prisma.product.deleteMany()
    // await prisma.restaurant.deleteMany()
    // await prisma.user.deleteMany()

    // ============================================
    // USERS (Using upsert to be safe)
    // ============================================
    console.log('👤 Checking/Creating users...')

    const adminUser = await prisma.user.upsert({
        where: { email: 'admin@tupper.com' },
        update: {},
        create: {
            email: 'admin@tupper.com',
            name: 'Admin Tupper',
            password: passwordHash,
            role: 'ADMIN',
            phone: '+34600000000',
        },
    })

    const restaurantOwner1 = await prisma.user.upsert({
        where: { email: 'owner1@tupper.com' },
        update: {},
        create: {
            email: 'owner1@tupper.com',
            name: 'Juan García',
            password: passwordHash,
            role: 'RESTAURANT',
            phone: '+34600000001',
        },
    })

    const restaurantOwner2 = await prisma.user.upsert({
        where: { email: 'owner2@tupper.com' },
        update: {},
        create: {
            email: 'owner2@tupper.com',
            name: 'María López',
            password: passwordHash,
            role: 'RESTAURANT',
            phone: '+34600000002',
        },
    })

    const restaurantOwner3 = await prisma.user.upsert({
        where: { email: 'dani@tupper.com' },
        update: {},
        create: {
            email: 'dani@tupper.com',
            name: 'Dani - Doner Kebab',
            password: passwordHash,
            role: 'RESTAURANT',
            phone: '+34600000005',
        },
    })

    const clientUser = await prisma.user.upsert({
        where: { email: 'client@tupper.com' },
        update: {},
        create: {
            email: 'client@tupper.com',
            name: 'Pedro Martínez',
            password: passwordHash,
            role: 'CLIENT',
            phone: '+34600000003',
        },
    })

    const riderUser = await prisma.user.upsert({
        where: { email: 'rider@tupper.com' },
        update: {},
        create: {
            email: 'rider@tupper.com',
            name: 'Carlos Ruiz',
            password: passwordHash,
            role: 'RIDER',
            phone: '+34600000004',
        },
    })

    console.log(`✅ Users checked/created`)

    // ============================================
    // RESTAURANTS (Check existence first)
    // ============================================
    console.log('🍽️  Checking/Creating restaurants...')

    // 1. La Taberna de Bailén
    let taberna = await prisma.restaurant.findUnique({ where: { slug: 'la-taberna-de-bailen' } })
    if (!taberna) {
        console.log('   Creating La Taberna de Bailén...')
        await createRestaurant({
            name: 'La Taberna de Bailén',
            slug: 'la-taberna-de-bailen',
            description: 'Cocina tradicional andaluza con los mejores productos locales',
            address: 'Plaza de la Constitución, 5, 23710 Bailén, Jaén',
            phone: '+34953670001',
            imageUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800',
            location: { lat: 38.0897, lng: -3.7803 },
            ownerId: restaurantOwner1.id,
            categories: ['restaurant'],
            status: 'ACTIVE',
            isVerified: true,
        })
        taberna = await prisma.restaurant.findUnique({ where: { slug: 'la-taberna-de-bailen' } })
    }

    // 2. Pizzería Bella Napoli
    let pizzeria = await prisma.restaurant.findUnique({ where: { slug: 'pizzeria-bella-napoli' } })
    if (!pizzeria) {
        console.log('   Creating Pizzería Bella Napoli...')
        await createRestaurant({
            name: 'Pizzería Bella Napoli',
            slug: 'pizzeria-bella-napoli',
            description: 'Auténtica pizza italiana hecha en horno de leña',
            address: 'Calle Real, 42, 23710 Bailén, Jaén',
            phone: '+34953670002',
            imageUrl: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800',
            location: { lat: 38.0920, lng: -3.7790 },
            ownerId: restaurantOwner2.id,
            categories: ['restaurant', 'pizza'],
            status: 'ACTIVE',
            isVerified: true,
        })
        pizzeria = await prisma.restaurant.findUnique({ where: { slug: 'pizzeria-bella-napoli' } })
    }

    // 3. Dani Doner Kebab
    let kebab = await prisma.restaurant.findUnique({ where: { slug: 'dani-doner-kebab' } })
    if (!kebab) {
        console.log('   Creating Dani Doner Kebab...')
        await createRestaurant({
            name: 'Dani Doner Kebab',
            slug: 'dani-doner-kebab',
            description: 'El mejor kebab de Bailén. Döner, durum, falafel y mucho más.',
            address: 'Calle Bailén Centro, 15, 23710 Bailén, Jaén',
            phone: '+34953670003',
            imageUrl: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=800',
            location: { lat: 38.0905, lng: -3.7795 },
            ownerId: restaurantOwner3.id,
            categories: ['restaurant', 'kebab'],
            status: 'ACTIVE',
            isVerified: true,
        })
        kebab = await prisma.restaurant.findUnique({ where: { slug: 'dani-doner-kebab' } })
    }

    console.log(`✅ Restaurants checked/created`)

    // ============================================
    // PRODUCTS (Only create if restaurant has no products)
    // ============================================
    console.log('🍕 Checking products...')

    if (taberna) {
        const count = await prisma.product.count({ where: { restaurantId: taberna.id } })
        if (count === 0) {
            console.log('   Adding products to La Taberna...')
            await prisma.product.createMany({
                data: [
                    {
                        name: 'Salmorejo Cordobés',
                        description: 'Crema fría de tomate con jamón y huevo',
                        price: 6.50,
                        category: 'Entrantes',
                        isAvailable: true,
                        restaurantId: taberna.id,
                        imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400',
                    },
                    {
                        name: 'Rabo de Toro',
                        description: 'Estofado tradicional andaluz',
                        price: 14.90,
                        category: 'Principales',
                        isAvailable: true,
                        restaurantId: taberna.id,
                        imageUrl: 'https://images.unsplash.com/photo-1432139555190-58524dae6a55?w=400',
                    },
                    {
                        name: 'Flamenquín Cordobés',
                        description: 'Lomo de cerdo enrollado con jamón serrano',
                        price: 12.50,
                        category: 'Principales',
                        isAvailable: true,
                        restaurantId: taberna.id,
                        imageUrl: 'https://images.unsplash.com/photo-1529042410759-befb1204b468?w=400',
                    },
                    {
                        name: 'Tarta de Queso',
                        description: 'Tarta de queso casera con mermelada de frutos rojos',
                        price: 5.50,
                        category: 'Postres',
                        isAvailable: true,
                        restaurantId: taberna.id,
                        imageUrl: 'https://images.unsplash.com/photo-1524351199678-941a58a3df50?w=400',
                    },
                ],
            })
        }
    }

    if (pizzeria) {
        const count = await prisma.product.count({ where: { restaurantId: pizzeria.id } })
        if (count === 0) {
            console.log('   Adding products to Pizzería Bella Napoli...')
            await prisma.product.createMany({
                data: [
                    {
                        name: 'Pizza Margherita',
                        description: 'Tomate, mozzarella, albahaca fresca',
                        price: 9.90,
                        category: 'Pizzas',
                        isAvailable: true,
                        restaurantId: pizzeria.id,
                        imageUrl: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400',
                    },
                    {
                        name: 'Pizza Quattro Formaggi',
                        description: 'Mozzarella, gorgonzola, parmesano, fontina',
                        price: 12.90,
                        category: 'Pizzas',
                        isAvailable: true,
                        restaurantId: pizzeria.id,
                        imageUrl: 'https://images.unsplash.com/photo-1571997478779-2adcbbe9ab2f?w=400',
                    },
                    {
                        name: 'Pizza Diavola',
                        description: 'Tomate, mozzarella, salami picante',
                        price: 11.90,
                        category: 'Pizzas',
                        isAvailable: true,
                        restaurantId: pizzeria.id,
                        imageUrl: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=400',
                    },
                    {
                        name: 'Tiramisú',
                        description: 'Postre italiano tradicional',
                        price: 5.90,
                        category: 'Postres',
                        isAvailable: true,
                        restaurantId: pizzeria.id,
                        imageUrl: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=400',
                    },
                    {
                        name: 'Ensalada Caprese',
                        description: 'Tomate, mozzarella de búfala, albahaca',
                        price: 7.50,
                        category: 'Entrantes',
                        isAvailable: true,
                        restaurantId: pizzeria.id,
                        imageUrl: 'https://images.unsplash.com/photo-1592417817098-8fd3d9eb14a5?w=400',
                    },
                ],
            })
        }
    }

    if (kebab) {
        const count = await prisma.product.count({ where: { restaurantId: kebab.id } })
        if (count === 0) {
            console.log('   Adding products to Dani Doner Kebab...')
            await prisma.product.createMany({
                data: [
                    {
                        name: 'Döner Kebab',
                        description: 'Pan de pita con carne de ternera, lechuga, tomate, cebolla y salsa yogur',
                        price: 5.50,
                        category: 'Kebabs',
                        isAvailable: true,
                        restaurantId: kebab.id,
                        imageUrl: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=400',
                    },
                    {
                        name: 'Durum Roll',
                        description: 'Wrap de tortilla con carne kebab, verduras frescas y salsa especial',
                        price: 6.50,
                        category: 'Kebabs',
                        isAvailable: true,
                        restaurantId: kebab.id,
                        imageUrl: 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=400',
                    },
                    {
                        name: 'Lahmacun',
                        description: 'Pizza turca fina con carne picada, pimiento y perejil',
                        price: 4.90,
                        category: 'Especialidades',
                        isAvailable: true,
                        restaurantId: kebab.id,
                        imageUrl: 'https://images.unsplash.com/photo-1590379492966-e076d8f84c2d?w=400',
                    },
                    {
                        name: 'Plato Falafel',
                        description: 'Croquetas de garbanzos con hummus, ensalada y pan de pita',
                        price: 7.90,
                        category: 'Vegetariano',
                        isAvailable: true,
                        restaurantId: kebab.id,
                        imageUrl: 'https://images.unsplash.com/photo-1593001874117-c99c800e3eb7?w=400',
                    },
                    {
                        name: 'Patatas con Salsa',
                        description: 'Patatas fritas crujientes con salsa yogur y salsa picante',
                        price: 3.50,
                        category: 'Acompañamientos',
                        isAvailable: true,
                        restaurantId: kebab.id,
                        imageUrl: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400',
                    },
                ],
            })
        }
    }

    console.log(`✅ Products checked`)

    // ============================================
    // SAMPLE ORDER (Only if none exist for taberna)
    // ============================================
    // Skip checking for now, just don't create duplicates blindly
    // Or just skip for safety to avoid cluttering new runs
    console.log('📦 Skipping sample order creation in safe mode')

    console.log('\n🎉 Database seeded successfully (SAFE MODE)!')
}

main()
    .then(async () => {
        await prisma.$disconnect()
    })
    .catch(async (e) => {
        console.error('❌ Error seeding database:', e)
        await prisma.$disconnect()
        process.exit(1)
    })
