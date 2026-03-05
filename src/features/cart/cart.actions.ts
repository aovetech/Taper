/**
 * Cart Server Actions
 * 
 * Following SRP: Actions handle data mutations only.
 * Data retrieval is in cart.service.ts.
 */

'use server';

import { auth } from '@/auth';
import prisma from '@/lib/db';
import { revalidatePath } from 'next/cache';

/**
 * Add a product to the cart
 * If the product already exists, increment quantity
 */
export async function addToCart(productId: string): Promise<{ success: boolean }> {
    const session = await auth();

    if (!session?.user?.id) {
        throw new Error('Debes iniciar sesión para agregar al carrito');
    }

    // 1. Get or create cart
    let cart = await prisma.cart.findUnique({
        where: { userId: session.user.id },
    });

    if (!cart) {
        cart = await prisma.cart.create({
            data: { userId: session.user.id },
        });
    }

    // 2. Check if item exists in cart
    const existingItem = await prisma.cartItem.findUnique({
        where: {
            cartId_productId: {
                cartId: cart.id,
                productId: productId,
            },
        },
    });

    if (existingItem) {
        // 3a. Increment quantity
        await prisma.cartItem.update({
            where: { id: existingItem.id },
            data: { quantity: existingItem.quantity + 1 },
        });
    } else {
        // 3b. Add new item
        await prisma.cartItem.create({
            data: {
                cartId: cart.id,
                productId: productId,
                quantity: 1,
            },
        });
    }

    revalidatePath('/'); // Revalidate to show cart update
    return { success: true };
}

/**
 * Update the quantity of a cart item
 * If quantity is 0 or less, remove the item
 */
export async function updateQuantity(cartItemId: string, quantity: number): Promise<void> {
    const session = await auth();
    if (!session?.user) throw new Error('Unauthorized');

    if (quantity <= 0) {
        // Remove item if quantity is 0 or less
        await prisma.cartItem.delete({
            where: { id: cartItemId },
        });
    } else {
        await prisma.cartItem.update({
            where: { id: cartItemId },
            data: { quantity },
        });
    }

    revalidatePath('/');
}

/**
 * Remove an item from the cart
 */
export async function removeFromCart(cartItemId: string): Promise<void> {
    const session = await auth();
    if (!session?.user) throw new Error('Unauthorized');

    await prisma.cartItem.delete({
        where: { id: cartItemId },
    });

    revalidatePath('/');
}
