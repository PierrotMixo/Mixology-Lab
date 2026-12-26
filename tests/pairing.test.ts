
import { describe, expect, it } from 'vitest'

import {
  findIngredient,
  searchIngredients,
} from '../src/engine/ingredients'

import {
  compareIngredients,
  suggestPairings,
  explainPairing,
} from '../src/engine/pairing'

describe('Comparaison des ingrédients', () => {
  it('compare deux ingrédients connus', () => {
    const gin = findIngredient('Gin')
    const citronVert = findIngredient('Citron vert')

    expect(gin).toBeDefined()
    expect(citronVert).toBeDefined()

    if (!gin || !citronVert) return

    const result = compareIngredients(gin, citronVert)

    expect(result.ingredientA).toBe(gin.name)
    expect(result.ingredientB).toBe(citronVert.name)
  })

  it('produit un score compris entre 0 et 100', () => {
    const gin = findIngredient('Gin')
    const citronVert = findIngredient('Citron vert')

    if (!gin || !citronVert) return

    const result = compareIngredients(gin, citronVert)

    expect(result.score).toBeGreaterThanOrEqual(0)
    expect(result.score).toBeLessThanOrEqual(100)
  })

  it('attribue un niveau de confiance valide', () => {
    const gin = findIngredient('Gin')
    const citronVert = findIngredient('Citron vert')

    if (!gin || !citronVert) return

    const result = compareIngredients(gin, citronVert)

    expect([
      'low',
      'moderate',
      'high',
    ]).toContain(result.confidence)
  })
})

describe('Suggestions d’associations', () => {
  it('retourne un tableau de suggestions', () => {
    const candidates = searchIngredients('')

    const results = suggestPairings(
      'Gin',
      candidates,
      5
    )

    expect(Array.isArray(results)).toBe(true)
  })

  it('respecte le nombre maximal de suggestions', () => {
    const candidates = searchIngredients('')

    const results = suggestPairings(
      'Gin',
      candidates,
      3
    )

    expect(results.length).toBeLessThanOrEqual(3)
  })

  it('classe les suggestions par score décroissant', () => {
    const candidates = searchIngredients('')

    const results = suggestPairings(
      'Gin',
      candidates,
      5
    )

    for (let i = 1; i < results.length; i++) {
      expect(results[i - 1].score).toBeGreaterThanOrEqual(
        results[i].score
      )
    }
  })

  it('exclut le Gin de ses propres suggestions', () => {
    const gin = findIngredient('Gin')

    if (!gin) return

    const results = suggestPairings(
      'Gin',
      searchIngredients(''),
      20
    )

    expect(
      results.some(item => item.ingredient.id === gin.id)
    ).toBe(false)
  })

  it('retourne un tableau vide pour un ingrédient inconnu', () => {
    const results = suggestPairings(
      'Ingrédient totalement inventé',
      searchIngredients('')
    )

    expect(results).toEqual([])
  })
})

