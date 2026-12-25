import {
  findIngredient,
  type Ingredient,
} from './ingredients'

import {
  analyzeBalance,
  calculateBalanceScore,
  generateBalanceSuggestions,
  type BalanceAnalysis,
  type BalanceProfile,
} from './balance'

export type RecipeIngredientInput = {
  name: string
  amount: string
}

export type ParsedIngredient = {
  originalName: string
  quantity: number
  unit: string
  ingredient: Ingredient | undefined
  isValid: boolean
  volumeMl: number | undefined
}

export type RecipeBalanceResult = Omit<
  BalanceAnalysis,
  'score'
> & {
  score: number | null
  unknownIngredients: string[]
  recognizedIngredients: number
  totalIngredients: number
  confidence: number
  unweightedIngredients: string[]
  warnings: string[]
}

/**
 * Conversions vers les millilitres.
 *
 * Seules les unités de volume sont converties.
 * Les feuilles, branches, tranches et pièces ne sont
 * pas assimilées artificiellement à un volume.
 */
const UNIT_CONVERSIONS: Record<string, number> = {
  ml: 1,
  millilitre: 1,
  millilitres: 1,
  milliliter: 1,
  milliliters: 1,

  cl: 10,
  centilitre: 10,
  centilitres: 10,

  l: 1000,
  litre: 1000,
  litres: 1000,

  oz: 29.5735,
  ounce: 29.5735,
  ounces: 29.5735,

  dash: 0.8,
  dashes: 0.8,
  trait: 0.8,
  traits: 0.8,

  goutte: 0.05,
  gouttes: 0.05,
  drop: 0.05,
  drops: 0.05,

  cuillere: 5,
  'cuillere a cafe': 5,
  'cuillere a the': 5,
  'cuillere a soupe': 15,

  tsp: 5,
  tbsp: 15,
}

function normalizeUnit(unit: string): string {
  return unit
    .trim()
    .toLocaleLowerCase('fr')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\./g, '')
    .replace(/\s+/g, ' ')
}

/**
 * Convertit une quantité textuelle en valeur numérique
 * et identifie son unité.
 *
 * Une quantité non interprétable reçoit isValid: false.
 * Une unité inconnue reste identifiable, mais ne reçoit
 * aucune conversion en millilitres.
 */
export function parseIngredientAmount(
  amount: string
): {
  quantity: number
  unit: string
  isValid: boolean
} {
  const normalized = amount
    .trim()
    .replace(',', '.')

  if (!normalized) {
    return {
      quantity: 0,
      unit: '',
      isValid: false,
    }
  }

  // Fraction mixte : 1 1/2 oz
  const mixedFraction = normalized.match(
    /^(\d+(?:\.\d+)?)\s+(\d+)\s*\/\s*(\d+)\s*(.*)$/
  )

  if (mixedFraction) {
    const denominator = Number(mixedFraction[3])

    if (denominator === 0) {
      return {
        quantity: 0,
        unit: normalizeUnit(mixedFraction[4]),
        isValid: false,
      }
    }

    const quantity =
      Number(mixedFraction[1]) +
      Number(mixedFraction[2]) / denominator

    return {
      quantity,
      unit: normalizeUnit(mixedFraction[4]),
      isValid: Number.isFinite(quantity) && quantity > 0,
    }
  }

  // Fraction simple : 1/2 oz
  const fraction = normalized.match(
    /^(\d+)\s*\/\s*(\d+)\s*(.*)$/
  )

  if (fraction) {
    const denominator = Number(fraction[2])

    if (denominator === 0) {
      return {
        quantity: 0,
        unit: normalizeUnit(fraction[3]),
        isValid: false,
      }
    }

    const quantity =
      Number(fraction[1]) / denominator

    return {
      quantity,
      unit: normalizeUnit(fraction[3]),
      isValid: Number.isFinite(quantity) && quantity > 0,
    }
  }

  // Quantité décimale ou entière : 25 ml, 1.5 cl
  const match = normalized.match(
    /^(\d+(?:\.\d+)?)\s*(.*)$/
  )

  if (!match) {
    return {
      quantity: 0,
      unit: '',
      isValid: false,
    }
  }

  const quantity = Number(match[1])

  return {
    quantity,
    unit: normalizeUnit(match[2]),
    isValid: Number.isFinite(quantity) && quantity > 0,
  }
}

/**
 * Convertit une quantité en millilitres lorsque
 * l'unité est reconnue comme une unité de volume.
 */
function convertToMillilitres(
  quantity: number,
  unit: string
): number | undefined {
  const conversion = UNIT_CONVERSIONS[unit]

  if (conversion === undefined) {
    return undefined
  }

  const result = quantity * conversion

  return Number.isFinite(result) && result > 0
    ? result
    : undefined
}

