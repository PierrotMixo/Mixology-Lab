import type { Recipe } from './types'

/**
 * Persistance locale des recettes de Mixology Lab.
 *
 * Ce module reste indépendant des favoris existants :
 * - favoris : `mixology-saved`
 * - mémoire des recettes : `mixology-memory`
 *
 * Les fonctions sont utilisables côté navigateur. En environnement sans
 * localStorage (SSR, tests ou stockage indisponible), elles échouent sans
 * faire planter l'application.
 */

const STORAGE_KEY = 'mixology-memory'

function getStorage(): Storage | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return null
    }

    return window.localStorage
  } catch {
    // Certains navigateurs peuvent refuser l'accès au stockage.
    return null
  }
}

function isRecipe(value: unknown): value is Recipe {
  if (typeof value !== 'object' || value === null) {
    return false
  }

  const candidate = value as Partial<Recipe>

  return (
    typeof candidate.id === 'string' &&
    typeof candidate.name === 'string' &&
    Array.isArray(candidate.ingredients) &&
    Array.isArray(candidate.method)
  )
}

/**
 * Récupère les recettes mémorisées.
 * Les entrées invalides sont ignorées afin de tolérer un ancien stockage
 * incomplet ou corrompu.
 */
export function getRecipeMemory(): Recipe[] {
  const storage = getStorage()
  if (!storage) return []

  try {
    const raw = storage.getItem(STORAGE_KEY)
    if (!raw) return []

    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []

    return parsed.filter(isRecipe)
  } catch {
    return []
  }
}

/**
 * Enregistre une recette dans la mémoire.
 * Une recette portant le même identifiant est remplacée, sans créer de doublon.
 * Retourne la liste mise à jour, ou null si le stockage est indisponible.
 */
export function saveRecipeToMemory(recipe: Recipe): Recipe[] | null {
  if (!isRecipe(recipe)) return null

  const storage = getStorage()
  if (!storage) return null

  try {
    const current = getRecipeMemory()
    const updated = [
      recipe,
      ...current.filter(item => item.id !== recipe.id),
    ]

    storage.setItem(STORAGE_KEY, JSON.stringify(updated))
    return updated
  } catch {
    return null
  }
}

/**
 * Supprime une recette de la mémoire à partir de son identifiant.
 * Retourne la liste mise à jour, ou null si le stockage est indisponible.
 */
export function removeRecipeFromMemory(id: string): Recipe[] | null {
  const storage = getStorage()
  if (!storage) return null

  try {
    const updated = getRecipeMemory().filter(recipe => recipe.id !== id)
    storage.setItem(STORAGE_KEY, JSON.stringify(updated))
    return updated
  } catch {
    return null
  }
}

/**
 * Vide entièrement la mémoire des recettes.
 * Retourne true si l'opération a réussi.
 */
export function clearRecipeMemory(): boolean {
  const storage = getStorage()
  if (!storage) return false

  try {
    storage.removeItem(STORAGE_KEY)
    return true
  } catch {
    return false
  }
}

/**
 * Vérifie si une recette est déjà présente dans la mémoire.
 */
export function isRecipeInMemory(id: string): boolean {
  return getRecipeMemory().some(recipe => recipe.id === id)
}
