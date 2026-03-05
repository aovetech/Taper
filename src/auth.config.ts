import type { NextAuthConfig } from 'next-auth';

// ─── Lookup Tables (Configuration-over-Logic) ─────────────────

/** Home route for each role — used when redirecting from login pages */
const ROLE_HOME_ROUTES: Record<string, string> = {
    RIDER: '/rider/dashboard',
    RESTAURANT: '/partner',
    ADMIN: '/admin',
    CLIENT: '/',
};

/**
 * Route protection rules: Maps each protected route prefix to
 * the set of roles that are authorized to access it.
 *
 * If a role is NOT in the allowed set, they'll be redirected to
 * their ROLE_HOME_ROUTES entry.
 */
const PROTECTED_ROUTE_ROLES: Record<string, string[]> = {
    '/admin': ['ADMIN'],
    '/partner': ['RESTAURANT', 'ADMIN'],
    '/rider': ['RIDER', 'ADMIN'],
    '/account': ['CLIENT', 'ADMIN'],
};

// ─── Helper Functions ─────────────────────────────────────────

/** Get the home route for a given role */
function getHomeRoute(role: string | undefined): string {
    return (role && ROLE_HOME_ROUTES[role]) || '/';
}

/**
 * Check if a pathname falls under a protected prefix and
 * whether the given role is authorized for it.
 *
 * Returns:
 *   null — path is not protected (public)
 *   true — role is authorized
 *   false — role is NOT authorized
 */
function checkRouteAuthorization(pathname: string, role: string | undefined): boolean | null {
    for (const [prefix, allowedRoles] of Object.entries(PROTECTED_ROUTE_ROLES)) {
        if (pathname.startsWith(prefix)) {
            return allowedRoles.includes(role || '');
        }
    }
    return null; // Not a protected route
}

// ─── Auth Configuration ───────────────────────────────────────

export const authConfig = {
    pages: {
        signIn: '/login',
    },
    callbacks: {
        authorized({ auth, request: nextUrl }) {
            const isLoggedIn = !!auth?.user;
            const pathname = nextUrl.nextUrl.pathname;
            const userRole = (auth?.user as { role?: string })?.role;

            // ── Special case: /rider/login (unauthenticated access allowed) ──
            if (pathname === '/rider/login') {
                if (isLoggedIn) {
                    return Response.redirect(new URL(getHomeRoute(userRole), nextUrl.nextUrl));
                }
                return true;
            }

            // ── Rider routes: redirect unauthenticated to /rider/login (not /login) ──
            if (pathname.startsWith('/rider') && !isLoggedIn) {
                return Response.redirect(new URL('/rider/login', nextUrl.nextUrl));
            }

            // ── Protected routes: check authorization via lookup table ──
            const routeAuth = checkRouteAuthorization(pathname, userRole);
            if (routeAuth !== null) {
                if (!isLoggedIn) return false;
                if (!routeAuth) {
                    return Response.redirect(new URL(getHomeRoute(userRole), nextUrl.nextUrl));
                }
                return true;
            }

            // ── Login page: redirect authenticated users to their home ──
            if (isLoggedIn && pathname === '/login') {
                return Response.redirect(new URL(getHomeRoute(userRole), nextUrl.nextUrl));
            }

            // ── Rider on non-rider pages: force redirect to dashboard ──
            if (isLoggedIn && userRole === 'RIDER' && !pathname.startsWith('/rider') && !pathname.startsWith('/api')) {
                return Response.redirect(new URL(ROLE_HOME_ROUTES.RIDER, nextUrl.nextUrl));
            }

            return true;
        },
        jwt({ token, user }) {
            if (user) {
                token.role = user.role;
                token.id = user.id;
            }
            return token;
        },
        session({ session, token }) {
            if (session.user && token) {
                session.user.role = token.role as string;
                session.user.id = token.id as string;
            }
            return session;
        }
    },
    providers: [], // Configured in auth.ts
} satisfies NextAuthConfig;
