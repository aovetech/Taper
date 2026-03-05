/**
 * Restaurant Category Constants
 * 
 * Multi-tag category system with Google Places type mapping and keyword detection.
 * Supports diverse business types: restaurants, pharmacies, florists, pet stores, etc.
 */

import {
    Utensils,
    Pizza,
    Beer,
    Beef,
    Coffee,
    Sandwich,
    Croissant,
    Cross,
    PawPrint,
    Flower2,
    Baby,
    Laptop,
    ShoppingBag,
    type LucideIcon
} from 'lucide-react'

export interface RestaurantCategory {
    id: string
    label: string
    icon: LucideIcon
    googleTypes?: string[]  // Google Places API types for auto-detection
    keywords?: string[]     // Keywords for name-based detection (case-insensitive)
    isSpecialAction?: boolean  // If true, triggers navigation instead of filtering
}

/**
 * Available business categories
 * 
 * Categories are assigned based on:
 * 1. Google Places types (googleTypes array)
 * 2. Keywords found in business name (keywords array)
 * 
 * Special categories (isSpecialAction: true) trigger navigation instead of filtering.
 */
export const RESTAURANT_CATEGORIES: RestaurantCategory[] = [
    {
        id: 'all',
        label: 'Todo',
        icon: Utensils,
    },
    {
        id: 'restaurant',
        label: 'Restaurante',
        icon: Utensils,
        googleTypes: ['restaurant'],
    },
    {
        id: 'pizza',
        label: 'Pizzería',
        icon: Pizza,
        googleTypes: ['pizza_restaurant'],
        keywords: ['pizza', 'pizzeria', 'pizzería'],
    },
    {
        id: 'burger',
        label: 'Hamburguesería',
        icon: Beef,
        googleTypes: ['hamburger_restaurant'], // Custom type mapping, Google usually uses 'restaurant' + keywords
        keywords: ['burger', 'hamburguesa', 'hamburguesería', 'burger king', 'mcdonalds', 'goiko'],
    },
    {
        id: 'kebab',
        label: 'Kebab',
        icon: Sandwich,
        // Google doesn't have a specific kebab type, rely on keyword detection
        keywords: ['kebab', 'döner', 'doner', 'durum', 'shawarma'],
    },
    {
        id: 'bakery',
        label: 'Panadería',
        icon: Croissant,
        googleTypes: ['bakery'],
        keywords: ['panadería', 'panaderia', 'bakery', 'horno'],
    },
    {
        id: 'pharmacy',
        label: 'Farmacia',
        icon: Cross,
        googleTypes: ['pharmacy', 'drugstore'],
        keywords: ['farmacia', 'pharmacy'],
    },
    {
        id: 'pet',
        label: 'Mascotas',
        icon: PawPrint,
        googleTypes: ['pet_store', 'veterinary_care'],
        keywords: ['mascota', 'veterinaria', 'pet'],
    },
    {
        id: 'florist',
        label: 'Flores',
        icon: Flower2,
        googleTypes: ['florist'],
        keywords: ['floristería', 'floristeria', 'flores', 'florist'],
    },
    {
        id: 'baby',
        label: 'Bebé',
        icon: Baby,
        googleTypes: ['clothing_store'],
        keywords: ['bebé', 'bebe', 'baby', 'infantil'],
    },
    {
        id: 'electronics',
        label: 'Electrónica',
        icon: Laptop,
        googleTypes: ['electronics_store'],
        keywords: ['electrónica', 'electronica', 'electronics', 'tecnología'],
    },
    {
        id: 'custom_order',
        label: 'Compra Personalizada',
        icon: ShoppingBag,
        isSpecialAction: true,  // Routes to /courier/request instead of filtering
    },
]

// ─── Distance Formatting ──────────────────────────────────────

/** Threshold in km below which distance is displayed in meters */
export const DISTANCE_THRESHOLD_KM_TO_METERS = 1

/** Number of meters in one kilometer */
export const METERS_IN_KM = 1000
