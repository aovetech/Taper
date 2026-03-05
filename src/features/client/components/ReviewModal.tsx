/**
 * ReviewModal Component
 * 
 * Following SRP: Component only renders UI
 * Star selector + comment field + Google Places redirect
 */

'use client'

import { useState, useCallback } from 'react'
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from '@/components/ui/dialog'
import { createReviewAction } from '../client.actions'

interface ReviewModalProps {
    isOpen: boolean
    onClose: () => void
    orderId: string
    restaurantId: string
    restaurantName: string
    googlePlaceId: string | null
}

export function ReviewModal({
    isOpen,
    onClose,
    orderId,
    restaurantId,
    restaurantName,
    googlePlaceId,
}: ReviewModalProps): React.ReactElement {
    const [rating, setRating] = useState(0)
    const [hoveredRating, setHoveredRating] = useState(0)
    const [comment, setComment] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [isSuccess, setIsSuccess] = useState(false)

    const handleSubmit = useCallback(async () => {
        if (rating === 0) {
            setError('Selecciona una valoración')
            return
        }

        setIsSubmitting(true)
        setError(null)

        const result = await createReviewAction({
            orderId,
            restaurantId,
            rating,
            comment: comment.trim() || undefined,
        })

        setIsSubmitting(false)

        if (result.success) {
            setIsSuccess(true)
        } else {
            setError(result.error ?? 'Error desconocido')
        }
    }, [orderId, restaurantId, rating, comment])

    const handleClose = useCallback(() => {
        // Reset state on close
        setRating(0)
        setHoveredRating(0)
        setComment('')
        setError(null)
        setIsSuccess(false)
        onClose()
    }, [onClose])

    const googleUrl = googlePlaceId
        ? `https://search.google.com/local/writereview?placeid=${googlePlaceId}`
        : null

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>
                        {isSuccess ? '¡Gracias por tu reseña!' : `Reseña — ${restaurantName}`}
                    </DialogTitle>
                    <DialogDescription>
                        {isSuccess
                            ? 'Tu valoración ha sido guardada correctamente.'
                            : 'Comparte tu experiencia con este restaurante.'
                        }
                    </DialogDescription>
                </DialogHeader>

                {isSuccess ? (
                    <div className="flex flex-col items-center gap-4 py-4">
                        <div className="text-5xl">🎉</div>
                        <div className="flex gap-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <span
                                    key={star}
                                    className={`text-2xl ${star <= rating ? 'text-amber-400' : 'text-muted'}`}
                                >
                                    ★
                                </span>
                            ))}
                        </div>
                        {googleUrl && (
                            <a
                                href={googleUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-2 inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors"
                            >
                                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
                                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                                </svg>
                                Dejar reseña en Google
                            </a>
                        )}
                    </div>
                ) : (
                    <div className="space-y-4 py-2">
                        {/* Star selector */}
                        <div>
                            <label className="text-sm font-medium text-foreground mb-2 block">
                                Valoración
                            </label>
                            <div className="flex gap-1">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <button
                                        key={star}
                                        type="button"
                                        onClick={() => setRating(star)}
                                        onMouseEnter={() => setHoveredRating(star)}
                                        onMouseLeave={() => setHoveredRating(0)}
                                        className="text-3xl transition-transform hover:scale-110 focus:outline-none"
                                    >
                                        <span
                                            className={
                                                star <= (hoveredRating || rating)
                                                    ? 'text-amber-400'
                                                    : 'text-muted-foreground/30'
                                            }
                                        >
                                            ★
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Comment field */}
                        <div>
                            <label className="text-sm font-medium text-foreground mb-2 block">
                                Comentario (opcional)
                            </label>
                            <textarea
                                value={comment}
                                onChange={(e) => setComment(e.target.value)}
                                placeholder="¿Cómo fue tu experiencia?"
                                rows={3}
                                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 resize-none"
                            />
                        </div>

                        {error && (
                            <p className="text-sm text-destructive">{error}</p>
                        )}
                    </div>
                )}

                <DialogFooter>
                    {isSuccess ? (
                        <button
                            onClick={handleClose}
                            className="px-4 py-2 rounded-lg bg-secondary text-secondary-foreground text-sm font-medium hover:bg-secondary/80 transition-colors"
                        >
                            Cerrar
                        </button>
                    ) : (
                        <>
                            <button
                                onClick={handleClose}
                                className="px-4 py-2 rounded-lg bg-secondary text-secondary-foreground text-sm font-medium hover:bg-secondary/80 transition-colors"
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={handleSubmit}
                                disabled={isSubmitting || rating === 0}
                                className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                            >
                                {isSubmitting ? (
                                    <>
                                        <span className="h-4 w-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                                        Guardando...
                                    </>
                                ) : (
                                    'Guardar Reseña'
                                )}
                            </button>
                        </>
                    )}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
