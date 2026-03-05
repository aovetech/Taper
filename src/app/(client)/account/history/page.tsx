/**
 * Order History Page — /account/history
 * 
 * Server component that fetches completed orders
 */

import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import { getOrderHistoryForClient } from '@/features/client/client.service'
import { OrderHistoryList } from '@/features/client/components/OrderHistoryList'

export const dynamic = 'force-dynamic';

export default async function AccountHistoryPage(): Promise<React.ReactElement> {
    const session = await auth()

    if (!session?.user?.id) {
        redirect('/login')
    }

    const historyOrders = await getOrderHistoryForClient(session.user.id)

    return <OrderHistoryList orders={historyOrders} />
}
