'use server'

/**
 * Admin Server Actions
 * 
 * Following SRP: Actions only authorize and orchestrate
 * All business logic is in services
 */

import { auth } from '@/auth'
import { revalidatePath } from 'next/cache'
import prisma from '@/lib/db'
import { RestaurantStatus } from '@/features/restaurant/restaurant.types'
import { getRestaurantArchivedOrders } from './admin.service'
import { INCIDENT_RESOLVED_PREFIX } from '@/features/partner/partner.constants'

/**
 * Toggle restaurant status (DRAFT <-> ACTIVE <-> ARCHIVED)
 * Only accessible by ADMIN users
 */
export async function toggleRestaurantStatus(
    restaurantId: string,
    newStatus: RestaurantStatus
): Promise<{ success: boolean; error?: string }> {
    try {
        // Authorization check
        const session = await auth()
        if (!session?.user || session.user.role !== 'ADMIN') {
            return { success: false, error: 'Unauthorized: Admin access required' }
        }

        // Validate status
        const validStatuses: RestaurantStatus[] = ['DRAFT', 'ACTIVE', 'ARCHIVED']
        if (!validStatuses.includes(newStatus)) {
            return { success: false, error: 'Invalid status value' }
        }

        // Update restaurant status
        await prisma.restaurant.update({
            where: { id: restaurantId },
            data: { status: newStatus }
        })

        // Revalidate relevant paths
        revalidatePath('/admin')
        revalidatePath('/') // Home page (restaurant list)
        revalidatePath('/restaurants')

        return { success: true }
    } catch (error) {
        console.error('Error toggling restaurant status:', error)
        return { success: false, error: 'Failed to update restaurant status' }
    }
}

/**
 * Toggle restaurant verification status
 * Only accessible by ADMIN users
 */
export async function toggleRestaurantVerification(
    restaurantId: string,
    isVerified: boolean
): Promise<{ success: boolean; error?: string }> {
    try {
        // Authorization check
        const session = await auth()
        if (!session?.user || session.user.role !== 'ADMIN') {
            return { success: false, error: 'Unauthorized: Admin access required' }
        }

        // Update restaurant verification
        await prisma.restaurant.update({
            where: { id: restaurantId },
            data: { isVerified }
        })

        // Revalidate relevant paths
        revalidatePath('/admin')
        revalidatePath('/restaurants')

        return { success: true }
    } catch (error) {
        console.error('Error toggling restaurant verification:', error)
        return { success: false, error: 'Failed to update restaurant verification' }
    }
}

export async function getRestaurantHistoryAction(restaurantId: string): Promise<
    { success: true; data: Awaited<ReturnType<typeof getRestaurantArchivedOrders>> } |
    { success: false; error: string }
> {
    const session = await auth()
    if (!session?.user || session.user.role !== 'ADMIN') {
        return { success: false, error: 'No autorizado' }
    }

    try {
        const orders = await getRestaurantArchivedOrders(restaurantId)
        return { success: true, data: orders }
    } catch (error) {
        return { success: false, error: 'Error al obtener historial' }
    }
}

/**
 * Create a new user (ADMIN only)
 */
export async function createUserAction(data: {
    name: string
    email: string
    password: string
    role: 'CLIENT' | 'RESTAURANT' | 'RIDER' | 'ADMIN'
    phone?: string
}): Promise<{ success: boolean; error?: string }> {
    try {
        const session = await auth()
        if (!session?.user || session.user.role !== 'ADMIN') {
            return { success: false, error: 'No autorizado' }
        }

        // Check for existing email
        const existing = await prisma.user.findUnique({ where: { email: data.email } })
        if (existing) {
            return { success: false, error: 'Ya existe un usuario con ese email' }
        }

        const bcrypt = await import('bcryptjs')
        const hashedPassword = await bcrypt.hash(data.password, 10)

        await prisma.user.create({
            data: {
                name: data.name,
                email: data.email,
                password: hashedPassword,
                role: data.role,
                phone: data.phone || null,
            },
        })

        revalidatePath('/admin/users')
        return { success: true }
    } catch (error) {
        console.error('Error creating user:', error)
        return { success: false, error: 'Error al crear el usuario' }
    }
}

/**
 * Update an existing user (ADMIN only)
 */
