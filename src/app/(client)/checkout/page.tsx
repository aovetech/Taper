import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import { getCart } from '@/features/cart/cart.service'
import prisma from '@/lib/db'
import CheckoutClient from './CheckoutClient'

export const dynamic = 'force-dynamic';

export default async function CheckoutPage() {
    const session = await auth()

    if (!session?.user?.id) {
        redirect('/login')
    }

    const cart = await getCart()

    if (!cart || cart.items.length === 0) {
        redirect('/')
    }

    // Get restaurant name from first item
    const restaurantId = cart.items[0].product.restaurantId
    const restaurant = await prisma.restaurant.findUnique({
        where: { id: restaurantId },
        select: { name: true },
    })

    return (
        <CheckoutClient
            cart={cart}
            restaurantName={restaurant?.name || 'Restaurante'}
        />
    )
}
