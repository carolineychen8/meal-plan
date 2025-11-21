import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { format } from 'date-fns'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const week = searchParams.get('week')

    if (!week) {
      return NextResponse.json({ error: 'week parameter required' }, { status: 400 })
    }

    // Get meals for the week
    // The week parameter is already the start of the week in yyyy-MM-dd format
    // Calculate the end of the week (6 days later)
    const weekStartDate = new Date(week + 'T00:00:00')
    const weekEndDate = new Date(weekStartDate)
    weekEndDate.setDate(weekEndDate.getDate() + 6)

    const weekStartStr = format(weekStartDate, 'yyyy-MM-dd')
    const weekEndStr = format(weekEndDate, 'yyyy-MM-dd')

    console.log('GET /api/grocery - Week query:', {
      requestedWeek: week,
      weekStart: weekStartStr,
      weekEnd: weekEndStr
    })

    const meals = await prisma.meal.findMany({
      where: {
        date: {
          gte: weekStartStr,
          lte: weekEndStr,
        },
      },
    })

    console.log('GET /api/grocery - Found meals:', meals.length)

    // Aggregate ingredients
    const ingredientMap = new Map<string, number>()

    meals.forEach(meal => {
      if (meal.ingredients) {
        const items = meal.ingredients
          .split(',')
          .map(item => item.trim().toLowerCase())
          .filter(item => item.length > 0)

        items.forEach(item => {
          ingredientMap.set(item, (ingredientMap.get(item) || 0) + 1)
        })
      }
    })

    // Convert to array and sort alphabetically
    const ingredients = Array.from(ingredientMap.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => a.name.localeCompare(b.name))

    return NextResponse.json(ingredients)
  } catch (error) {
    console.error('Error generating grocery list:', error)
    return NextResponse.json({ error: 'Failed to generate grocery list' }, { status: 500 })
  }
}
