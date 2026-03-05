import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { refineCategories } from '@/features/restaurant/utils/category-utils'
import { auth } from '@/auth'


export const GET = auth(async function GET(req) {
    // 1. Security check: Only allow if authenticated (managed by auth wrapper)
    if (!req.auth?.user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // 2. Fetch all restaurants
    const restaurants = await prisma.restaurant.findMany({
        select: {
            id: true,
            name: true,
            categories: true
        }
    })

    const report = {
        total: restaurants.length,
        updated: 0,
        details: [] as string[]
    }

    // 3. Iterate and refine
    for (const restaurant of restaurants) {
        const currentCategories = restaurant.categories
        const refinedCategories = refineCategories(currentCategories)

        // Check if changed
        const hasChanged =
            currentCategories.length !== refinedCategories.length ||
            !currentCategories.every(c => refinedCategories.includes(c))

        if (hasChanged) {
            // 4. Update DB
            await prisma.restaurant.update({
                where: { id: restaurant.id },
                data: { categories: refinedCategories }
            })

            report.updated++
            report.details.push(
                `Updated "${restaurant.name}": [${currentCategories.join(', ')}] -> [${refinedCategories.join(', ')}]`
            )
        }
    }

    return NextResponse.json({
        success: true,
        message: 'Category cleanup completed',
        report
    })
})
