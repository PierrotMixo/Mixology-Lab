import type { Ingredient } from './ingredients'

export type BalanceProfile = {
  acidity: number
  sweetness: number
  bitterness: number
  body: number
  intensity: number
}

export type CocktailStyle =
  | 'general'
  | 'sour'
  | 'spirit-forward'
  | 'highball'
  | 'tropical'
  | 'bitter'

export type BalanceAnalysis = {
  score: number
  profile: BalanceProfile
  strengths: string[]
  weaknesses: string[]
  suggestions: string[]
}

type BalanceTarget = {
  profile: BalanceProfile
  weights: BalanceProfile
  tolerance: number
}

const clamp = (
  value: number,
  min = 0,
  max = 5
): number => {
  if (!Number.isFinite(value)) return min
  return Math.max(min, Math.min(max, value))
}

const emptyProfile = (): BalanceProfile => ({
  acidity: 0,
  sweetness: 0,
  bitterness: 0,
  body: 0,
  intensity: 0,
})

/**
 * Objectifs sensoriels propres à chaque style.
 *
 * Ces valeurs sont des repères de travail sur une échelle
 * de 0 à 5. Elles ne constituent pas des normes absolues.
 */
const BALANCE_TARGETS: Record<
  CocktailStyle,
  BalanceTarget
> = {
  general: {
    profile: {
      acidity: 2.5,
      sweetness: 2.5,
      bitterness: 1.5,
      body: 2.5,
      intensity: 3,
    },
    weights: {
      acidity: 25,
      sweetness: 25,
      bitterness: 15,
      body: 15,
      intensity: 20,
    },
    tolerance: 0.75,
  },

  sour: {
    profile: {
      acidity: 3.8,
      sweetness: 2.8,
      bitterness: 0.8,
      body: 2.8,
      intensity: 3.5,
    },
    weights: {
      acidity: 30,
      sweetness: 25,
      bitterness: 10,
      body: 15,
      intensity: 20,
    },
    tolerance: 0.8,
  },

  'spirit-forward': {
    profile: {
      acidity: 0.8,
      sweetness: 1.8,
      bitterness: 2.2,
      body: 3.5,
      intensity: 4.5,
    },
    weights: {
      acidity: 10,
      sweetness: 20,
      bitterness: 15,
      body: 20,
      intensity: 35,
    },
    tolerance: 0.85,
  },

  highball: {
    profile: {
      acidity: 2.8,
      sweetness: 1.8,
      bitterness: 1.5,
      body: 1.8,
      intensity: 2.8,
    },
    weights: {
      acidity: 25,
      sweetness: 20,
      bitterness: 15,
      body: 15,
      intensity: 25,
    },
    tolerance: 0.8,
  },

  tropical: {
    profile: {
      acidity: 3,
      sweetness: 3.5,
      bitterness: 0.8,
      body: 3.5,
      intensity: 3.5,
    },
    weights: {
      acidity: 20,
      sweetness: 25,
      bitterness: 10,
      body: 20,
      intensity: 25,
    },
    tolerance: 0.9,
  },

  bitter: {
    profile: {
      acidity: 2,
      sweetness: 2,
      bitterness: 3.8,
      body: 3,
      intensity: 4,
    },
    weights: {
      acidity: 15,
      sweetness: 15,
      bitterness: 30,
      body: 15,
      intensity: 25,
    },
    tolerance: 0.9,
  },
}

const PROFILE_LABELS: Record<
  keyof BalanceProfile,
  string
> = {
  acidity: 'acidité',
  sweetness: 'douceur',
  bitterness: 'amertume',
  body: 'corps et texture',
  intensity: 'intensité aromatique',
}

/**
 * Calcule le profil sensoriel moyen des ingrédients.
 *
 * Les quantités sont facultatives : sans elles, chaque
 * ingrédient possède le même poids dans le calcul.
 *
 * Les poids invalides ou négatifs sont ignorés.
 */
export function calculateBalanceProfile(
  ingredients: Ingredient[],
  ingredientWeights?: number[]
): BalanceProfile {
  if (ingredients.length === 0) {
    return emptyProfile()
  }

  const weights = ingredients.map((_, index) => {
    const weight = ingredientWeights?.[index] ?? 1

    return Number.isFinite(weight) && weight > 0
      ? weight
      : 0
  })

  const totalWeight = weights.reduce(
    (sum, weight) => sum + weight,
    0
  )

  if (totalWeight === 0) {
    return emptyProfile()
  }

  const average = (
    key: keyof Ingredient['taste']
  ): number => {
    const weightedTotal = ingredients.reduce(
      (sum, ingredient, index) =>
        sum +
        clamp(ingredient.taste[key]) * weights[index],
      0
    )

    return clamp(weightedTotal / totalWeight)
  }

  return {
    acidity: average('acidity'),
    sweetness: average('sweetness'),
    bitterness: average('bitterness'),
    body: average('body'),
    intensity: average('intensity'),
  }
}

/**
 * Récupère les objectifs correspondant au style demandé.
 * Un style absent ou inconnu utilise le profil général.
 */
