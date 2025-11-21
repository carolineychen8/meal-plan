'use client'

import { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { format, startOfWeek, addDays } from 'date-fns'
import Link from 'next/link'

interface Ingredient {
  name: string
  count: number
}

export default function GroceryList() {
  const searchParams = useSearchParams()
  const weekParam = searchParams.get('week')

  const [ingredients, setIngredients] = useState<Ingredient[]>([])
  const [checkedItems, setCheckedItems] = useState<Set<string>>(new Set())
  const [isLoading, setIsLoading] = useState(true)
  const [weekStart, setWeekStart] = useState<Date>(new Date())

  useEffect(() => {
    if (weekParam) {
      // weekParam is already the start of the week in yyyy-MM-dd format
      const date = new Date(weekParam + 'T00:00:00')
      setWeekStart(date)
      fetchGroceryList(weekParam)
    } else {
      const today = new Date()
      const start = startOfWeek(today, { weekStartsOn: 1 })
      const startStr = format(start, 'yyyy-MM-dd')
      setWeekStart(start)
      fetchGroceryList(startStr)
    }
  }, [weekParam])

  const fetchGroceryList = async (week: string) => {
    setIsLoading(true)
    try {
      const response = await fetch(`/api/grocery?week=${week}`)
      const data = await response.json()
      setIngredients(data)
    } catch (error) {
      console.error('Failed to fetch grocery list:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleToggle = (name: string) => {
    const newChecked = new Set(checkedItems)
    if (newChecked.has(name)) {
      newChecked.delete(name)
    } else {
      newChecked.add(name)
    }
    setCheckedItems(newChecked)
  }

  const handlePrint = () => {
    window.print()
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <div className="flex justify-between items-start mb-2">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Grocery List</h1>
            <p className="text-gray-600 mt-1">
              Week of {format(weekStart, 'MMM d')} - {format(addDays(weekStart, 6), 'MMM d, yyyy')}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handlePrint}
              className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 font-medium print:hidden"
            >
              Print
            </button>
            <Link
              href="/"
              className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 font-medium print:hidden"
            >
              Back to Calendar
            </Link>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-12">
          <p className="text-gray-500">Generating grocery list...</p>
        </div>
      ) : ingredients.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <p className="text-gray-500">No ingredients found for this week.</p>
          <p className="text-gray-400 text-sm mt-2">Add meals to your weekly plan to generate a grocery list.</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow">
          <div className="p-6">
            <div className="mb-4 text-sm text-gray-600">
              {checkedItems.size} of {ingredients.length} items checked
            </div>
            <div className="space-y-2">
              {ingredients.map((ingredient) => {
                const isChecked = checkedItems.has(ingredient.name)
                return (
                  <label
                    key={ingredient.name}
                    className="flex items-center p-3 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => handleToggle(ingredient.name)}
                      className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500 print:hidden"
                    />
                    <span
                      className={`ml-3 flex-1 ${
                        isChecked ? 'line-through text-gray-400' : 'text-gray-900'
                      }`}
                    >
                      {ingredient.name.charAt(0).toUpperCase() + ingredient.name.slice(1)}
                      {ingredient.count > 1 && (
                        <span className="text-gray-500 text-sm ml-2">
                          (needed {ingredient.count} times)
                        </span>
                      )}
                    </span>
                  </label>
                )
              })}
            </div>
          </div>
        </div>
      )}

      <style jsx global>{`
        @media print {
          body {
            background: white;
          }
          nav {
            display: none;
          }
          .print\\:hidden {
            display: none !important;
          }
        }
      `}</style>
    </div>
  )
}
