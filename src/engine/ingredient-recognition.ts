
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

/**
 * Normalise une entrée utilisateur.
 */
function normalize(value: string): string {
  return normalizeIngredientName(value.trim())
}

/**
 * Recherche un ingrédient reconnu dans le catalogue.
 */
function resolveIngredient(
  value: string
): Ingredient | undefined {
  const normalized = normalize(value)

  if (!normalized) return undefined

  return findIngredient(value)
}

/**
 * Génère des suggestions sans doublons.
 */
function getSuggestions(
  value: string,
  limit = 3
): Ingredient[] {
  const query = normalize(value)

  if (!query) return []

  const results = searchIngredients(value)
  const unique = new Map<string, Ingredient>()

  for (const ingredient of results) {
    if (!ingredient?.id) continue

    if (!unique.has(ingredient.id)) {
      unique.set(ingredient.id, ingredient)
    }
  }

  return Array.from(unique.values()).slice(0, limit)
}

/**
 * Reconnaît les ingrédients saisis.
 *
 * Séparateurs acceptés :
 * - virgule
 * - point-virgule
 * - retour à la ligne
 *
 * Les doublons sont supprimés par identifiant
 * lorsqu'un ingrédient est reconnu.
 */
export function recognizeIngredientInputs(
  input: string
): IngredientRecognition[] {
  if (!input.trim()) return []

  const values = input
    .split(/[,;\n]+/)
    .map(value => value.trim())
    .filter(Boolean)

  const seenIngredientIds = new Set<string>()
  const seenUnknownNames = new Set<string>()

  const results: IngredientRecognition[] = []

  for (const value of values) {
    const normalized = normalize(value)

    if (!normalized) continue

    const ingredient = resolveIngredient(value)

    if (ingredient) {
      if (seenIngredientIds.has(ingredient.id)) {
        continue
      }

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

    if (seenUnknownNames.has(normalized)) {
      continue
    }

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
