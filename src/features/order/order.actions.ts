/**
 * Order Server Actions
 * 
 * Following SRP: Actions handle order creation and mutations
 * Server Actions pattern for Next.js 14 App Router
 */

'use server';

import { auth } from '@/auth';
import prisma from '@/lib/db';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { getCart } from '@/features/cart/cart.service';
import { CartItem } from '@/features/cart/cart.types';
import { OrderStatus } from '@prisma/client';
import {
    DELIVERY_FEE,
    SERVICE_FEE_RATE,
    ORDER_NUMBER_PREFIX,
    VALID_TRANSITIONS,
} from './order.constants';

/**
 * Place an order from the current cart
 * Uses transaction to ensure atomicity
 */
export async function placeOrder(data: {
    deliveryAddress: string;
    deliveryNotes?: string;
    riderTip?: number;
}): Promise<void> {
    const session = await auth();

    if (!session?.user?.id) {
        throw new Error('Debes iniciar sesión para realizar un pedido');
    }

    if (!data.deliveryAddress || data.deliveryAddress.trim().length < 5) {
        throw new Error('Debes proporcionar una dirección de entrega válida');
    }

    const cart = await getCart();

    if (!cart || cart.items.length === 0) {
        throw new Error('El carrito está vacío');
    }

    // Calculate price breakdown
    const subtotal = cart.items.reduce((acc: number, item: CartItem) => {
        return acc + (Number(item.product.price) * item.quantity);
    }, 0);

    const deliveryFee = DELIVERY_FEE;
    const serviceFee = Math.round(subtotal * SERVICE_FEE_RATE * 100) / 100;
    const riderTip = data.riderTip ?? 0;
    const totalAmount = subtotal + deliveryFee + serviceFee + riderTip;

    // We assume all items are from the same restaurant for simplicity in this MVP
    const restaurantId = cart.items[0].product.restaurantId;

    // Transaction: Create Order, Create OrderItems, Clear Cart
    const order = await prisma.$transaction(async (tx) => {
        // 1. Create Order with full price breakdown
        const newOrder = await tx.order.create({
            data: {
                orderNumber: `${ORDER_NUMBER_PREFIX}-${Date.now()}`,
                subtotal: subtotal,
                deliveryFee: deliveryFee,
                serviceFee: serviceFee,
                riderTip: riderTip,
                totalAmount: totalAmount,
                status: 'PENDING',
                deliveryAddress: data.deliveryAddress.trim(),
                deliveryNotes: data.deliveryNotes?.trim() || null,
                customerId: session.user.id,
                restaurantId: restaurantId,
                items: {
                    create: cart.items.map((item: CartItem) => ({
                        quantity: item.quantity,
                        price: item.product.price, // Store snapshot of price
                        productId: item.product.id
                    }))
                }
            }
        });

        // 2. Clear Cart Items
        await tx.cartItem.deleteMany({
            where: {
                cartId: cart.id
            }
        });

        return newOrder;
    });

    redirect(`/orders/${order.id}`);
}


/**
 * Update the status of an order
 * 
 * Security: Validates that the logged-in restaurant owner
 * only modifies orders belonging to their own restaurant.
 * 
 * @param orderId - The order ID to update
 * @param newStatus - The new status to transition to
 */
export async function updateOrderStatusAction(
    orderId: string,
    newStatus: OrderStatus
): Promise<{ success: boolean; error?: string }> {
    const session = await auth();

    if (!session?.user?.id) {
        return { success: false, error: 'No autenticado' };
    }

    if (session.user.role !== 'RESTAURANT' && session.user.role !== 'ADMIN') {
        return { success: false, error: 'No tienes permiso para gestionar pedidos' };
    }

    // Find the restaurant owned by this user
    const restaurant = await prisma.restaurant.findUnique({
        where: { ownerId: session.user.id },
        select: { id: true },
    });

    if (!restaurant && session.user.role !== 'ADMIN') {
        return { success: false, error: 'No tienes un restaurante asignado' };
    }

    // Find the order and validate ownership
    const order = await prisma.order.findUnique({
        where: { id: orderId },
        select: { id: true, status: true, restaurantId: true },
    });

    if (!order) {
        return { success: false, error: 'Pedido no encontrado' };
    }

    // Ownership check: restaurant owner can only modify their own orders
    if (session.user.role === 'RESTAURANT' && restaurant && order.restaurantId !== restaurant.id) {
        return { success: false, error: 'No tienes permiso para modificar este pedido' };
    }

    // Validate status transition
    const allowedTransitions = VALID_TRANSITIONS[order.status];
    if (!allowedTransitions.includes(newStatus)) {
        return {
            success: false,
            error: `Transición no válida: ${order.status} → ${newStatus}`,
        };
    }

    // Update order status with timestamp logic
    const updateData: { status: OrderStatus; readyAt?: Date } = { status: newStatus };

    if (newStatus === 'READY_FOR_PICKUP') {
        updateData.readyAt = new Date();
    }

    await prisma.order.update({
        where: { id: orderId },
        data: updateData,
    });

    revalidatePath('/partner/orders');

    return { success: true };
}

/**
 * Set delay status for an order
 * Used by merchants to ping riders or flag issues
 */
export async function setOrderDelayAction(
    orderId: string,
    isDelayed: boolean,
    message?: string
): Promise<{ success: boolean; error?: string }> {
    const session = await auth();

    if (!session?.user?.id || (session.user.role !== 'RESTAURANT' && session.user.role !== 'ADMIN')) {
        return { success: false, error: 'No autorizado' };
    }

    try {
        await prisma.order.update({
            where: { id: orderId },
            data: {
                isDelayed,
                delayMessage: message || null,
            },
        });
        revalidatePath('/partner/orders');
        return { success: true };
    } catch (error) {
        console.error('Error setting order delay:', error);
        return { success: false, error: 'Error al actualizar el estado de retraso' };
    }
}

/**
 * Archive an order to remove it from the active Kanban board
 * 
 * Used when a delivered order is acknowledged by the restaurant
 */
export async function archiveOrderAction(orderId: string): Promise<{ success: boolean; error?: string }> {
    const session = await auth();

    if (!session?.user?.id || (session.user.role !== 'RESTAURANT' && session.user.role !== 'ADMIN')) {
        return { success: false, error: 'No autorizado' };
    }

    try {
        await prisma.order.update({
            where: { id: orderId },
            data: { isArchived: true },
        });
        revalidatePath('/partner/orders');
        return { success: true };
    } catch (error) {
        console.error('Error archiving order:', error);
        return { success: false, error: 'Error al archivar el pedido' };
    }
}
