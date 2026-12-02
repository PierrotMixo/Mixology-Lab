
import {
  findIngredient,
  searchIngredients,
  normalizeIngredientName,
  type Ingredient,
} from './ingredients'

export type IngredientRecognition =
  | {
      input: string
      normalized: string
      confidence: 'confirmed'
      ingredient: Ingredient
      suggestions: []
    }
  | {
      input: string
      normalized: string
      confidence: 'unknown'
      suggestions: Ingredient[]
    }

function scoreSuggestion(
  ingredient: Ingredient,
  query: string
): number {
  const name = normalizeIngredientName(ingredient.name)

  const aliases = ingredient.aliases.map(
    normalizeIngredientName
  )

  const aromas = ingredient.aromas.map(
    normalizeIngredientName
  )

  let score = 0

  if (name.startsWith(query)) score = Math.max(score, 80)
  if (query.includes(name)) score = Math.max(score, 65)
  if (name.includes(query)) score = Math.max(score, 70)

  for (const alias of aliases) {
    if (alias.startsWith(query)) {
      score = Math.max(score, 75)
    }

    if (alias.includes(query) || query.includes(alias)) {
      score = Math.max(score, 60)
    }
  }

  for (const aroma of aromas) {
    if (aroma.includes(query) || query.includes(aroma)) {
      score = Math.max(score, 30)
    }
  }

  return score
}

function getSuggestions(
  query: string,
  limit = 3
): Ingredient[] {
  if (!query) return []

  return searchIngredients(query)
    .map(ingredient => ({
      ingredient,
      score: scoreSuggestion(ingredient, query),
    }))
    .filter(result => result.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(result => result.ingredient)
}

export function recognizeIngredientInputs(
  input: string
): IngredientRecognition[] {
  const values = input
    .split(/[,;\n]+/)
    .map(value => value.trim())
    .filter(Boolean)

  const uniqueValues = new Map<string, string>()

for (const value of values) {
  const normalized = normalizeIngredientName(value)

  if (!normalized) continue

  const ingredient = findIngredient(value)

  const uniqueKey = ingredient
    ? normalizeIngredientName(ingredient.name)
    : normalized

  if (!uniqueValues.has(uniqueKey)) {
    uniqueValues.set(uniqueKey, value)
  }
}
  return Array.from(uniqueValues.values()).map(value => {
    const normalized = normalizeIngredientName(value)
    const ingredient = findIngredient(value)

    if (ingredient) {
      return {
        input: value,
        normalized,
        confidence: 'confirmed',
        ingredient,
        suggestions: [],
      }
    }

    return {
      input: value,
      normalized,
      confidence: 'unknown',
      suggestions: getSuggestions(value),
    }
  })
}