function getBalanceTarget(
  style: CocktailStyle = 'general'
): BalanceTarget {
  return BALANCE_TARGETS[style] ??
    BALANCE_TARGETS.general
}

/**
 * Évalue la proximité du profil avec l'équilibre recherché.
 *
 * Le résultat est compris entre 0 et 100.
 * Un score élevé indique une proximité avec le profil cible,
 * pas une garantie de qualité gustative.
 */
export function calculateBalanceScore(
  profile: BalanceProfile,
  style: CocktailStyle = 'general'
): number {
  const target = getBalanceTarget(style)

  const keys = Object.keys(
    target.profile
  ) as (keyof BalanceProfile)[]

  const penalty = keys.reduce((total, key) => {
    const difference = Math.abs(
      clamp(profile[key]) - target.profile[key]
    )

    return total +
      (difference / 5) * target.weights[key]
  }, 0)

  return Math.round(
    clamp(100 - penalty, 0, 100)
  )
}
/**
 * Compare le profil obtenu aux objectifs du style choisi.
 *
 * Les points forts et les faiblesses sont déterminés
 * par l'écart avec le profil cible.
 */
export function analyzeBalance(
  profile: BalanceProfile,
  style: CocktailStyle = 'general'
): Pick<BalanceAnalysis, 'strengths' | 'weaknesses'> {
  const target = getBalanceTarget(style)

  const strengths: string[] = []
  const weaknesses: string[] = []

  const keys = Object.keys(
    target.profile
  ) as (keyof BalanceProfile)[]

  for (const key of keys) {
    const actual = clamp(profile[key])
    const expected = target.profile[key]
    const difference = Math.abs(actual - expected)

    if (difference <= target.tolerance) {
      strengths.push(
        `${PROFILE_LABELS[key]} adaptée au style`
      )
      continue
    }

    if (difference >= target.tolerance * 2) {
      const direction = actual > expected
        ? 'trop élevée'
        : 'trop faible'

      weaknesses.push(
        `${PROFILE_LABELS[key]} potentiellement ${direction}`
      )
    }
  }

  return {
    strengths,
    weaknesses,
  }
}

/**
 * Génère des pistes de correction en fonction
 * de l'écart entre le profil réel et le profil cible.
 */
export function generateBalanceSuggestions(
  profile: BalanceProfile,
  style: CocktailStyle = 'general'
): string[] {
  const target = getBalanceTarget(style)

  const suggestions: string[] = []

  const keys = Object.keys(
    target.profile
  ) as (keyof BalanceProfile)[]

  for (const key of keys) {
    const actual = clamp(profile[key])
    const expected = target.profile[key]
    const difference = actual - expected

    if (Math.abs(difference) <= target.tolerance) {
      continue
    }

    switch (key) {
      case 'acidity':
        if (difference > 0) {
          suggestions.push(
            'Réduire légèrement les ingrédients acides ou renforcer la rondeur pour mieux intégrer l’acidité.'
          )
        } else {
          suggestions.push(
            'Ajouter une touche d’acidité pour apporter davantage de tension et de fraîcheur.'
          )
        }
        break

      case 'sweetness':
        if (difference > 0) {
          suggestions.push(
            'Réduire le sirop ou choisir un modificateur moins sucré.'
          )
        } else {
          suggestions.push(
            'Augmenter légèrement la douceur avec un sirop ou un modificateur adapté.'
          )
        }
        break

      case 'bitterness':
        if (difference > 0) {
          suggestions.push(
            'Diminuer les bitters ou les ingrédients fortement amers.'
          )
        } else {
          suggestions.push(
            'Introduire une légère touche amère pour apporter davantage de profondeur.'
          )
        }
        break

      case 'body':
        if (difference > 0) {
          suggestions.push(
            'Alléger la texture en réduisant les ingrédients épais ou sirupeux.'
          )
        } else {
          suggestions.push(
            'Apporter davantage de matière avec un ingrédient texturant adapté.'
          )
        }
        break

      case 'intensity':
        if (difference > 0) {
          suggestions.push(
            'Simplifier la composition pour laisser respirer les arômes principaux.'
          )
        } else {
          suggestions.push(
            'Renforcer la signature aromatique avec un ingrédient plus expressif.'
          )
        }
        break
    }
  }

  if (suggestions.length === 0) {
    suggestions.push(
      'Le profil sensoriel est proche de la cible. Une dégustation reste nécessaire pour confirmer l’équilibre.'
    )
  }

  return suggestions
}

/**
 * Analyse complète d'une recette.
 *
 * Le style est facultatif afin de conserver la compatibilité
 * avec les anciens appels à cette fonction.
 */
export function analyzeRecipeBalance(
  ingredients: Ingredient[],
  ingredientWeights?: number[],
  style: CocktailStyle = 'general'
): BalanceAnalysis {
  const profile = calculateBalanceProfile(
    ingredients,
    ingredientWeights
  )

  const score = calculateBalanceScore(
    profile,
    style
  )

  const {
    strengths,
    weaknesses,
  } = analyzeBalance(profile, style)

  const suggestions = generateBalanceSuggestions(
    profile,
    style
  )

  return {
    score,
    profile,
    strengths,
    weaknesses,
    suggestions,
  }
}
