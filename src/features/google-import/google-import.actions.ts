/**
 * Google Import Server Actions
 * 
 * Following SRP: Actions handle authorization and orchestration
 */

'use server'

import { auth } from '@/auth'
import { syncBailenRestaurants, importSingleRestaurant } from './google-import.service'
import { revalidatePath } from 'next/cache'
import { ImportStats } from './google-import.types'

/**
 * Import all restaurants from nearby search (area scan)
 */
export async function importAllRestaurantsAction(): Promise<{
    success: boolean
    stats?: ImportStats
    error?: string
}> {
    const session = await auth()

    // Authorization: Only ADMIN can import
    if (session?.user?.role !== 'ADMIN') {
        return {
            success: false,
            error: 'No autorizado. Solo administradores pueden importar restaurantes.'
        }
    }

    try {
        const stats = await syncBailenRestaurants()

        // Revalidate affected pages
        revalidatePath('/restaurants')
        revalidatePath('/admin')

        return { success: true, stats }

    } catch (error) {
        console.error('Import failed:', error)
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Error desconocido al importar'
        }
    }
}

/**
 * Import a single restaurant by name (manual search)
 * Uses upsert: creates new or updates existing
 */
export async function importSingleRestaurantAction(name: string): Promise<{
    success: boolean
    data?: { name: string; id: string }
    message?: string
    isNew?: boolean
    error?: string
}> {
    const session = await auth()

    // Authorization: Only ADMIN can import
    if (session?.user?.role !== 'ADMIN') {
        return {
            success: false,
            error: 'No autorizado. Solo administradores pueden importar restaurantes.'
        }
    }

    // Validation: Name is required
    if (!name || name.trim().length === 0) {
        return {
            success: false,
            error: 'Debes proporcionar un nombre de negocio'
        }
    }

    try {
        const result = await importSingleRestaurant(name.trim())

        if (result.success && result.restaurant) {
            // Revalidate affected pages
            revalidatePath('/restaurants')
            revalidatePath('/admin')

            const action = result.isNew ? 'importado' : 'actualizado'

            return {
                success: true,
                data: result.restaurant,
                message: `${result.restaurant.name} ${action} correctamente`,
                isNew: result.isNew
            }
        }

        return {
            success: false,
            error: result.error || 'Error desconocido'
        }

    } catch (error) {
        console.error('Single import failed:', error)
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Error desconocido al importar'
        }
    }
}
