
import {
  ingredients,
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

/**
 * Normalise une valeur pour les comparaisons.
 */
function normalize(value: string): string {
  return normalizeIngredientName(value.trim())
}

/**
 * Recherche un ingrédient par son nom exact
 * ou par l'un de ses alias.
 */
function resolveIngredient(
  value: string
): Ingredient | undefined {
  const query = normalize(value)

  if (!query) return undefined

  return ingredients.find(ingredient => {
    const name = normalize(ingredient.name)

    const aliases = (ingredient.aliases ?? [])
      .map(normalize)
      .filter(Boolean)

    return name === query || aliases.includes(query)
  })
}

/**
 * Calcule la pertinence d'une suggestion.
 */
function scoreSuggestion(
  ingredient: Ingredient,
  query: string
): number {
  const name = normalize(ingredient.name)

  const aliases = (ingredient.aliases ?? [])
    .map(normalize)
    .filter(Boolean)

  const aromas = (ingredient.aromas ?? [])
    .map(normalize)
    .filter(Boolean)

  let score = 0

  if (name === query) {
    score = 100
  } else if (name.startsWith(query)) {
    score = 85
  } else if (name.includes(query)) {
    score = 75
  }

  for (const alias of aliases) {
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
    const ingredient = findIngredient(value)

    const key = ingredient
      ? `ingredient:${ingredient.id}`
      : `unknown:${normalized}`

    if (normalized && !uniqueValues.has(key)) {
      uniqueValues.set(key, value)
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
    if (!key || unique.has(key)) continue

    unique.set(key, ingredient)
  }

  return Array.from(unique.values())
    .map(ingredient => ({
      ingredient,
      score: scoreSuggestion(ingredient, query),
    }))
    .filter(result => result.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(result => result.ingredient)
}

/**
 * Reconnaît les ingrédients saisis par l'utilisateur.
 *
 * Séparateurs acceptés :
 * - virgule
 * - point-virgule
 * - retour à la ligne
 *
 * Les doublons sont supprimés.
 */

export function recognizeIngredientInputs(
  input: string
): IngredientRecognition[] {
  const values = input
    .split(/[,;\n]+/)
    .map(value => value.trim())
    .filter(Boolean)

  const seenIngredientIds = new Set<string>()
  const seenUnknownNames = new Set<string>()
  const results: IngredientRecognition[] = []

  for (const value of values) {
    const normalized = normalizeIngredientName(value)

    if (!normalized) continue

    const ingredient = findIngredient(value)

    if (ingredient) {
      if (seenIngredientIds.has(ingredient.id)) continue

      seenIngredientIds.add(ingredient.id)

      results.push({
        input: value,
        normalized,
        confidence: 'confirmed',
        ingredient,
        suggestions: [],
      })

      continue
    }

    if (seenUnknownNames.has(normalized)) continue

    seenUnknownNames.add(normalized)

    results.push({
      input: value,
      normalized,
      confidence: 'unknown',
      suggestions: getSuggestions(value),
    })
  }

  return results
}

  >()

  for (const value of values) {
    const normalized = normalize(value)

    if (!normalized) continue

    const ingredient = resolveIngredient(value)

    const key = ingredient
      ? `ingredient:${ingredient.id}`
      : `unknown:${normalized}`

    if (!uniqueValues.has(key)) {
      uniqueValues.set(key, {
        value,
        ingredient,
      })
    }
  }

  return Array.from(uniqueValues.values()).map(
    ({ value, ingredient }) => {
      const normalized = normalize(value)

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
    }
  )
}
