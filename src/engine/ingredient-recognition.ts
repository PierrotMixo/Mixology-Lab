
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

    const key = ingredient.id.toLowerCase()

    if (unique.has(key)) continue

    unique.set(key, ingredient)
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
 * Les ingrédients reconnus sont dédoublonnés
 * grâce à leur identifiant dans le catalogue.
 */
export function recognizeIngredientInputs(
  input: string
): IngredientRecognition[] {
  const values = input
    .split(/[,;\n]+/)
    .map(value => value.trim())
    .filter(Boolean)

  const uniqueResults = new Map<string, IngredientRecognition>()

  for (const value of values) {
    const normalized = normalize(value)

    if (!normalized) continue

    const ingredient = findIngredient(value)
    console.log('[DIAGNOSTIC]', {
    saisi: value,
    normalise: normalized,
    id: ingredient?.id,
    nom: ingredient?.name,
  })
    if (ingredient) {
      const key = `ingredient:${ingredient.id.toLowerCase()}`

      if (!uniqueResults.has(key)) {
        uniqueResults.set(key, {
          input: value,
          normalized,
          confidence: 'confirmed',
          ingredient,
          suggestions: [],
        })
      }

      continue
    }

    const key = `unknown:${normalized}`

    if (!uniqueResults.has(key)) {
      uniqueResults.set(key, {
        input: value,
        normalized,
        confidence: 'unknown',
        suggestions: getSuggestions(value),
      })
    }
  }

  return Array.from(uniqueResults.values())
}
