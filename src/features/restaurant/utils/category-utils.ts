/**
 * Restaurant Category Utilities
 * 
 * Helper functions for managing and refining restaurant categories.
 */

/**
 * Creates a safe ID from a string (slugify).
 * Converts to lowercase, replaces non-alphanumeric chars with hyphens.
 * Example: "Especial de la casa" -> "especial-de-la-casa"
 */
export function toId(str: string): string {
    return str.toLowerCase().replace(/[^a-z0-9]+/g, '-')
}

/**
 * Refines categories by removing generic 'restaurant' if specific categories exist.
 * Example: If we have ['bakery', 'restaurant'], we just want ['bakery'].
 * 
 * @param initialCategories - Set or Array of category strings
 * @returns Refined array of unique categories
 */
export function refineCategories(initialCategories: Set<string> | string[]): string[] {
    const categories = new Set(initialCategories)

    // Specific food categories that should override the generic 'restaurant' tag
    const specificCategories = ['pizza', 'kebab', 'bakery', 'cafe', 'pharmacy', 'pet', 'florist', 'baby', 'electronics']

    const hasSpecific = Array.from(categories).some(c => specificCategories.includes(c))

    // If we have a specific tag, remove the generic 'restaurant' tag to avoid pollution
    if (hasSpecific && categories.has('restaurant')) {
        categories.delete('restaurant')
    }

    // Mutual Exclusivity: Specific Food vs Non-Food
    // Prevents "Pizzeria" from being "Pet Store" due to bad keyword matches (e.g. "Ap-pet-tenza")
    const specificFood = ['pizza', 'kebab', 'bakery', 'cafe']
    const nonFood = ['pet', 'pharmacy', 'florist', 'baby', 'electronics']

    const hasSpecificFood = Array.from(categories).some(c => specificFood.includes(c))
    const hasNonFood = Array.from(categories).some(c => nonFood.includes(c))

    if (hasSpecificFood && hasNonFood) {
        // If it's definitely a restaurant (Pizza, Kebab, etc), assume non-food tags are false positives
        nonFood.forEach(c => categories.delete(c))
    }

    return Array.from(categories)
}
