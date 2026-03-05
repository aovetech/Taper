import { signOut } from '@/auth';

export function LogoutButton() {
    return (
        <form
            action={async () => {
                'use server';
                await signOut();
            }}
        >
            <button
                type="submit"
                className="text-sm font-medium bg-transparent text-primary-foreground border-2 border-primary-foreground hover:bg-primary-foreground hover:text-primary px-3 py-1.5 rounded-lg flex items-center gap-2 shadow-sm transition-all"
            >
                <span>Cerrar Sesión</span>
            </button>
        </form>
    );
}
