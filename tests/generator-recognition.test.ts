
import { describe, expect, it } from 'vitest'
import {
  generateRecipes,
  generateRecipesFromInventory,
} from '../src/generator'

describe('Reconnaissance des ingrédients dans le générateur', () => {
  it('convertit un alias reconnu en nom officiel', () => {
    const recipes = generateRecipes(
      'cocktail',
      'agrume',
      'balanced',
      12345,
      'London Dry Gin'
    )

    for (const recipe of recipes) {
      expect(
        recipe.ingredients.some(
          ingredient => ingredient.name === 'Gin'
        )
      ).toBe(true)
    }
  })

  it('élimine les doublons entre un nom officiel et ses alias', () => {
    const recipes = generateRecipes(
      'cocktail',
      'agrume',
      'balanced',
      12345,
      'Gin, London Dry Gin'
    )

    for (const recipe of recipes) {
      const ginCount = recipe.ingredients.filter(
        ingredient => ingredient.name === 'Gin'
      ).length

      expect(ginCount).toBe(1)
    }
  })

  it('conserve les ingrédients inconnus dans la recette', () => {
    const recipes = generateRecipes(
      'cocktail',
      'agrume',
      'balanced',
      12345,
      'Ingrédient totalement inventé'
    )

    for (const recipe of recipes) {
      expect(
        recipe.ingredients.some(
          ingredient =>
            ingredient.name === 'Ingrédient totalement inventé'
        )
      ).toBe(true)
    }
  })

  it('signale les ingrédients inconnus dans les notes', () => {
    const recipes = generateRecipes(
      'cocktail',
      'agrume',
      'balanced',
      12345,
      'Ingrédient totalement inventé'
    )

    for (const recipe of recipes) {
      expect(recipe.notes).toContain(
        'Ingrédients non reconnus dans le catalogue'
      )

      expect(recipe.notes).toContain(
        'Ingrédient totalement inventé'
      )
    }
  })

  it('intègre les suggestions pour un ingrédient proche', () => {
    const recipes = generateRecipes(
      'cocktail',
      'agrume',
      'balanced',
      12345,
      'genievre'
    )

    for (const recipe of recipes) {
      expect(recipe.notes).toContain('suggestions :')
    }
  })
})

describe('Génération de recettes depuis l’inventaire', () => {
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

  it('génère cinq recettes à partir de l’inventaire', () => {
    const recipes = generateRecipesFromInventory(
      'cocktail',
      'agrume',
      'balanced',
      12345,
      inventory
    )

    expect(recipes).toHaveLength(5)

    for (const recipe of recipes) {
      expect(recipe.category).toBe(
        'Création avec inventaire'
      )
    }
  })

  it('utilise les produits disponibles dans les recettes', () => {
    const recipes = generateRecipesFromInventory(
      'cocktail',
      'agrume',
      'balanced',
      12345,
      inventory
    )

    for (const recipe of recipes) {
      expect(
        recipe.ingredients.some(
          ingredient =>
            ingredient.name.includes('London Dry Gin')
        )
      ).toBe(true)

      expect(
        recipe.ingredients.some(
          ingredient =>
            ingredient.name.includes('Triple sec')
        )
      ).toBe(true)
    }
  })

  it('signale les ingrédients manquants lorsque le stock est vide', () => {
    const recipes = generateRecipesFromInventory(
      'cocktail',
      'agrume',
      'balanced',
      12345,
      []
    )

    for (const recipe of recipes) {
      expect(
        recipe.ingredients.some(
          ingredient =>
            ingredient.amount.startsWith('À prévoir')
        )
      ).toBe(true)
    }
  })
})
