

import { describe, expect, it } from 'vitest'

import {
  aromaFamilies,
  findAroma,
  searchAromas,
  compareAromaProfiles,
  identifyIngredientAromas,
} from '../src/engine/aromas'

describe('Base aromatique', () => {
  it('contient des familles aromatiques', () => {
    expect(aromaFamilies.length).toBeGreaterThan(0)
  })

  it('contient des descripteurs dans chaque famille', () => {
    for (const family of aromaFamilies) {
      expect(family.descriptors.length).toBeGreaterThan(0)
    }
  })
})

describe('Recherche aromatique', () => {
  it('retrouve un arôme par son nom', () => {
    const results = findAroma('Citron')

    expect(results.length).toBeGreaterThan(0)
    expect(results[0].descriptor.name).toBe('Citron')
  })

  it('retrouve un arôme par son synonyme', () => {
    const results = findAroma('lime')

    expect(results.length).toBeGreaterThan(0)
    expect(results[0].descriptor.name).toBe('Citron vert')
  })

  it('ignore les différences de casse et d accents', () => {
    const results = findAroma('CITRON VERT')

    expect(results.length).toBeGreaterThan(0)
  })

  it('retourne un tableau vide pour une recherche vide', () => {
    expect(findAroma('')).toEqual([])
    expect(searchAromas('')).toEqual([])
  })

  it('recherche également par tags', () => {
    const results = searchAromas('herbace')

    expect(results.length).toBeGreaterThan(0)
  })

  it('ne retourne pas de résultat pour un terme inconnu', () => {
    expect(findAroma('terme totalement inventé')).toEqual([])
  })
})

describe('Comparaison des profils aromatiques', () => {
  it('identifie un arôme commun', () => {
    const result = compareAromaProfiles(
      ['Citron', 'Menthe'],
      ['Citron', 'Basilic']
    )

    expect(result.shared).toContain('Citron')
  })

  it('retourne un score compris entre 0 et 100', () => {
    const result = compareAromaProfiles(
      ['Citron', 'Menthe'],
      ['Citron', 'Basilic']
    )

    expect(result.similarity).toBeGreaterThanOrEqual(0)
    expect(result.similarity).toBeLessThanOrEqual(100)
  })

  it('retourne zéro sans profil exploitable', () => {
    const result = compareAromaProfiles(
      [],
      ['Citron']
    )

    expect(result.similarity).toBe(0)
    expect(result.matches).toEqual([])
  })

  it('ne surpondère pas les arômes dupliqués', () => {
    const single = compareAromaProfiles(
      ['Citron'],
      ['Citron']
    )

    const duplicated = compareAromaProfiles(
      ['Citron', 'Citron', 'Citron'],
      ['Citron']
    )

    expect(duplicated.similarity).toBe(single.similarity)
  })
})

describe('Identification des arômes', () => {
  it('identifie plusieurs arômes connus', () => {
    const results = identifyIngredientAromas([
      'Citron',
      'Menthe',
      'Romarin',
    ])

    expect(results.length).toBeGreaterThanOrEqual(3)
  })

  it('ne duplique pas un même descripteur', () => {
    const results = identifyIngredientAromas([
      'Citron',
      'citron',
      'zeste de citron',
    ])

    const ids = results.map(result => result.descriptor.id)

    expect(new Set(ids).size).toBe(ids.length)
  })

  it('ignore les entrées vides', () => {
    const results = identifyIngredientAromas([
      '',
      '   ',
    ])

    expect(results).toEqual([])
  })
})
