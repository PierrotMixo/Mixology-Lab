
import { describe, expect, it } from 'vitest'
import { generateRecipes } from '../../generator'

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
