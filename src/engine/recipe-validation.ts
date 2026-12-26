import type { Recipe } from '../types'
import {
  analyzeWeightedRecipe,
  parseIngredientAmount,
} from './recipe-analysis'

export type RecipeValidation = {
  status: 'valid' | 'needs-review' | 'rejected'
  qualityScore: number | null
  issues: string[]
  analysis: ReturnType<typeof analyzeWeightedRecipe>
}

const normalize = (value: string): string =>
  value
    .toLocaleLowerCase('fr')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’']/g, ' ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

export function validateRecipe(
  recipe: Pick<Recipe, 'ingredients'>
): RecipeValidation {
  const ingredients = recipe.ingredients
  const issues: string[] = []

  if (ingredients.length < 2) {
    issues.push('La recette doit contenir au moins deux ingrédients.')
  }

  const emptyNames = ingredients.filter(
    item => !item.name.trim()
  )

  if (emptyNames.length > 0) {
    issues.push('Un ou plusieurs ingrédients n’ont pas de nom.')
  }

  const names = ingredients.map(item => normalize(item.name))
  const uniqueNames = new Set(names)

  if (uniqueNames.size !== names.length) {
    issues.push('La recette contient des ingrédients en doublon.')
  }

  const parsedAmounts = ingredients.map(item =>
    parseIngredientAmount(item.amount)
  )

  const invalidAmounts = parsedAmounts.filter(
    item => !item.isValid
  )

  if (invalidAmounts.length > 0) {
    issues.push(
      `${invalidAmounts.length} quantité(s) invalide(s) ou à préciser.`
    )
  }

  const analysis = analyzeWeightedRecipe(ingredients)

  if (analysis.unknownIngredients.length > 0) {
    issues.push(
      `Ingrédients absents du catalogue : ${analysis.unknownIngredients.join(', ')}.`
    )
  }

  if (analysis.unweightedIngredients.length > 0) {
    issues.push(
      `Unités non exploitables pour : ${analysis.unweightedIngredients.join(', ')}.`
    )
  }

  if (analysis.score !== null && analysis.score < 45) {
    issues.push(
      'Le profil sensoriel est éloigné de la cible générale.'
    )
  }

  const hasBlockingIssue =
    ingredients.length < 2 ||
    emptyNames.length > 0 ||
    uniqueNames.size !== names.length

  const status = hasBlockingIssue
    ? 'rejected'
    : issues.length > 0
      ? 'needs-review'
      : 'valid'

  return {
    status,
    qualityScore: analysis.score,
    issues,
    analysis,
  }
}
