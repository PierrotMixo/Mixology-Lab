import { describe, expect, it } from 'vitest'
import {
  generateRecipes,
  generateRecipesFromInventory,
} from '../src/generator'

describe('Mode Surprise du générateur', () => {
  it('génère des cocktails avec une seed paire', () => {
    const recipes = generateRecipes(
      'surprise',
      'agrume',
      'balanced',
      12346
    )

    expect(recipes.length).toBeGreaterThan(0)

    for (const recipe of recipes) {
      expect(recipe.type).toBe('cocktail')
    }
  })

  it('génère des mocktails avec une seed impaire', () => {
    const recipes = generateRecipes(
      'surprise',
      'agrume',
      'balanced',
      12345
    )

    expect(recipes.length).toBeGreaterThan(0)

    for (const recipe of recipes) {
      expect(recipe.type).toBe('mocktail')
    }
  })

  it('conserve le mode cocktail demandé', () => {
    const recipes = generateRecipes(
      'cocktail',
      'agrume',
      'balanced',
      12345
    )

    for (const recipe of recipes) {
      expect(recipe.type).toBe('cocktail')
    }
  })

  it('conserve le mode mocktail demandé', () => {
    const recipes = generateRecipes(
      'mocktail',
      'agrume',
      'balanced',
      12346
    )

    for (const recipe of recipes) {
      expect(recipe.type).toBe('mocktail')
    }
  })
})

describe('Mode Surprise avec inventaire', () => {
  const inventory = [
    {
      name: 'London Dry Gin',
      category: 'Spiritueux',
      abv: '40%',
    },
    {
      name: 'Triple sec',
      category: 'Liqueurs',
      abv: '30%',
    },
    {
      name: 'Jus de citron vert',
      category: 'Jus et purées',
      abv: '0%',
    },
    {
      name: 'Sirop simple',
      category: 'Sirops',
      abv: '0%',
    },
  ]

  it('génère des cocktails avec une seed paire', () => {
    const recipes = generateRecipesFromInventory(
      'surprise',
      'agrume',
      'balanced',
      12346,
      inventory
    )

    for (const recipe of recipes) {
      expect(recipe.type).toBe('cocktail')
      expect(recipe.category).toBe(
        'Création avec inventaire'
      )
    }
  })

  it('génère des mocktails avec une seed impaire', () => {
    const recipes = generateRecipesFromInventory(
      'surprise',
      'agrume',
      'balanced',
      12345,
      inventory
    )

    for (const recipe of recipes) {
      expect(recipe.type).toBe('mocktail')
      expect(recipe.category).toBe(
        'Création sans alcool · inventaire'
      )
    }
  })
})
describe('Diversité des générations', () => {
  const getBatchSignature = (
    recipes: ReturnType<typeof generateRecipes>
  ) =>
    recipes
      .map(recipe =>
        recipe.ingredients
          .map(ingredient => ingredient.name.toLowerCase().trim())
          .sort()
          .join('|')
      )
      .sort()
      .join('||')

  it.each([
    'agrume',
    'fruite',
    'floral',
    'amer',
    'epice',
    'boise',
    'herbace',
    'gourmand',
    'sec',
    'frais',
  ])(
    'propose une nouvelle composition au cycle suivant pour le profil %s',
    profile => {
      const firstBatch = generateRecipes(
        'cocktail',
        profile,
        'balanced',
        7001
      )

      const secondBatch = generateRecipes(
        'cocktail',
        profile,
        'balanced',
        7002
      )

      expect(getBatchSignature(firstBatch))
        .not.toBe(getBatchSignature(secondBatch))
    }
  )
})
