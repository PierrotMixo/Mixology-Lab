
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
 *
 * La recherche directe dans le catalogue évite
 * de dépendre uniquement de findIngredient().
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
    if (alias === query) {
      score = Math.max(score, 100)
    } else if (alias.startsWith(query)) {
      score = Math.max(score, 85)
    } else if (
      alias.includes(query) ||
      query.includes(alias)
    ) {
      score = Math.max(score, 65)
    }
  }

  for (const aroma of aromas) {
    if (
      aroma &&
      (aroma.includes(query) || query.includes(aroma))
    ) {
      score = Math.max(score, 30)
    }
  }

  return score
}

/**
 * Génère des suggestions pertinentes et sans doublons.
 */
function getSuggestions(
  value: string,
  limit = 3
): Ingredient[] {
  const query = normalize(value)

  if (!query) return []

  const unique = new Map<string, Ingredient>()

  for (const ingredient of ingredients) {
    const key = normalize(ingredient.name)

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
 * Les doublons sont supprimés à partir de l'identité
 * canonique de l'ingrédient.
 */
export function recognizeIngredientInputs(

export function recognizeIngredientInputs(
  input: string
): IngredientRecognition[] {
  const values = input
    .split(/[;,\n]+/)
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

  >()

  for (const value of values) {
    const normalized = normalize(value)

    if (!normalized) continue

    const ingredient = resolveIngredient(value)

    const uniqueKey = ingredient
      ? normalize(ingredient.name)
      : normalized

    if (!uniqueValues.has(uniqueKey)) {
      uniqueValues.set(uniqueKey, {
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
