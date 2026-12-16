
import { describe, expect, it } from 'vitest'

import {
  findIngredient,
  normalizeIngredientName,
  searchIngredients,
} from '../ingredients'

import {
  recognizeIngredientInputs,
} from '../ingredient-recognition'

describe('Normalisation des ingrédients', () => {
  it('normalise les accents et les majuscules', () => {
    expect(normalizeIngredientName(' GÉNIÈVRE ')).toBe('genievre')
  })

  it('normalise les variantes de lime', () => {
    expect(normalizeIngredientName('LIME')).toBe('citron vert')
  })

  it('normalise les espaces et la ponctuation', () => {
    expect(normalizeIngredientName('Citron-Vert')).toBe('citron vert')
  })
})

describe('Recherche des ingrédients', () => {
  it('reconnaît un ingrédient par son nom officiel', () => {
    expect(findIngredient('Gin')?.id).toBe('gin')
  })

  it('reconnaît un ingrédient par un alias', () => {
    expect(findIngredient('London Dry Gin')?.id).toBe('gin')
  })

  it('privilégie le nom officiel en cas d’alias ambigu', () => {
    expect(findIngredient('Framboise')?.id).toBe('raspberry')
  })

  it('privilégie le nom officiel Rhum blanc', () => {
    expect(findIngredient('Rhum blanc')?.id).toBe('white-rum')
  })

  it('recherche dans les familles', () => {
    const results = searchIngredients('fruits')

    expect(results.length).toBeGreaterThan(0)
    expect(results.some(item => item.family === 'fruits')).toBe(true)
  })

  it('recherche dans les tags d’association', () => {
    const results = searchIngredients('concombre')

    expect(results.length).toBeGreaterThan(0)
  })

  it('place une correspondance exacte avant les résultats partiels', () => {
    const results = searchIngredients('Gin')

    expect(results[0].id).toBe('gin')
  })

  it('conserve le catalogue complet pour une recherche vide', () => {
    expect(searchIngredients('')).toHaveLength(
      searchIngredients(' ').length
    )
  })
})

describe('Reconnaissance des ingrédients', () => {
  it('reconnaît un ingrédient par son nom', () => {
    const result = recognizeIngredientInputs('Gin')

    expect(result).toHaveLength(1)
    expect(result[0].confidence).toBe('confirmed')
  })

  it('reconnaît un ingrédient par un alias', () => {
    const result = recognizeIngredientInputs('London Dry Gin')

    expect(result[0].confidence).toBe('confirmed')
  })

  it('ignore les doublons après normalisation', () => {
    const result = recognizeIngredientInputs(
      'Citron vert, citron vert, LIME'
    )

    expect(result).toHaveLength(1)
  })

  it('fusionne les noms et alias du même ingrédient', () => {
    const result = recognizeIngredientInputs(
      'Gin, London Dry Gin'
    )

    expect(result).toHaveLength(1)
  })

  it('identifie un ingrédient inconnu', () => {
    const result = recognizeIngredientInputs(
      'Ingrédient totalement inventé'
    )

    expect(result).toHaveLength(1)
    expect(result[0].confidence).toBe('unknown')
  })

  it('propose des suggestions pour un ingrédient inconnu proche', () => {
    const result = recognizeIngredientInputs('genievre')

    expect(result[0].confidence).toBe('unknown')

    if (result[0].confidence === 'unknown') {
      expect(result[0].suggestions.length).toBeGreaterThan(0)
    }
  })
})
