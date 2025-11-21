'use client'

import { useState, useEffect } from 'react'

interface Meal {
  id?: number
  date: string
  mealType: string
  name: string
  ingredients: string
}

interface MealEditorProps {
  meal: Meal | null
  isOpen: boolean
  onClose: () => void
  onSave: () => void
}

export default function MealEditor({ meal, isOpen, onClose, onSave }: MealEditorProps) {
  const [name, setName] = useState('')
  const [ingredients, setIngredients] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (meal) {
      setName(meal.name || '')
      setIngredients(meal.ingredients || '')
    } else {
      setName('')
      setIngredients('')
    }
  }, [meal])

  if (!isOpen || !meal) return null

  const handleSave = async () => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/meals', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id: meal.id,
          date: meal.date,
          mealType: meal.mealType,
          name,
          ingredients,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to save meal')
      }

      onSave()
      onClose()
    } catch (error) {
      console.error('Failed to save meal:', error)
      alert('Failed to save meal. Please check the console for details.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!meal.id) {
      onClose()
      return
    }

    if (!confirm('Delete this meal?')) return

    setIsLoading(true)
    try {
      const response = await fetch(`/api/meals/${meal.id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to delete meal')
      }

      onSave()
      onClose()
    } catch (error) {
      console.error('Failed to delete meal:', error)
      alert('Failed to delete meal. Please check the console for details.')
    } finally {
      setIsLoading(false)
    }
  }

  const getMealTypeLabel = (type: string) => {
    return type.charAt(0).toUpperCase() + type.slice(1)
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
        <div className="p-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                Edit {getMealTypeLabel(meal.mealType)}
              </h2>
              <p className="text-sm text-gray-500 mt-1">{meal.date}</p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
              disabled={isLoading}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                Meal Name
              </label>
              <input
                type="text"
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., Scrambled eggs"
                disabled={isLoading}
              />
            </div>

            <div>
              <label htmlFor="ingredients" className="block text-sm font-medium text-gray-700 mb-1">
                Ingredients
              </label>
              <textarea
                id="ingredients"
                value={ingredients}
                onChange={(e) => setIngredients(e.target.value)}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="eggs, butter, milk, salt, pepper"
                disabled={isLoading}
              />
              <p className="text-xs text-gray-500 mt-1">Separate with commas</p>
            </div>
          </div>

          <div className="flex justify-between mt-6">
            <div>
              {meal.id && (
                <button
                  onClick={handleDelete}
                  disabled={isLoading}
                  className="px-4 py-2 text-red-600 hover:text-red-700 font-medium disabled:opacity-50"
                >
                  Delete
                </button>
              )}
            </div>
            <div className="flex gap-2">
              <button
                onClick={onClose}
                disabled={isLoading}
                className="px-4 py-2 text-gray-700 hover:text-gray-900 font-medium disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={isLoading}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 font-medium disabled:opacity-50"
              >
                {isLoading ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
