'use client'

import { useState, useEffect } from 'react'
import { format, startOfWeek, addDays, addWeeks, subWeeks } from 'date-fns'
import MealEditor from '@/components/MealEditor'
import { useRouter } from 'next/navigation'

interface Meal {
  id?: number
  date: string
  mealType: string
  name: string
  ingredients: string
}

const MEAL_TYPES = ['breakfast', 'lunch', 'dinner']
const DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

export default function WeeklyView() {
  const router = useRouter()
  const [currentWeek, setCurrentWeek] = useState(new Date())
  const [meals, setMeals] = useState<Meal[]>([])
  const [selectedMeal, setSelectedMeal] = useState<Meal | null>(null)
  const [isEditorOpen, setIsEditorOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  const weekStart = startOfWeek(currentWeek, { weekStartsOn: 1 })

  const fetchMeals = async () => {
    setIsLoading(true)
    try {
      const currentWeekStart = startOfWeek(currentWeek, { weekStartsOn: 1 })
      const weekStartStr = format(currentWeekStart, 'yyyy-MM-dd')
      console.log('Fetching meals for week starting:', weekStartStr)
      const response = await fetch(`/api/meals?week=${weekStartStr}`)
      const data = await response.json()
      console.log('Received meals:', data)
      setMeals(data)
    } catch (error) {
      console.error('Failed to fetch meals:', error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchMeals()
  }, [currentWeek])

  const getMeal = (date: string, mealType: string) => {
    return meals.find((m) => m.date === date && m.mealType === mealType)
  }

  const handleMealClick = (date: string, mealType: string) => {
    const meal = getMeal(date, mealType)
    setSelectedMeal({
      id: meal?.id,
      date,
      mealType,
      name: meal?.name || '',
      ingredients: meal?.ingredients || '',
    })
    setIsEditorOpen(true)
  }

  const handleGenerateGroceryList = () => {
    const weekStartStr = format(weekStart, 'yyyy-MM-dd')
    router.push(`/grocery?week=${weekStartStr}`)
  }

  const previousWeek = () => {
    setCurrentWeek(subWeeks(currentWeek, 1))
  }

  const nextWeek = () => {
    setCurrentWeek(addWeeks(currentWeek, 1))
  }

  const goToToday = () => {
    setCurrentWeek(new Date())
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Weekly Meal Plan</h1>
          <p className="text-gray-600 mt-1">
            {format(weekStart, 'MMM d')} - {format(addDays(weekStart, 6), 'MMM d, yyyy')}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={previousWeek}
            className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 font-medium"
          >
            Previous
          </button>
          <button
            onClick={goToToday}
            className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 font-medium"
          >
            Today
          </button>
          <button
            onClick={nextWeek}
            className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 font-medium"
          >
            Next
          </button>
        </div>
      </div>

      <div className="mb-4">
        <button
          onClick={handleGenerateGroceryList}
          className="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 font-medium"
        >
          Generate Grocery List for This Week
        </button>
      </div>

      {isLoading ? (
        <div className="text-center py-12">
          <p className="text-gray-500">Loading meals...</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="grid grid-cols-8 border-b">
            <div className="p-3 bg-gray-50 border-r font-medium text-gray-700"></div>
            {DAYS_OF_WEEK.map((day, index) => {
              const date = addDays(weekStart, index)
              return (
                <div key={day} className="p-3 bg-gray-50 border-r last:border-r-0">
                  <div className="font-medium text-gray-900">{day}</div>
                  <div className="text-sm text-gray-500">{format(date, 'MMM d')}</div>
                </div>
              )
            })}
          </div>

          {MEAL_TYPES.map((mealType) => (
            <div key={mealType} className="grid grid-cols-8 border-b last:border-b-0">
              <div className="p-3 bg-gray-50 border-r font-medium text-gray-700 capitalize flex items-center">
                {mealType}
              </div>
              {DAYS_OF_WEEK.map((_, dayIndex) => {
                const date = format(addDays(weekStart, dayIndex), 'yyyy-MM-dd')
                const meal = getMeal(date, mealType)

                return (
                  <div
                    key={dayIndex}
                    onClick={() => handleMealClick(date, mealType)}
                    className="p-3 border-r last:border-r-0 min-h-[100px] hover:bg-gray-50 cursor-pointer transition-colors"
                  >
                    {meal ? (
                      <div>
                        <div className="font-medium text-gray-900 mb-1">{meal.name}</div>
                        {meal.ingredients && (
                          <div className="text-xs text-gray-500 line-clamp-2">
                            {meal.ingredients}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="text-gray-400 text-sm">Click to add</div>
                    )}
                  </div>
                )
              })}
            </div>
          ))}
        </div>
      )}

      <MealEditor
        meal={selectedMeal}
        isOpen={isEditorOpen}
        onClose={() => setIsEditorOpen(false)}
        onSave={fetchMeals}
      />
    </div>
  )
}
