import {
  findIngredient,
  type Ingredient,
} from './ingredients'

import {
  compareAromaProfiles,
} from './aromas'

export type PairingType =
  | 'complementarity'
  | 'contrast'
  | 'shared_aromas'

export type PairingResult = {
  ingredientA: string
  ingredientB: string
  score: number
  type: PairingType[]
  sharedAromas: string[]
  sharedTags: string[]
  explanation: string
}

export type PairingSuggestion = {
  ingredient: Ingredient
  score: number
  reasons: string[]
}

function unique(values: string[]): string[] {
  return [...new Set(values)]
}

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

function clamp(
  value: number,
  min = 0,
  max = 100
): number {
  return Math.max(min, Math.min(max, value))
}

function getSharedTags(
  ingredientA: Ingredient,
  ingredientB: Ingredient
): string[] {
  const tagsB = new Set(
    ingredientB.pairingTags.map(normalizeText)
  )

  return unique(
    ingredientA.pairingTags.filter(tag =>
      tagsB.has(normalizeText(tag))
    )
  )
}

/**
 * Analyse la complémentarité des profils gustatifs.
 */
function getTasteComplementarity(
  ingredientA: Ingredient,
  ingredientB: Ingredient
): number {
  const a = ingredientA.taste
  const b = ingredientB.taste

  let score = 0

  // L'acidité équilibre la douceur.
  if (a.acidity >= 3 && b.sweetness >= 3) score += 12
  if (b.acidity >= 3 && a.sweetness >= 3) score += 12

  // L'amertume peut être équilibrée par le sucre.
  if (a.bitterness >= 3 && b.sweetness >= 2) score += 8
  if (b.bitterness >= 3 && a.sweetness >= 2) score += 8

  // Une différence de corps peut apporter du relief.
  if (Math.abs(a.body - b.body) >= 2) {
    score += 5
  }

  const intensityDifference = Math.abs(
    a.intensity - b.intensity
  )

  if (intensityDifference <= 1) {
    score += 5
  } else if (intensityDifference >= 4) {
    score -= 8
  }

  return score
}

/**
 * Analyse les contrastes gustatifs.
 */
function getContrastScore(
  ingredientA: Ingredient,
  ingredientB: Ingredient
): number {
  const a = ingredientA.taste
  const b = ingredientB.taste

  let score = 0

  if (Math.abs(a.acidity - b.sweetness) >= 2) {
    score += 4
  }

  if (Math.abs(a.bitterness - b.sweetness) >= 2) {
    score += 4
  }

  if (Math.abs(a.body - b.body) >= 2) {
    score += 3
  }

  return score
}

/**
 * Transforme une comparaison aromatique en informations
 * exploitables par le moteur de pairing.
 */
function getAromaAnalysis(
  ingredientA: Ingredient,
  ingredientB: Ingredient
) {
  const comparison = compareAromaProfiles(
    ingredientA.aromas,
    ingredientB.aromas
  )

  return {
    sharedAromas: comparison.shared,
    similarity: comparison.similarity,
  }
}
/**
 * Compare deux ingrédients et calcule leur compatibilité.
 */
export function compareIngredients(
  ingredientA: Ingredient,
  ingredientB: Ingredient
): PairingResult {
  const aromaAnalysis = getAromaAnalysis(
    ingredientA,
    ingredientB
  )

  const sharedAromas = aromaAnalysis.sharedAromas

  const sharedTags = getSharedTags(
    ingredientA,
    ingredientB
  )

  const tasteScore = getTasteComplementarity(
    ingredientA,
    ingredientB
  )

  const contrastScore = getContrastScore(
    ingredientA,
    ingredientB
  )

  const complementarity = tasteScore >= 12
  const contrast = contrastScore >= 7

  const hasAromaAffinity = aromaAnalysis.similarity >= 20

  const type: PairingType[] = []

  if (hasAromaAffinity) {
    type.push('shared_aromas')
  }

  if (complementarity) {
    type.push('complementarity')
  }

  if (contrast) {
    type.push('contrast')
  }

  const aromaScore = Math.round(
    aromaAnalysis.similarity * 0.25
  )

  const score = clamp(
    Math.round(
      25 +
      aromaScore +
      sharedTags.length * 5 +
      tasteScore +
      contrastScore
    )
  )

  const explanationParts: string[] = []

  if (sharedAromas.length > 0) {
    explanationParts.push(
      `Proximités aromatiques : ${sharedAromas.join(', ')}.`
    )
  }

  if (complementarity) {
    explanationParts.push(
      'Les profils gustatifs présentent une complémentarité intéressante.'
    )
  }

  if (contrast) {
    explanationParts.push(
      'Le contraste gustatif peut apporter du relief à cette association.'
    )
  }

  if (sharedTags.length > 0) {
    explanationParts.push(
      `Affinités communes : ${sharedTags.join(', ')}.`
    )
  }

  if (explanationParts.length === 0) {
    explanationParts.push(
      'Aucune affinité forte identifiée dans la base actuelle. Une dégustation permettra de valider cette association.'
    )
  }

  return {
    ingredientA: ingredientA.name,
    ingredientB: ingredientB.name,
    score,
    type,
    sharedAromas,
    sharedTags,
    explanation: explanationParts.join(' '),
  }
}

/**
 * Propose les meilleurs ingrédients à associer
 * avec un ingrédient de référence.
 */
export function suggestPairings(
  ingredientName: string,
  candidates: Ingredient[],
  limit = 5
): PairingSuggestion[] {
  const source = findIngredient(ingredientName)

  if (!source || limit <= 0) {
    return []
  }

  return candidates
    .filter(candidate => candidate.id !== source.id)
    .map(candidate => {
      const comparison = compareIngredients(
        source,
        candidate
      )

      const reasons: string[] = []

      if (comparison.sharedAromas.length > 0) {
        reasons.push(
          `Proximités aromatiques : ${comparison.sharedAromas.join(', ')}`
        )
      }

      if (comparison.sharedTags.length > 0) {
        reasons.push(
          `Affinités gustatives : ${comparison.sharedTags.join(', ')}`
        )
      }

      if (comparison.type.includes('complementarity')) {
        reasons.push('Complémentarité gustative')
      }

      if (comparison.type.includes('contrast')) {
        reasons.push('Contraste gustatif')
      }

      return {
        ingredient: candidate,
        score: comparison.score,
        reasons,
      }
    })
    .filter(item =>
      item.score >= 35 &&
      item.reasons.length > 0
    )
    .sort((a, b) => b.score - a.score)
    .slice(0, Math.floor(limit))
}

/**
 * Génère une explication détaillée entre deux ingrédients.
 */
export function explainPairing(
  ingredientAName: string,
  ingredientBName: string
): PairingResult | null {
  const ingredientA = findIngredient(ingredientAName)
  const ingredientB = findIngredient(ingredientBName)

  if (!ingredientA || !ingredientB) {
    return null
  }

  if (ingredientA.id === ingredientB.id) {
    return null
  }

  return compareIngredients(
    ingredientA,
    ingredientB
  )
}