/**
 * Analyse les quantités et associe chaque ingrédient
 * à son entrée éventuelle dans le catalogue.
 */
export function parseRecipeIngredients(
  inputs: RecipeIngredientInput[]
): ParsedIngredient[] {
  return inputs.map((item) => {
    const parsed = parseIngredientAmount(item.amount)

    const volumeMl = parsed.isValid
      ? convertToMillilitres(
          parsed.quantity,
          parsed.unit
        )
      : undefined

    return {
      originalName: item.name,
      quantity: parsed.quantity,
      unit: parsed.unit,
      ingredient: findIngredient(item.name),
      isValid: parsed.isValid,
      volumeMl,
    }
  })
}
/**
 * Retourne le poids volumique exploitable d'un ingrédient.
 *
 * Les ingrédients sans conversion fiable sont exclus
 * du calcul pondéré.
 */
function getIngredientWeight(
  item: ParsedIngredient
): number {
  return item.volumeMl ?? 0
}

/**
 * Analyse une recette en pondérant les profils gustatifs
 * selon les volumes reconnus et convertibles.
 */
export function analyzeWeightedRecipe(
  inputs: RecipeIngredientInput[]
): RecipeBalanceResult {
  const parsed = parseRecipeIngredients(inputs)

  const recognized = parsed.filter(
    (item) => item.ingredient !== undefined
  )

  const unknownIngredients = parsed
    .filter((item) => item.ingredient === undefined)
    .map((item) => item.originalName)

  const unweighted = recognized.filter(
    (item) => item.volumeMl === undefined
  )

  const unweightedIngredients = unweighted.map(
    (item) => item.originalName
  )

  const totalWeight = recognized.reduce(
    (sum, item) => sum + getIngredientWeight(item),
    0
  )

  const profile: BalanceProfile = {
    acidity: 0,
    sweetness: 0,
    bitterness: 0,
    body: 0,
    intensity: 0,
  }

  if (totalWeight > 0) {
    const keys: (keyof BalanceProfile)[] = [
      'acidity',
      'sweetness',
      'bitterness',
      'body',
      'intensity',
    ]

    for (const item of recognized) {
      const weight =
        getIngredientWeight(item) / totalWeight

      // Les ingrédients sans volume exploitable
      // ont un poids nul et ne modifient pas le profil.
      if (weight === 0 || !item.ingredient) {
        continue
      }

      for (const key of keys) {
        profile[key] +=
          item.ingredient.taste[key] * weight
      }
    }
  }

    const hasUsableVolumes = totalWeight > 0

  const score = hasUsableVolumes
    ? calculateBalanceScore(profile)
    : null

  const {
    strengths,
    weaknesses,
  } = hasUsableVolumes
    ? analyzeBalance(profile)
    : {
        strengths: [],
        weaknesses: [],
      }

  const suggestions = hasUsableVolumes
    ? generateBalanceSuggestions(profile)
    : []

  /**
   * La confiance mesure ici la reconnaissance
   * des ingrédients, pas la fiabilité des dosages.
   */
  const confidence = parsed.length === 0
    ? 0
    : Math.round(
        (recognized.length / parsed.length) * 100
      )

  const warnings: string[] = []

  if (unknownIngredients.length > 0) {
    warnings.push(
      `${unknownIngredients.length} ingrédient(s) non reconnu(s) dans le catalogue.`
    )
  }

  const invalidAmounts = parsed.filter(
    (item) => !item.isValid
  )

  if (invalidAmounts.length > 0) {
    warnings.push(
      `${invalidAmounts.length} quantité(s) invalide(s) ou non interprétable(s).`
    )
  }

  if (unweightedIngredients.length > 0) {
    warnings.push(
      `${unweightedIngredients.length} ingrédient(s) reconnu(s), mais sans unité de volume exploitable.`
    )
  }

    if (totalWeight === 0) {
    warnings.push(
      'Aucun volume exploitable : le score et le profil gustatif ne peuvent pas être calculés correctement.'
    )
    }

  if (unknownIngredients.length === 0 &&
      unweightedIngredients.length === 0 &&
      invalidAmounts.length === 0 &&
      parsed.length > 0) {
    warnings.push(
      'Toutes les quantités reconnues ont été converties en volume.'
    )
  }

  return {
    score,
    profile,
    strengths,
    weaknesses,
    suggestions,
    unknownIngredients,
    recognizedIngredients: recognized.length,
    totalIngredients: parsed.length,
    confidence,
    unweightedIngredients,
    warnings,
  }
}