describe('Explication des associations', () => {
  it('explique une association entre deux ingrédients connus', () => {
    const result = explainPairing(
      'Gin',
      'Citron vert'
    )

    expect(result).not.toBeNull()

    if (!result) return

    expect(result.explanation.length).toBeGreaterThan(0)
    expect(result.score).toBeGreaterThanOrEqual(0)
    expect(result.score).toBeLessThanOrEqual(100)
  })

  it('refuse de comparer un ingrédient avec lui-même', () => {
    expect(
      explainPairing('Gin', 'Gin')
    ).toBeNull()
  })

  it('refuse un ingrédient inexistant', () => {
    expect(
      explainPairing(
        'Gin',
        'Ingrédient totalement inventé'
      )
    ).toBeNull()
  })
})
describe('Pairing score weighting', () => {
  it('should rank documented pairings above weak pairings', () => {
    const gin = findIngredient('Gin')
    const citronVert = findIngredient('Citron vert')
    const vodka = findIngredient('Vodka')
    const romarin = findIngredient('Romarin')

    if (!gin || !citronVert || !vodka || !romarin) {
      return
    }

    const strongPairing = compareIngredients(
      gin,
      citronVert
    )

    const weakPairing = compareIngredients(
      vodka,
      romarin
    )

    expect(strongPairing.score).toBeGreaterThan(
      weakPairing.score
    )
  })

  it('should respect score thresholds for confidence levels', () => {
    const candidates = searchIngredients('')

    for (let i = 0; i < candidates.length; i++) {
      for (let j = i + 1; j < candidates.length; j++) {
        const result = compareIngredients(
          candidates[i],
          candidates[j]
        )

        if (result.confidence === 'high') {
          expect(result.score).toBeGreaterThanOrEqual(60)
        }

        if (result.confidence === 'moderate') {
          expect(result.score).toBeGreaterThanOrEqual(35)
        }
      }
    }
  })

  it('should keep pairing scores within the valid range', () => {
    const gin = findIngredient('Gin')
    const citronVert = findIngredient('Citron vert')

    if (!gin || !citronVert) return

    const result = compareIngredients(gin, citronVert)

    expect(result.score).toBeGreaterThanOrEqual(0)
    expect(result.score).toBeLessThanOrEqual(100)
  })

  it('should keep confidence consistent with pairing strength', () => {
    const gin = findIngredient('Gin')
    const citronVert = findIngredient('Citron vert')
    const vodka = findIngredient('Vodka')
    const romarin = findIngredient('Romarin')

    if (!gin || !citronVert || !vodka || !romarin) {
      return
    }

    const strongPairing = compareIngredients(gin, citronVert)
    const weakPairing = compareIngredients(vodka, romarin)

    const confidenceLevels = {
      low: 1,
      moderate: 2,
      high: 3,
    }

    expect(
      confidenceLevels[strongPairing.confidence]
    ).toBeGreaterThanOrEqual(
      confidenceLevels[weakPairing.confidence]
    )
  })
})
describe('Explications gustatives détaillées', () => {
  const base = findIngredient('Gin')

  const createIngredient = (
    name: string,
    taste: typeof base extends undefined
      ? never
      : NonNullable<typeof base>['taste']
  ) => {
    if (!base) return undefined

    return {
      ...base,
      id: name.toLowerCase().replace(/\s/g, '-'),
      name,
      aromas: [],
      pairingTags: [],
      taste,
    }
  }

  it('explains acidity balancing sweetness', () => {
    const acid = createIngredient('Citron test', {
      acidity: 4,
      sweetness: 0,
      bitterness: 0,
      body: 2,
      intensity: 3,
    })

    const sweet = createIngredient('Sirop test', {
      acidity: 0,
      sweetness: 3,
      bitterness: 0,
      body: 2,
      intensity: 3,
    })

    if (!acid || !sweet) return

    const result = compareIngredients(acid, sweet)

    expect(result.explanation).toContain(
      'Citron test apporte une acidité'
    )
    expect(result.explanation).toContain(
      'équilibrer la douceur de Sirop test'
    )
  })

  it('explains bitterness balanced by sweetness', () => {
    const bitter = createIngredient('Amer test', {
      acidity: 0,
      sweetness: 0,
      bitterness: 4,
      body: 2,
      intensity: 3,
    })

    const sweet = createIngredient('Sucre test', {
      acidity: 0,
      sweetness: 3,
      bitterness: 0,
      body: 2,
      intensity: 3,
    })

    if (!bitter || !sweet) return

    const result = compareIngredients(bitter, sweet)

    expect(result.explanation).toContain(
      'Amer test apporte une amertume'
    )
    expect(result.explanation).toContain(
      'la douceur de Sucre test'
    )
  })

  it('explains a difference in body', () => {
    const rich = createIngredient('Ingrédient riche', {
      acidity: 0,
      sweetness: 0,
      bitterness: 3,
      body: 4,
      intensity: 3,
    })

    const light = createIngredient('Ingrédient léger', {
      acidity: 0,
      sweetness: 2,
      bitterness: 0,
      body: 1,
      intensity: 3,
    })

    if (!rich || !light) return

    const result = compareIngredients(rich, light)

    expect(result.explanation).toContain(
      'apporte davantage de corps que'
    )
  })

  it('explains a difference in intensity', () => {
    const strong = createIngredient('Arôme puissant', {
      acidity: 3,
      sweetness: 0,
      bitterness: 0,
      body: 2,
      intensity: 5,
    })

    const soft = createIngredient('Arôme doux', {
      acidity: 0,
      sweetness: 2,
      bitterness: 0,
      body: 2,
      intensity: 2,
    })

    if (!strong || !soft) return

    const result = compareIngredients(strong, soft)

    expect(result.explanation).toContain(
      'présente une intensité supérieure à'
    )
  })

  it('does not invent a taste complementarity', () => {
    const neutralA = createIngredient('Neutre A', {
      acidity: 0,
      sweetness: 0,
      bitterness: 0,
      body: 2,
      intensity: 1,
    })

    const neutralB = createIngredient('Neutre B', {
      acidity: 0,
      sweetness: 0,
      bitterness: 0,
      body: 2,
      intensity: 4,
    })

    if (!neutralA || !neutralB) return

    const result = compareIngredients(neutralA, neutralB)

    expect(result.explanation).not.toContain(
      'complémentarité intéressante'
    )
    expect(result.explanation).toContain(
      'Peu de signaux d’affinité'
    )
  })
})

