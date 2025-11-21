import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { format } from 'date-fns'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const week = searchParams.get('week')
    const date = searchParams.get('date')

    if (week) {
      // Get meals for the week
      // The week parameter is already the start of the week in yyyy-MM-dd format
      // Calculate the end of the week (6 days later)
      const weekStartDate = new Date(week + 'T00:00:00')
      const weekEndDate = new Date(weekStartDate)
      weekEndDate.setDate(weekEndDate.getDate() + 6)

      const weekStartStr = format(weekStartDate, 'yyyy-MM-dd')
      const weekEndStr = format(weekEndDate, 'yyyy-MM-dd')

      console.log('GET /api/meals - Week query:', {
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
        orderBy: [
          { date: 'asc' },
          { mealType: 'asc' },
        ],
      })

      console.log('GET /api/meals - Found meals:', meals.length, meals)

      return NextResponse.json(meals)
    }

    if (date) {
      // Get meals for a specific date
      console.log('GET /api/meals - Date query:', date)

      const meals = await prisma.meal.findMany({
        where: {
          date: date,
        },
        orderBy: {
          mealType: 'asc',
        },
      })

      console.log('GET /api/meals - Found meals for date:', meals.length, meals)

      return NextResponse.json(meals)
    }

    return NextResponse.json({ error: 'week or date parameter required' }, { status: 400 })
  } catch (error) {
    console.error('Error fetching meals:', error)
    return NextResponse.json({ error: 'Failed to fetch meals' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, date, mealType, name, ingredients } = body

    console.log('POST /api/meals - Request body:', body)

    if (!date || !mealType) {
      console.error('POST /api/meals - Missing required fields:', { date, mealType })
      return NextResponse.json(
        { error: 'date and mealType are required' },
        { status: 400 }
      )
    }

    if (id) {
      // Update existing meal
      console.log('Updating existing meal with id:', id)
      const meal = await prisma.meal.update({
        where: { id: parseInt(id) },
        data: {
          name: name || '',
          ingredients: ingredients || '',
        },
      })
      console.log('Updated meal:', meal)
      return NextResponse.json(meal)
    } else {
      // Check if meal already exists for this date and mealType
      const existingMeal = await prisma.meal.findFirst({
        where: {
          date,
          mealType,
        },
      })

      if (existingMeal) {
        // Update existing meal
        console.log('Found existing meal, updating:', existingMeal.id)
        const meal = await prisma.meal.update({
          where: { id: existingMeal.id },
          data: {
            name: name || '',
            ingredients: ingredients || '',
          },
        })
        console.log('Updated meal:', meal)
        return NextResponse.json(meal)
      } else {
        // Create new meal
        console.log('Creating new meal for date:', date, 'mealType:', mealType)
        const meal = await prisma.meal.create({
          data: {
            date,
            mealType,
            name: name || '',
            ingredients: ingredients || '',
          },
        })
        console.log('Created meal:', meal)
        return NextResponse.json(meal)
      }
    }
  } catch (error) {
    console.error('Error creating/updating meal:', error)
    return NextResponse.json({ error: 'Failed to save meal' }, { status: 500 })
  }
}
