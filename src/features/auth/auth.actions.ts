'use server';

import { signIn } from '@/auth';
import { AuthError } from 'next-auth';
import prisma from '@/lib/db';

// ─── Lookup Table (Configuration-over-Logic) ──────────────────
const ROLE_HOME_ROUTES: Record<string, string> = {
    RIDER: '/rider/dashboard',
    RESTAURANT: '/partner',
    ADMIN: '/admin',
    CLIENT: '/',
};

/**
 * Authenticate a user and redirect to their role-specific home page.
 *
 * SRP: This action only handles the sign-in flow and role-based redirect.
 * The actual credential validation lives in auth.ts (Credentials provider).
 */
export async function authenticate(
    prevState: string | undefined,
    formData: FormData,
): Promise<string | undefined> {
    try {
        const email = formData.get('email') as string;

        // Look up the user's role to determine the redirect target
        const user = email
            ? await prisma.user.findUnique({
                where: { email },
                select: { role: true },
            })
            : null;

        const redirectTo = (user?.role && ROLE_HOME_ROUTES[user.role]) || '/';

        await signIn('credentials', {
            ...Object.fromEntries(formData),
            redirectTo,
        });
    } catch (error) {
        if (error instanceof AuthError) {
            switch (error.type) {
                case 'CredentialsSignin':
                    return 'Credenciales inválidas.';
                default:
                    return 'Algo salió mal.';
            }
        }
        throw error;
    }
}
