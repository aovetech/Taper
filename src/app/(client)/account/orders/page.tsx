/**
 * Active Orders Page — /account/orders
 * 
 * Server component that fetches active orders and renders trackers
 * Uses client-side polling via useOrderTracking hook
 */

import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import { getActiveOrdersForClient } from '@/features/client/client.service'
import { ActiveOrdersView } from './active-orders-view'

export const dynamic = 'force-dynamic';

export default async function AccountOrdersPage(): Promise<React.ReactElement> {
    const session = await auth()

    if (!session?.user?.id) {
        redirect('/login')
    }

    const activeOrders = await getActiveOrdersForClient(session.user.id)

    return <ActiveOrdersView orders={activeOrders} />
}
