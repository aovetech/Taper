'use client';

import { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface MobileSidebarToggleProps {
    children: React.ReactNode;
}

/**
 * A toggle button + collapsible container for mobile navigation.
 * SRP: Only manages the open/close state of the mobile sidebar.
 * Uses a fixed-position overlay that slides down from below the mobile header.
 */
export function MobileSidebarToggle({ children }: MobileSidebarToggleProps): React.ReactElement {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="p-2 rounded-lg hover:bg-gray-800 transition-colors"
                aria-label={isOpen ? 'Cerrar menú' : 'Abrir menú'}
            >
                {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>

            {isOpen && (
                <>
                    {/* Backdrop to close menu on tap outside */}
                    <div
                        className="fixed inset-0 z-40 bg-black/30"
                        onClick={() => setIsOpen(false)}
                    />
                    {/* Menu panel — slides in directly below the children container */}
                    <div
                        className="fixed left-0 right-0 top-[56px] z-50 bg-gray-900 border-t border-gray-800 shadow-2xl rounded-b-xl"
                        onClick={() => setIsOpen(false)}
                    >
                        {children}
                    </div>
                </>
            )}
        </>
    );
}
