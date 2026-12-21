
import { describe, expect, it } from 'vitest'

import {
  findIngredient,
  searchIngredients,
} from '../ingredients'

import {
  compareIngredients,
  suggestPairings,
  explainPairing,
} from '../pairing'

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
