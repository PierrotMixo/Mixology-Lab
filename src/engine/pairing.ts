import {
  findIngredient,
  type Ingredient,
} from './ingredients'

import {
  compareAromaProfiles,
  type AromaPairMatch,
} from './aromas'

export type PairingType =
  | 'complementarity'
  | 'contrast'
  | 'shared_aromas'

export type PairingConfidence =
  | 'low'
  | 'moderate'
  | 'high'

export type PairingResult = {
  ingredientA: string
  ingredientB: string
  score: number
  confidence: PairingConfidence
  type: PairingType[]
  sharedAromas: string[]
  matches: AromaPairMatch[]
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
 * Évalue la complémentarité entre les goûts.
 * Une différence n'est intéressante que si elle
 * crée un équilibre potentiel.
 */
function getTasteComplementarity(
  ingredientA: Ingredient,
  ingredientB: Ingredient
): number {
  const a = ingredientA.taste
  const b = ingredientB.taste

  let score = 0

  if (a.acidity >= 3 && b.sweetness >= 2) {
    score += 12
  }

  if (b.acidity >= 3 && a.sweetness >= 2) {
    score += 12
  }

  if (a.bitterness >= 3 && b.sweetness >= 2) {
    score += 8
  }

  if (b.bitterness >= 3 && a.sweetness >= 2) {
    score += 8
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
 * Évalue les contrastes gustatifs utiles.
 * Les écarts seuls ne suffisent pas : ils doivent
 * correspondre à une opposition identifiable.
 */

function getContrastScore(
  ingredientA: Ingredient,
  ingredientB: Ingredient
): number {
  const a = ingredientA.taste
  const b = ingredientB.taste

  let score = 0

  // Contraste de texture :
  // une différence de corps peut apporter du relief.
  const bodyDifference = Math.abs(a.body - b.body)

  if (
    bodyDifference >= 2 &&
    Math.abs(a.intensity - b.intensity) <= 2
  ) {
    score += 6
  }

  // Contraste d'intensité :
  // une différence modérée peut structurer l'association.
  const intensityDifference = Math.abs(
    a.intensity - b.intensity
  )

  if (
    intensityDifference >= 2 &&
    intensityDifference <= 3 &&
    bodyDifference <= 2
  ) {
    score += 4
  }

  return score
}


/**
 * Compare les profils aromatiques.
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
    similarity: clamp(comparison.similarity),
    matches : comparison.matches,
  }
}

/**
 * Détermine la confiance à partir des signaux
 * indépendants disponibles.
 */

/**
 * Détermine le niveau de confiance à partir
 * du score global et des signaux indépendants.
 */
function getConfidence(
  score: number,
  aromaSimilarity: number,
  sharedTagsCount: number,
  tasteScore: number,
  contrastScore: number
): PairingConfidence {
  let evidence = 0

  if (aromaSimilarity >= 35) evidence += 1
  if (sharedTagsCount >= 2) evidence += 1
  if (tasteScore >= 12) evidence += 1
  if (contrastScore >= 8) evidence += 1

  if (score >= 60 && evidence >= 2) {
    return 'high'
  }

  if (score >= 35 && evidence >= 1) {
    return 'moderate'
  }

  return 'low'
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
  const contrast = contrastScore >= 8
  const hasAromaAffinity = aromaAnalysis.similarity >= 25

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

  // Les affinités aromatiques représentent
// jusqu'à 40 points.
const aromaScore = Math.round(
  aromaAnalysis.similarity * 0.4
)

// Les tags apportent un bonus limité.
const tagScore = Math.min(
  sharedTags.length * 3,
  9
)

// Aucun bonus artificiel : seuls les critères
// réellement identifiés contribuent au score.
const score = clamp(
  Math.round(
    aromaScore +
    tagScore +
    tasteScore +
    contrastScore
  )
)

  const confidence = getConfidence(
    score,
    aromaAnalysis.similarity,
    sharedTags.length,
    tasteScore,
    contrastScore
  )

  const explanationParts: string[] = []

// Identifier les complémentarités acidité / douceur.
const acidSweetAtoB =
  ingredientA.taste.acidity >= 3 &&
  ingredientB.taste.sweetness >= 2

const acidSweetBtoA =
  ingredientB.taste.acidity >= 3 &&
  ingredientA.taste.sweetness >= 2

if (aromaAnalysis.matches.length > 0) {
  for (const match of aromaAnalysis.matches) {
    if (match.exact) {
      explanationParts.push(
        `Correspondance aromatique directe : ${match.aromaA}.`
      )
      continue
    }

    const details: string[] = []

    if (match.familyName) {
      details.push(`famille aromatique ${match.familyName}`)
    }

    if (match.sharedTags.length > 0) {
      details.push(
        `notes communes : ${match.sharedTags.join(', ')}`
      )
    }

    const detailText = details.length > 0
      ? ` (${details.join(' ; ')})`
      : ''

    explanationParts.push(
      `${match.aromaA} présente une proximité avec ${match.aromaB}${detailText} (similarité : ${match.similarity} %).`
    )
  }
}

// Expliquer précisément le rôle de chaque ingrédient.
if (acidSweetAtoB) {
  explanationParts.push(
    `${ingredientA.name} apporte une acidité qui peut équilibrer la douceur de ${ingredientB.name}.`
  )
}

if (acidSweetBtoA) {
  explanationParts.push(
    `${ingredientB.name} apporte une acidité qui peut équilibrer la douceur de ${ingredientA.name}.`
  )
}

// Identifier les complémentarités amertume / douceur.
const bitterSweetAtoB =
  ingredientA.taste.bitterness >= 3 &&
  ingredientB.taste.sweetness >= 2

const bitterSweetBtoA =
  ingredientB.taste.bitterness >= 3 &&
  ingredientA.taste.sweetness >= 2

if (bitterSweetAtoB) {
  explanationParts.push(
    `${ingredientA.name} apporte une amertume que la douceur de ${ingredientB.name} peut contribuer à adoucir.`
  )
}

if (bitterSweetBtoA) {
  explanationParts.push(
    `${ingredientB.name} apporte une amertume que la douceur de ${ingredientA.name} peut contribuer à adoucir.`
  )
}

// Conserver une explication générale si la complémentarité
// provient d'autres critères gustatifs.
if (
  complementarity &&
  !acidSweetAtoB &&
  !acidSweetBtoA
) {
  explanationParts.push(
    'Les profils gustatifs présentent une complémentarité intéressante.'
  )
}

if (contrast) {
  const bodyA = ingredientA.taste.body
  const bodyB = ingredientB.taste.body

  const intensityA = ingredientA.taste.intensity
  const intensityB = ingredientB.taste.intensity

  const bodyDifference = Math.abs(bodyA - bodyB)
  const intensityDifference = Math.abs(
    intensityA - intensityB
  )

  // Identifier l'ingrédient qui apporte le plus de corps.
  if (
    bodyDifference >= 2 &&
    intensityDifference <= 2
  ) {
    const richerIngredient =
      bodyA > bodyB ? ingredientA : ingredientB

    const lighterIngredient =
      bodyA > bodyB ? ingredientB : ingredientA

    explanationParts.push(
      `${richerIngredient.name} apporte davantage de corps que ${lighterIngredient.name}, ce qui peut donner du relief à l'association.`
    )
  }

  // Identifier l'ingrédient qui apporte le plus d'intensité.
  if (
    intensityDifference >= 2 &&
    intensityDifference <= 3 &&
    bodyDifference <= 2
  ) {
    const strongerIngredient =
      intensityA > intensityB ? ingredientA : ingredientB

    const softerIngredient =
      intensityA > intensityB ? ingredientB : ingredientA

    explanationParts.push(
      `${strongerIngredient.name} présente une intensité supérieure à ${softerIngredient.name}, ce qui peut structurer l'association.`
    )
  }
}

if (sharedTags.length > 0) {
  explanationParts.push(
    `Affinités communes : ${sharedTags.join(', ')}.`
  )
}

if (explanationParts.length === 0) {
  explanationParts.push(
    'Peu de signaux d’affinité ont été identifiés dans la base actuelle. Une dégustation permettra de valider cette association.'
  )
}

const confidenceText: Record<PairingConfidence, string> = {
  low: 'Confiance limitée : peu de critères concordants.',
  moderate: 'Confiance modérée : plusieurs critères concordent.',
  high: 'Confiance élevée : plusieurs signaux indépendants concordent.',
}

explanationParts.push(confidenceText[confidence])

  return {
    ingredientA: ingredientA.name,
    ingredientB: ingredientB.name,
    score,
    confidence,
    type,
    sharedAromas,
    matches: aromaAnalysis.matches,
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

  if (!source || !Number.isFinite(limit) || limit <= 0) {
    return []
  }

  return candidates
    .filter(candidate =>
      candidate.id !== source.id
    )
    .map(candidate => {
      const comparison = compareIngredients(
        source,
        candidate
      )

      const reasons: string[] = []

if (comparison.matches.length > 0) {
  for (const match of comparison.matches) {
    if (match.exact) {
      reasons.push(
        `Correspondance aromatique directe : ${match.aromaA}`
      )
      continue
    }

    const details: string[] = []

    if (match.familyName) {
      details.push(`famille ${match.familyName}`)
    }

    if (match.sharedTags.length > 0) {
      details.push(
        `notes communes : ${match.sharedTags.join(', ')}`
      )
    }

    const detailText = details.length > 0
      ? ` (${details.join(' ; ')})`
      : ''

    reasons.push(
      `Proximité entre ${match.aromaA} et ${match.aromaB}${detailText}`
    )
  }
} else if (comparison.sharedAromas.length > 0) {
  reasons.push(
    `Proximités aromatiques : ${comparison.sharedAromas.join(', ')}`
  )
}

      if (comparison.sharedTags.length > 0) {
        reasons.push(
          `Affinités communes : ${comparison.sharedTags.join(', ')}`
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
