'use client';

import { useFormState, useFormStatus } from 'react-dom';
import { authenticate } from '@/features/auth/auth.actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader } from '@/components/ui/card';
import { AlertCircle, Store, ShoppingBag, MapPin } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

export const dynamic = 'force-dynamic';

export default function LoginPage() {
    const [errorMessage, dispatch] = useFormState(authenticate, undefined);

    return (
        <div className="flex min-h-screen w-full items-center justify-center bg-gray-50 dark:bg-gray-950 px-4 relative overflow-hidden">
            {/* Decorative Background layer (matches Hero aesthetic) */}
            <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none flex items-center justify-center">
                {/* Center Glow */}
                <div className="absolute w-[800px] h-[800px] bg-primary/10 rounded-full blur-[100px] opacity-70"></div>

                {/* Floating Icons */}
                <div className="absolute top-[15%] left-[15%] text-primary/20 rotate-12 animate-pulse hidden md:block">
                    <Store size={80} />
                </div>
                <div className="absolute bottom-[15%] right-[15%] text-amber-500/20 -rotate-12 animate-bounce hidden md:block">
                    <ShoppingBag size={80} />
                </div>
                <div className="absolute top-[20%] right-[20%] text-primary/30 rotate-45 hidden md:block">
                    <MapPin size={60} />
                </div>
            </div>

            {/* Login Card */}
            <Card className="w-full max-w-md z-10 border-border/50 shadow-2xl bg-background/80 backdrop-blur-xl rounded-2xl overflow-hidden">
                <CardHeader className="space-y-2 pb-6 pt-8 bg-accent/20 dark:bg-accent/5 border-b border-border/50">
                    <div className="flex justify-center mb-2">
                        {/* We use img to easily load the SVG from public folder */}
                        <img src="/logo.svg" alt="Táper Logo" className="h-16 w-auto drop-shadow-sm hover:scale-105 transition-transform" />
                    </div>
                    <CardDescription className="text-center text-base font-medium text-foreground/80">
                        Accede a tu cuenta de delivery
                    </CardDescription>
                </CardHeader>

                <CardContent className="pt-8 px-6 pb-8">
                    <form action={dispatch} className="space-y-5">
                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                type="email"
                                name="email"
                                placeholder="tu@email.com"
                                className="bg-background focus-visible:ring-primary"
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="password">Contraseña</Label>
                            <Input
                                id="password"
                                type="password"
                                name="password"
                                className="bg-background focus-visible:ring-primary"
                                placeholder="••••••••"
                                required
                                minLength={6}
                            />
                        </div>

                        <div
                            className="flex h-5 items-center space-x-1"
                            aria-live="polite"
                            aria-atomic="true"
                        >
                            {errorMessage && (
                                <>
                                    <AlertCircle className="h-4 w-4 text-red-500" />
                                    <p className="text-sm text-red-500 font-medium">{errorMessage}</p>
                                </>
                            )}
                        </div>

                        <LoginButton />
                    </form>

                    <div className="mt-6 text-center text-sm">
                        <p className="text-muted-foreground">
                            ¿Aún no tienes cuenta?{' '}
                            <Link href="/" className="text-primary font-semibold hover:underline">
                                Regresar al inicio
                            </Link>
                        </p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

function LoginButton() {
    const { pending } = useFormStatus();

    return (
        <Button
            className="w-full font-bold text-primary-foreground text-md h-11 transition-all hover:scale-[1.02]"
            aria-disabled={pending}
            disabled={pending}
        >
            {pending ? 'Ingresando...' : 'Iniciar Sesión'}
        </Button>
    );
}
