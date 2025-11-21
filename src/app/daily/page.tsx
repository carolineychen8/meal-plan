'use client'

import { useState, useEffect } from 'react'
import { format, addDays, subDays } from 'date-fns'
import MealEditor from '@/components/MealEditor'

interface Meal {
  id?: number
  date: string
  mealType: string
  name: string
  ingredients: string
}

const MEAL_TYPES = ['breakfast', 'lunch', 'dinner']

export default function DailyView() {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [meals, setMeals] = useState<Meal[]>([])
  const [selectedMeal, setSelectedMeal] = useState<Meal | null>(null)
  const [isEditorOpen, setIsEditorOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchMeals()
  }, [currentDate])

  const fetchMeals = async () => {
    setIsLoading(true)
    try {
      const dateStr = format(currentDate, 'yyyy-MM-dd')
      const response = await fetch(`/api/meals?date=${dateStr}`)
      const data = await response.json()
      setMeals(data)
    } catch (error) {
      console.error('Failed to fetch meals:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const getMeal = (mealType: string) => {
    return meals.find((m) => m.mealType === mealType)
  }

  const handleMealClick = (mealType: string) => {
    const meal = getMeal(mealType)
    const dateStr = format(currentDate, 'yyyy-MM-dd')
    setSelectedMeal({
      id: meal?.id,
      date: dateStr,
      mealType,
      name: meal?.name || '',
      ingredients: meal?.ingredients || '',
    })
    setIsEditorOpen(true)
  }

  const previousDay = () => {
    setCurrentDate(subDays(currentDate, 1))
  }

  const nextDay = () => {
    setCurrentDate(addDays(currentDate, 1))
  }

  const goToToday = () => {
    setCurrentDate(new Date())
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Daily Meal Plan</h1>
          <p className="text-gray-600 mt-1">{format(currentDate, 'EEEE, MMMM d, yyyy')}</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={previousDay}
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
            onClick={nextDay}
            className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 font-medium"
          >
            Next
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-12">
          <p className="text-gray-500">Loading meals...</p>
        </div>
      ) : (
        <div className="space-y-4">
          {MEAL_TYPES.map((mealType) => {
            const meal = getMeal(mealType)

            return (
              <div
                key={mealType}
                onClick={() => handleMealClick(mealType)}
                className="bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow cursor-pointer"
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h2 className="text-xl font-semibold text-gray-900 capitalize mb-2">
                      {mealType}
                    </h2>
                    {meal ? (
                      <div>
                        <div className="text-lg font-medium text-gray-800 mb-2">
                          {meal.name}
                        </div>
                        {meal.ingredients && (
                          <div className="text-gray-600">
                            <div className="font-medium text-sm text-gray-700 mb-1">
                              Ingredients:
                            </div>
                            <div className="text-sm">{meal.ingredients}</div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="text-gray-400">Click to add meal</div>
                    )}
                  </div>
                  <div className="text-gray-400">
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </div>
                </div>
              </div>
            )
          })}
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
