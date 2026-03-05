/**
 * Cart Service
 *
 * Following SRP: Service handles data retrieval only.
 * Mutations remain in cart.actions.ts.
 */

import { auth } from '@/auth';
import prisma from '@/lib/db';
import { Cart } from './cart.types';

/**
 * Get the current user's cart with all items.
 * Serializes Prisma Decimal types to plain numbers for client components.
 */
export async function getCart(): Promise<Cart | null> {
    const session = await auth();

    if (!session?.user?.id) {
        return null;
    }

    const cart = await prisma.cart.findUnique({
        where: { userId: session.user.id },
        include: {
            items: {
                include: {
                    product: true,
                },
                orderBy: {
                    product: {
                        name: 'asc'
                    }
                }
            },
        },
    });

    if (!cart) return null;

    // Serialize Decimal to number for client components
    const serializedCart: Cart = {
        ...cart,
        items: cart.items.map((item) => ({
            ...item,
            product: {
                ...item.product,
                price: item.product.price.toNumber(),
                discountPrice: item.product.discountPrice ? item.product.discountPrice.toNumber() : null,
            },
        })),
    };

    return serializedCart;
}
