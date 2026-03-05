/**
 * Cart Sheet Component (Sidebar)
 * 
 * Following SRP: Component is "dumb" - only renders UI
 * All business logic is in useCart hook
 * Following Composition Pattern: Small, focused component
 */

'use client';

import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { ShoppingCart, Plus, Minus, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useCart } from '../hooks/useCart';
import { Cart } from '../cart.types';

export function CartSheet({ cart }: { cart: Cart | null }) {
    const router = useRouter();
    // All logic is in the custom hook
    const {
        items,
        total,
        totalItems,
        isPending,
        isOpen,
        setIsOpen,
        incrementQuantity,
        decrementQuantity,
        handleRemove,
    } = useCart(cart);

    return (
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
                <Button variant="outline" size="icon" className="relative bg-transparent border-2 border-primary-foreground text-primary-foreground hover:bg-primary-foreground hover:text-primary shadow-sm transition-all">
                    <ShoppingCart className="h-4 w-4" />
                    {totalItems > 0 && (
                        <span className="absolute -top-2 -right-2 bg-primary-foreground text-primary text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                            {totalItems}
                        </span>
                    )}
                </Button>
            </SheetTrigger>
            <SheetContent className="flex flex-col w-full sm:max-w-lg h-[100dvh]">
                <SheetHeader>
                    <SheetTitle>Tu Carrito ({totalItems} items)</SheetTitle>
                </SheetHeader>

                <div className="mt-6 flex flex-col gap-4 flex-1 overflow-y-auto min-h-0 pr-2 pb-2">
                    {items.length === 0 ? (
                        <div className="text-center text-muted-foreground py-10">
                            Tu carrito está vacío 🛒
                        </div>
                    ) : (
                        items.map((item) => (
                            <div key={item.id} className="flex gap-4 border-b pb-4">
                                {item.product.imageUrl && (
                                    <img
                                        src={item.product.imageUrl}
                                        alt={item.product.name}
                                        className="h-16 w-16 object-cover rounded"
                                    />
                                )}
                                <div className="flex-1">
                                    <h4 className="font-semibold text-sm">{item.product.name}</h4>
                                    <p className="text-sm text-muted-foreground">
                                        {Number(item.product.price).toFixed(2)}€
                                    </p>
                                    <div className="flex items-center gap-2 mt-2">
                                        <Button
                                            variant="outline"
                                            size="icon"
                                            className="h-6 w-6"
                                            onClick={() => decrementQuantity(item.id, item.quantity)}
                                            disabled={isPending}
                                        >
                                            <Minus className="h-3 w-3" />
                                        </Button>
                                        <span className="text-sm w-4 text-center">{item.quantity}</span>
                                        <Button
                                            variant="outline"
                                            size="icon"
                                            className="h-6 w-6"
                                            onClick={() => incrementQuantity(item.id, item.quantity)}
                                            disabled={isPending}
                                        >
                                            <Plus className="h-3 w-3" />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-6 w-6 ml-auto text-destructive"
                                            onClick={() => handleRemove(item.id)}
                                            disabled={isPending}
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {items.length > 0 && (
                    <div className="border-t pt-4 mt-auto pb-6 shrink-0">
                        <div className="flex justify-between font-bold text-lg mb-4">
                            <span>Subtotal</span>
                            <span>{total.toFixed(2)}€</span>
                        </div>
                        <p className="text-xs text-muted-foreground mb-3">
                            Gastos de envío y servicio se calculan en el checkout
                        </p>
                        <Button
                            className="w-full"
                            size="lg"
                            disabled={isPending}
                            onClick={() => {
                                setIsOpen(false);
                                router.push('/checkout');
                            }}
                        >
                            Finalizar Pedido →
                        </Button>
                    </div>
                )}
            </SheetContent>
        </Sheet>
    );
}