describe('Explications aromatiques', () => {
  const base = findIngredient('Gin')

  const createAromaIngredient = (
    name: string,
    aromas: string[],
    pairingTags: string[] = []
  ) => {
    if (!base) return undefined

    return {
      ...base,
      id: name.toLowerCase().replace(/\s/g, '-'),
      name,
      aromas,
      pairingTags,
    }
  }

  it('identifies an identical shared aroma', () => {
    const a = createAromaIngredient(
      'Ingrédient A',
      ['Citron']
    )

    const b = createAromaIngredient(
      'Ingrédient B',
      ['Citron']
    )

    if (!a || !b) return

    const result = compareIngredients(a, b)

    expect(result.sharedAromas.length).toBeGreaterThan(0)
    expect(result.explanation).toContain(
      'Proximités aromatiques'
    )
    expect(result.sharedAromas).toContain('Citron')
  })

  it('distinguishes close aromas from identical aromas', () => {
    const a = createAromaIngredient(
      'Ingrédient A',
      ['Citron']
    )

    const b = createAromaIngredient(
      'Ingrédient B',
      ['Citron vert']
    )

    if (!a || !b) return

    const result = compareIngredients(a, b)

    expect(result.sharedAromas.length).toBeGreaterThan(0)
    expect(result.sharedAromas).not.toContain('Citron')
    expect(result.sharedAromas).not.toContain('Citron vert')
    expect(result.sharedAromas[0]).toContain('↔')
  })

  it('does not confuse shared tags with shared aromas', () => {
    const a = createAromaIngredient(
      'Ingrédient A',
      ['Citron'],
      ['agrumes']
    )

    const b = createAromaIngredient(
      'Ingrédient B',
      ['Menthe'],
      ['agrumes']
    )

    if (!a || !b) return

    const result = compareIngredients(a, b)

    expect(result.sharedAromas).toHaveLength(0)
    expect(result.sharedTags).toContain('agrumes')
    expect(result.explanation).not.toContain(
      'Proximités aromatiques'
    )
  })

  it('does not invent an aromatic connection', () => {
    const a = createAromaIngredient(
      'Ingrédient A',
      ['Café']
    )

    const b = createAromaIngredient(
      'Ingrédient B',
      ['Concombre']
    )

    if (!a || !b) return

    const result = compareIngredients(a, b)

    expect(result.sharedAromas).toHaveLength(0)
    expect(result.explanation).not.toContain(
      'Proximités aromatiques'
    )
  })
})
