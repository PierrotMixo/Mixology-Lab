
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
 * Produit une clé canonique pour identifier un ingrédient.
 *
 * Les différentes écritures d'un même ingrédient
 * doivent partager la même clé.
 */
function getCanonicalKey(ingredient: Ingredient): string {
  const name = normalize(ingredient.name)

  // Harmonisation des variantes anglaises et françaises.
  const aliases: Record<string, string> = {
    lime: 'citron vert',
    'green lemon': 'citron vert',
  }

  return aliases[name] ?? name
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

    const key = getCanonicalKey(ingredient)

    if (!key || unique.has(key)) continue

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
 * Les doublons reconnus sont fusionnés
 * à partir de leur nom canonique.
 */

export function recognizeIngredientInputs(
  input: string
): IngredientRecognition[] {
  if (!input.trim()) return []

  const values = input
    .split(/[,;\n]+/)
    .map(value => value.trim())
    .filter(Boolean)

  const uniqueResults = new Map<
    string,
    IngredientRecognition
  >()

  for (const value of values) {
    const normalized = normalizeIngredientName(value)

    if (!normalized) continue

    const ingredient = findIngredient(value)

    if (ingredient) {
      const key = `ingredient:${ingredient.id}`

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


  for (const value of values) {
    const normalized = normalize(value)

    if (!normalized) continue

    const ingredient = findIngredient(value)

console.log('[DEBUG INGREDIENT]', {
  saisi: value,
  normalise: normalized,
  id: ingredient?.id,
  nom: ingredient?.name,
  cle: ingredient ? getCanonicalKey(ingredient) : null,
})

    if (ingredient) {
      const canonicalKey = getCanonicalKey(ingredient)
      const key = `ingredient:${canonicalKey}`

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
