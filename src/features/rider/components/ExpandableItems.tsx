'use client'

import { useState } from 'react'
import type { RiderOrderItem } from '../rider.types'

interface ExpandableItemsProps {
    items: RiderOrderItem[]
}

export default function ExpandableItems({ items }: ExpandableItemsProps) {
    const [expandedId, setExpandedId] = useState<string | null>(null)

    return (
        <div className="space-y-2">
            {items.map((item) => {
                const isExpanded = expandedId === item.id
                const hasContent = item.isBundle && item.bundleItemNames.length > 0

                return (
                    <div key={item.id} className="rounded-lg overflow-hidden" style={{ border: '1px solid var(--rider-border)' }}>
                        <button
                            type="button"
                            onClick={() => hasContent && setExpandedId(isExpanded ? null : item.id)}
                            className={`w-full p-3 flex justify-between items-center transition-colors ${hasContent ? 'cursor-pointer' : 'cursor-default'}`}
                            style={{ backgroundColor: 'var(--rider-surface)' }}
                        >
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded flex items-center justify-center text-xs font-bold" style={{ backgroundColor: 'var(--rider-overlay)', color: 'var(--rider-text-secondary)', border: '1px solid var(--rider-border)' }}>
                                    {item.quantity}x
                                </div>
                                <span className="text-sm font-medium" style={{ color: 'var(--rider-text)' }}>{item.productName}</span>
                                {item.isBundle && (
                                    <span className="px-1.5 py-0.5 text-[10px] rounded bg-purple-600/20 text-purple-700 border border-purple-600/40 font-bold tracking-wider" style={{ color: 'var(--rider-combo-text, #7e22ce)' }}>
                                        COMBO
                                    </span>
                                )}
                            </div>
                            {hasContent && (
                                <span className={`material-icons text-lg transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`} style={{ color: 'var(--rider-text-muted)' }}>
                                    expand_more
                                </span>
                            )}
                        </button>

                        {isExpanded && hasContent && (
                            <div className="px-4 py-2.5 space-y-1.5 animate-in fade-in slide-in-from-top-1 duration-200" style={{ backgroundColor: 'var(--rider-surface-alt)', borderTop: '1px solid var(--rider-border)' }}>
                                <p className="text-[10px] uppercase tracking-wider font-semibold" style={{ color: 'var(--rider-text-muted)' }}>Contenido del combo</p>
                                {item.bundleItemNames.map((name, i) => (
                                    <div key={i} className="flex items-center gap-2 text-sm" style={{ color: 'var(--rider-text-secondary)' }}>
                                        <span className="material-icons text-xs" style={{ color: 'var(--rider-accent)' }}>check_circle</span>
                                        {name}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )
            })}
        </div>
    )
}
