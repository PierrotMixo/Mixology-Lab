import { describe, expect, it } from 'vitest'
import { validateRecipe } from '../src/engine/recipe-validation'

describe('Validation des recettes', () => {
  it('analyse une composition avec des quantités exploitables', () => {
    const result = validateRecipe({
      ingredients: [
        { name: 'Gin', amount: '4 cl' },
        { name: 'Triple sec', amount: '2 cl' },
        { name: 'Jus de citron vert', amount: '2 cl' },
        { name: 'Sirop simple', amount: '1 cl' },
      ],
    })

    expect(result.analysis.score).not.toBeNull()
    expect(result.analysis.recognizedIngredients).toBe(4)
    expect(result.analysis.totalIngredients).toBe(4)
  })

  it('rejette une recette avec un doublon', () => {
    const result = validateRecipe({
      ingredients: [
        { name: 'Gin', amount: '4 cl' },
        { name: 'Gin', amount: '2 cl' },
      ],
    })

    expect(result.status).toBe('rejected')
    expect(result.issues.join(' ')).toContain('doublon')
  })

  it('rejette une recette trop courte', () => {
    const result = validateRecipe({
      ingredients: [
        { name: 'Gin', amount: '4 cl' },
      ],
    })

    expect(result.status).toBe('rejected')
  })

  it('signale un ingrédient inconnu sans rejeter automatiquement', () => {
    const result = validateRecipe({
      ingredients: [
        { name: 'Gin', amount: '4 cl' },
        { name: 'Ingrédient inventé', amount: '2 cl' },
      ],
    })

    expect(result.status).toBe('needs-review')
    expect(result.issues.join(' ')).toContain(
      'Ingrédients absents du catalogue'
    )
  })

  it('signale une quantité non interprétable', () => {
    const result = validateRecipe({
      ingredients: [
        { name: 'Gin', amount: 'à volonté' },
        { name: 'Triple sec', amount: '2 cl' },
      ],
    })

    expect(result.status).toBe('needs-review')
    expect(result.issues.join(' ')).toContain('quantité')
  })

  it('retourne un score nul lorsque les volumes ne sont pas exploitables', () => {
    const result = validateRecipe({
      ingredients: [
        { name: 'Menthe', amount: '3 feuilles' },
        { name: 'Basilic', amount: '2 feuilles' },
      ],
    })

    expect(result.qualityScore).toBeNull()
    expect(result.status).toBe('needs-review')
  })
})