export async function updateUserAction(
    userId: string,
    data: {
        name?: string
        email?: string
        phone?: string
        role?: 'CLIENT' | 'RESTAURANT' | 'RIDER' | 'ADMIN'
        password?: string
    }
): Promise<{ success: boolean; error?: string }> {
    try {
        const session = await auth()
        if (!session?.user || session.user.role !== 'ADMIN') {
            return { success: false, error: 'No autorizado' }
        }

        const updateData: Record<string, unknown> = {}
        if (data.name !== undefined) updateData.name = data.name
        if (data.email !== undefined) updateData.email = data.email
        if (data.phone !== undefined) updateData.phone = data.phone || null
        if (data.role !== undefined) updateData.role = data.role

        if (data.password && data.password.length >= 6) {
            const bcrypt = await import('bcryptjs')
            updateData.password = await bcrypt.hash(data.password, 10)
        }

        await prisma.user.update({
            where: { id: userId },
            data: updateData,
        })

        revalidatePath('/admin/users')
        return { success: true }
    } catch (error) {
        console.error('Error updating user:', error)
        return { success: false, error: 'Error al actualizar el usuario' }
    }
}

/**
 * Delete a user (ADMIN only)
 * Cannot delete yourself or the last ADMIN
 */
export async function deleteUserAction(userId: string): Promise<{ success: boolean; error?: string }> {
    try {
        const session = await auth()
        if (!session?.user || session.user.role !== 'ADMIN') {
            return { success: false, error: 'No autorizado' }
        }

        // Cannot self-delete
        if (session.user.id === userId) {
            return { success: false, error: 'No puedes eliminar tu propia cuenta' }
        }

        // Get the user to check their role
        const targetUser = await prisma.user.findUnique({ where: { id: userId } })
        if (!targetUser) {
            return { success: false, error: 'Usuario no encontrado' }
        }

        // Prevent deleting last admin
        if (targetUser.role === 'ADMIN') {
            const adminCount = await prisma.user.count({ where: { role: 'ADMIN' } })
            if (adminCount <= 1) {
                return { success: false, error: 'No puedes eliminar al último administrador' }
            }
        }

        await prisma.user.delete({ where: { id: userId } })

        revalidatePath('/admin/users')
        return { success: true }
    } catch (error) {
        console.error('Error deleting user:', error)
        return { success: false, error: 'Error al eliminar el usuario' }
    }
}

import { IncidentDetail } from '@/features/admin/admin.types'

/**
 * Get incident detail (ADMIN only)
 */
export async function getIncidentDetailAction(orderId: string): Promise<{
    success: boolean
    data?: IncidentDetail | null
    error?: string
}> {
    try {
        const session = await auth()
        if (!session?.user || session.user.role !== 'ADMIN') {
            return { success: false, error: 'No autorizado' }
        }

        const { getIncidentDetail } = await import('@/features/admin/admin.service')
        const detail = await getIncidentDetail(orderId)
        if (!detail) {
            return { success: false, error: 'Incidencia no encontrada' }
        }

        return { success: true, data: detail }
    } catch (error) {
        console.error('Error fetching incident detail:', error)
        return { success: false, error: 'Error al obtener detalle de incidencia' }
    }
}

/**
 * Resolve an incident (clear delay message, mark as resolved)
 */
export async function resolveIncidentAction(
    orderId: string,
    resolution: string
): Promise<{ success: boolean; error?: string }> {
    try {
        const session = await auth()
        if (!session?.user || session.user.role !== 'ADMIN') {
            return { success: false, error: 'No autorizado' }
        }

        await prisma.order.update({
            where: { id: orderId },
            data: {
                delayMessage: `${INCIDENT_RESOLVED_PREFIX} ${resolution}`,
                isDelayed: false,
            },
        })

        revalidatePath('/admin/incidents')
        return { success: true }
    } catch (error) {
        console.error('Error resolving incident:', error)
        return { success: false, error: 'Error al resolver la incidencia' }
    }
}

/**
 * Add an admin note to an incident
 */
export async function addIncidentNoteAction(
    orderId: string,
    note: string
): Promise<{ success: boolean; error?: string }> {
    try {
        const session = await auth()
        if (!session?.user || session.user.role !== 'ADMIN') {
            return { success: false, error: 'No autorizado' }
        }

        const order = await prisma.order.findUnique({
            where: { id: orderId },
            select: { deliveryNotes: true },
        })

        const existingNotes = order?.deliveryNotes || ''
        const timestamp = new Date().toLocaleString('es-ES')
        const updatedNotes = existingNotes
            ? `${existingNotes}\n[ADMIN ${timestamp}]: ${note}`
            : `[ADMIN ${timestamp}]: ${note}`

        await prisma.order.update({
            where: { id: orderId },
            data: { deliveryNotes: updatedNotes },
        })

        revalidatePath('/admin/incidents')
        return { success: true }
    } catch (error) {
        console.error('Error adding incident note:', error)
        return { success: false, error: 'Error al añadir nota' }
    }
}
