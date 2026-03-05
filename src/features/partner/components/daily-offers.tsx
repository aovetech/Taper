'use client'

import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Star, StarOff, Loader2, Package, Plus, Trash2, X } from 'lucide-react'
import {
    toggleProductFeaturedAction,
    createBundleOfferAction,
    deleteBundleOfferAction,
} from '@/features/partner/partner.actions'
import type { FeaturedProduct } from '@/features/partner/partner.service'
import { useRouter } from 'next/navigation'

interface DailyOffersProps {
    products: FeaturedProduct[]
}

export function DailyOffers({ products }: DailyOffersProps): React.ReactElement {
    const router = useRouter()
    const [isPending, startTransition] = useTransition()
    const [editingId, setEditingId] = useState<string | null>(null)
    const [discountInput, setDiscountInput] = useState('')
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState<string | null>(null)

    // Bundle creator state
    const [showBundleCreator, setShowBundleCreator] = useState(false)
    const [bundleName, setBundleName] = useState('')
    const [bundlePrice, setBundlePrice] = useState('')
    const [selectedBundleIds, setSelectedBundleIds] = useState<string[]>([])

    const featured = products.filter(p => p.isFeatured && !p.isBundle)
    const bundles = products.filter(p => p.isBundle)
    const available = products.filter(p => !p.isFeatured && !p.isBundle)

    const handleToggle = (productId: string, newFeatured: boolean, discountPrice?: number | null): void => {
        setError(null)
        setSuccess(null)
        startTransition(async () => {
            const result = await toggleProductFeaturedAction(productId, newFeatured, discountPrice)
            if (result.success) {
                setEditingId(null)
                setDiscountInput('')
                router.refresh()
            } else {
                setError(result.error || 'Error')
            }
        })
    }

    const handleAddWithDiscount = (productId: string): void => {
        const price = discountInput ? parseFloat(discountInput) : null
        handleToggle(productId, true, price)
    }

    const toggleBundleItem = (id: string): void => {
        setSelectedBundleIds(prev =>
            prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
        )
    }

    const handleCreateBundle = (): void => {
        if (!bundleName.trim() || !bundlePrice || selectedBundleIds.length < 2) return
        setError(null)
        setSuccess(null)
        startTransition(async () => {
            const result = await createBundleOfferAction(
                bundleName.trim(),
                parseFloat(bundlePrice),
                selectedBundleIds
            )
            if (result.success) {
                setSuccess('Combo creado correctamente')
                setBundleName('')
                setBundlePrice('')
                setSelectedBundleIds([])
                setShowBundleCreator(false)
                router.refresh()
            } else {
                setError(result.error || 'Error')
            }
        })
    }

    const handleDeleteBundle = (productId: string): void => {
        setError(null)
        setSuccess(null)
        startTransition(async () => {
            const result = await deleteBundleOfferAction(productId)
            if (result.success) {
                router.refresh()
            } else {
                setError(result.error || 'Error')
            }
        })
    }

    // Calculate the sum of individual prices for selected bundle items
    const selectedItemsTotal = selectedBundleIds.reduce((sum, id) => {
        const p = products.find(x => x.id === id)
        return sum + (p ? parseFloat(p.price) : 0)
    }, 0)

    return (
        <div className="space-y-4">
            {error && (
                <div className="p-3 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-lg text-sm">
                    {error}
                </div>
            )}
            {success && (
                <div className="p-3 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 rounded-lg text-sm">
                    {success}
                </div>
            )}

            {/* Active Bundles (Combos) */}
            {bundles.length > 0 && (
                <div className="space-y-2">
                    <h4 className="text-sm font-medium text-muted-foreground flex items-center gap-1.5">
                        <Package className="h-3.5 w-3.5" /> Combos activos
                    </h4>
                    <div className="space-y-2">
                        {bundles.map(b => (
                            <div key={b.id} className="p-3 rounded-lg border bg-purple-50 dark:bg-purple-900/10 border-purple-200 dark:border-purple-800">
                                <div className="flex items-center justify-between">
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-2">
                                            <Badge className="bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300 hover:bg-purple-100 text-[10px]">
                                                COMBO
                                            </Badge>
                                            <p className="text-sm font-medium truncate">{b.name}</p>
                                        </div>
                                        <p className="text-xs text-muted-foreground mt-1">
                                            {b.bundleItemNames.join(' + ')}
                                        </p>
                                        <p className="text-sm font-bold text-green-600 mt-0.5">{b.price}€</p>
                                    </div>
                                    <Button
                                        size="sm"
                                        variant="ghost"
                                        disabled={isPending}
                                        onClick={() => handleDeleteBundle(b.id)}
                                        className="text-red-500 hover:text-red-600 shrink-0"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Currently featured individual products */}
            {featured.length > 0 && (
                <div className="space-y-2">
                    <h4 className="text-sm font-medium text-muted-foreground">Ofertas activas</h4>
                    <div className="space-y-2">
                        {featured.map(p => (
                            <div key={p.id} className="flex items-center justify-between p-3 rounded-lg border bg-amber-50 dark:bg-amber-900/10 border-amber-200 dark:border-amber-800">
                                <div className="flex items-center gap-3 min-w-0">
                                    <Star className="h-4 w-4 text-amber-500 shrink-0" />
                                    <div className="min-w-0">
                                        <p className="text-sm font-medium truncate">{p.name}</p>
                                        <div className="flex items-center gap-2 text-xs">
                                            {p.discountPrice ? (
                                                <>
                                                    <span className="line-through text-muted-foreground">{p.price}€</span>
                                                    <span className="font-bold text-green-600">{p.discountPrice}€</span>
                                                </>
                                            ) : (
                                                <span>{p.price}€</span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <Button
                                    size="sm"
                                    variant="ghost"
                                    disabled={isPending}
                                    onClick={() => handleToggle(p.id, false, null)}
                                    className="text-red-500 hover:text-red-600 shrink-0"
                                >
                                    <StarOff className="h-4 w-4" />
                                </Button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {featured.length === 0 && bundles.length === 0 && (
                <div className="text-center py-4 text-sm text-muted-foreground">
                    No hay ofertas activas. Selecciona productos para destacar o crea un combo.
                </div>
            )}

            {/* Bundle Creator */}
            {!showBundleCreator ? (
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowBundleCreator(true)}
                    className="w-full border-dashed border-purple-300 dark:border-purple-700 text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900/10"
                >
                    <Package className="h-4 w-4 mr-2" /> Crear Combo
                </Button>
            ) : (
                <div className="p-4 border-2 border-dashed border-purple-300 dark:border-purple-700 rounded-lg bg-purple-50/50 dark:bg-purple-900/5 space-y-3">
                    <div className="flex items-center justify-between">
                        <h4 className="text-sm font-semibold flex items-center gap-2 text-purple-700 dark:text-purple-300">
                            <Package className="h-4 w-4" /> Nuevo Combo
                        </h4>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => { setShowBundleCreator(false); setSelectedBundleIds([]); setBundleName(''); setBundlePrice('') }}
                            className="h-7 px-2"
                        >
                            <X className="h-4 w-4" />
                        </Button>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                        <div className="space-y-1">
                            <label className="text-xs font-medium">Nombre del combo</label>
                            <input
                                value={bundleName}
                                onChange={(e) => setBundleName(e.target.value)}
                                placeholder="Ej: Menú Kebab"
                                className="w-full px-2.5 py-1.5 text-sm border rounded-lg bg-white dark:bg-gray-800 outline-none focus:ring-1 focus:ring-purple-400"
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-medium">Precio combo (€)</label>
                            <input
                                type="number"
                                step="0.01"
                                value={bundlePrice}
                                onChange={(e) => setBundlePrice(e.target.value)}
                                placeholder={selectedItemsTotal > 0 ? `Suma: ${selectedItemsTotal.toFixed(2)}€` : 'Ej: 8.99'}
                                className="w-full px-2.5 py-1.5 text-sm border rounded-lg bg-white dark:bg-gray-800 outline-none focus:ring-1 focus:ring-purple-400"
                            />
                        </div>
                    </div>

                    {/* Show individual price sum if products are selected */}
                    {selectedBundleIds.length >= 2 && bundlePrice && (
                        <div className="text-xs text-center px-2 py-1.5 bg-green-50 dark:bg-green-900/20 rounded-lg text-green-700 dark:text-green-400">
                            Ahorro para el cliente: <strong>{(selectedItemsTotal - parseFloat(bundlePrice)).toFixed(2)}€</strong> ({((1 - parseFloat(bundlePrice) / selectedItemsTotal) * 100).toFixed(0)}% dto)
                        </div>
                    )}

                    <div className="space-y-1">
                        <label className="text-xs font-medium">
                            Selecciona productos ({selectedBundleIds.length} sel. · mín. 2)
                        </label>
                        <div className="space-y-1 max-h-[150px] overflow-y-auto pr-1">
                            {products.filter(p => !p.isBundle).map(p => (
                                <label
                                    key={p.id}
                                    className={`flex items-center gap-2.5 p-2 rounded-lg border cursor-pointer transition-colors text-sm ${selectedBundleIds.includes(p.id)
                                            ? 'bg-purple-100 dark:bg-purple-900/20 border-purple-300 dark:border-purple-700'
                                            : 'hover:bg-gray-50 dark:hover:bg-gray-800'
                                        }`}
                                >
                                    <input
                                        type="checkbox"
                                        checked={selectedBundleIds.includes(p.id)}
                                        onChange={() => toggleBundleItem(p.id)}
                                        className="accent-purple-600 rounded"
                                    />
                                    <span className="flex-1 truncate">{p.name}</span>
                                    <span className="text-xs text-muted-foreground shrink-0">{p.price}€</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    <Button
                        onClick={handleCreateBundle}
                        disabled={isPending || !bundleName.trim() || !bundlePrice || selectedBundleIds.length < 2}
                        className="w-full bg-purple-600 hover:bg-purple-700 text-white"
                    >
                        {isPending ? (
                            <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Creando...</>
                        ) : (
                            <><Plus className="h-4 w-4 mr-2" /> Crear Combo ({selectedBundleIds.length} productos)</>
                        )}
                    </Button>
                </div>
            )}

            {/* Available products to add as individual offers */}
            {available.length > 0 && (
                <div className="space-y-2">
                    <h4 className="text-sm font-medium text-muted-foreground">Productos disponibles</h4>
                    <div className="space-y-1 max-h-[200px] overflow-y-auto pr-1">
                        {available.map(p => (
                            <div key={p.id} className="flex items-center justify-between p-2.5 rounded-lg border hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                                <div className="min-w-0">
                                    <p className="text-sm truncate">{p.name}</p>
                                    <p className="text-xs text-muted-foreground">{p.price}€</p>
                                </div>
                                {editingId === p.id ? (
                                    <div className="flex items-center gap-1.5 shrink-0">
                                        <input
                                            type="number"
                                            step="0.01"
                                            placeholder="Dto €"
                                            value={discountInput}
                                            onChange={(e) => setDiscountInput(e.target.value)}
                                            className="w-16 px-2 py-1 text-xs border rounded bg-transparent outline-none focus:ring-1 focus:ring-primary"
                                        />
                                        <Button
                                            size="sm"
                                            variant="default"
                                            disabled={isPending}
                                            onClick={() => handleAddWithDiscount(p.id)}
                                            className="h-7 px-2 text-xs"
                                        >
                                            {isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : '✓'}
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="ghost"
                                            onClick={() => { setEditingId(null); setDiscountInput('') }}
                                            className="h-7 px-1.5 text-xs"
                                        >
                                            ✕
                                        </Button>
                                    </div>
                                ) : (
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        disabled={isPending}
                                        onClick={() => setEditingId(p.id)}
                                        className="h-7 text-xs shrink-0"
                                    >
                                        <Star className="h-3 w-3 mr-1" /> Destacar
                                    </Button>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}
