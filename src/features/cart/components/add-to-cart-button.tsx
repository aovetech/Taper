/**
 * Add to Cart Button Component
 * 
 * Following SRP: Component handles UI only
 * Server action handles the mutation
 */

'use client';

import { Button } from '@/components/ui/button';
import { addToCart } from '../cart.actions';
import { useTransition } from 'react';
import { ShoppingBag, Plus } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';

interface AddToCartButtonProps {
    productId: string
    variant?: 'default' | 'floating'
}

export function AddToCartButton({ productId, variant = 'default' }: AddToCartButtonProps) {
    const [isPending, startTransition] = useTransition();
    const router = useRouter();

    const handleAdd = () => {
        startTransition(async () => {
            try {
                await addToCart(productId);
            } catch (e) {
                // If error (e.g. not logged in), redirect to login with callback
                const returnUrl = encodeURIComponent(window.location.pathname);
                router.push(`/login?callbackUrl=${returnUrl}`);
            }
        });
    };

    if (variant === 'floating') {
        return (
            <button
                onClick={handleAdd}
                disabled={isPending}
                className={cn(
                    "w-12 h-12 rounded-full bg-primary text-primary-foreground shadow-lg hover:shadow-xl transition-all hover:scale-110 flex items-center justify-center",
                    isPending && "opacity-50 cursor-not-allowed"
                )}
                aria-label="Agregar al carrito"
            >
                {isPending ? (
                    <span className="animate-spin">⏳</span>
                ) : (
                    <Plus className="h-6 w-6" />
                )}
            </button>
        );
    }

    return (
        <Button
            onClick={handleAdd}
            disabled={isPending}
            className="w-full gap-2"
        >
            {isPending ? (
                <span className="animate-pulse">Agregando...</span>
            ) : (
                <>
                    <ShoppingBag className="h-4 w-4" />
                    Agregar al Carrito
                </>
            )}
        </Button>
    );
}
