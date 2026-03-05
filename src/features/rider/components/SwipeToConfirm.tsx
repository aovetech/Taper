'use client'

import { useState, useRef, useCallback } from 'react'

interface SwipeToConfirmProps {
    onConfirm: () => void
    label?: string
    isPending?: boolean
}

export default function SwipeToConfirm({
    onConfirm,
    label = 'Deslizar para Completar',
    isPending = false,
}: SwipeToConfirmProps) {
    const [dragX, setDragX] = useState(0)
    const [isDragging, setIsDragging] = useState(false)
    const trackRef = useRef<HTMLDivElement>(null)
    const thumbWidth = 56

    const handleStart = useCallback(
        (clientX: number) => {
            if (isPending) return
            setIsDragging(true)
        },
        [isPending]
    )

    const handleMove = useCallback(
        (clientX: number) => {
            if (!isDragging || !trackRef.current || isPending) return
            const trackRect = trackRef.current.getBoundingClientRect()
            const maxX = trackRect.width - thumbWidth - 8
            const newX = Math.max(0, Math.min(clientX - trackRect.left - thumbWidth / 2, maxX))
            setDragX(newX)
        },
        [isDragging, isPending]
    )

    const handleEnd = useCallback(() => {
        if (!trackRef.current || isPending) return
        setIsDragging(false)
        const trackRect = trackRef.current.getBoundingClientRect()
        const maxX = trackRect.width - thumbWidth - 8
        const threshold = maxX * 0.85

        if (dragX >= threshold) {
            setDragX(maxX)
            onConfirm()
        } else {
            setDragX(0)
        }
    }, [dragX, onConfirm, isPending])

    return (
        <div
            ref={trackRef}
            className="relative w-full h-16 rounded-full overflow-hidden flex items-center cursor-pointer shadow-inner select-none"
            style={{
                backgroundColor: 'var(--rider-surface-deep)',
                border: '1px solid var(--rider-accent-border)',
            }}
            onMouseMove={(e) => handleMove(e.clientX)}
            onMouseUp={handleEnd}
            onMouseLeave={() => {
                if (isDragging) handleEnd()
            }}
            onTouchMove={(e) => handleMove(e.touches[0].clientX)}
            onTouchEnd={handleEnd}
        >
            {/* Background Text */}
            <div className="absolute inset-0 flex items-center justify-center z-0">
                {isPending ? (
                    <span className="font-bold uppercase tracking-widest text-sm animate-pulse" style={{ color: 'var(--rider-accent)' }}>
                        Procesando...
                    </span>
                ) : (
                    <>
                        <span className="font-bold uppercase tracking-widest text-sm opacity-40" style={{ color: 'var(--rider-accent)' }}>
                            {label}
                        </span>
                        <span className="material-icons text-sm ml-1 opacity-40" style={{ color: 'var(--rider-accent)' }}>
                            chevron_right
                        </span>
                        <span className="material-icons text-sm -ml-1 opacity-30" style={{ color: 'var(--rider-accent)' }}>
                            chevron_right
                        </span>
                        <span className="material-icons text-sm -ml-1 opacity-20" style={{ color: 'var(--rider-accent)' }}>
                            chevron_right
                        </span>
                    </>
                )}
            </div>

            {/* Progress Fill */}
            <div
                className="absolute left-0 top-0 bottom-0 rounded-l-full transition-all"
                style={{
                    backgroundColor: 'var(--rider-accent-muted)',
                    width: `${dragX + thumbWidth}px`,
                    transition: isDragging ? 'none' : 'width 0.3s ease',
                }}
            />

            {/* Draggable Thumb */}
            <div
                className="h-14 w-14 rounded-full ml-1 z-10 flex items-center justify-center cursor-grab active:cursor-grabbing"
                style={{
                    backgroundColor: 'var(--rider-accent)',
                    boxShadow: '0 0 15px var(--rider-accent-muted)',
                    transform: `translateX(${dragX}px)`,
                    transition: isDragging ? 'none' : 'transform 0.3s ease',
                }}
                onMouseDown={(e) => handleStart(e.clientX)}
                onTouchStart={(e) => handleStart(e.touches[0].clientX)}
            >
                {isPending ? (
                    <span className="material-icons text-xl animate-spin" style={{ color: 'var(--rider-bg)' }}>
                        autorenew
                    </span>
                ) : (
                    <span className="material-icons text-2xl font-bold" style={{ color: 'var(--rider-bg)' }}>
                        arrow_forward
                    </span>
                )}
            </div>
        </div>
    )
}
