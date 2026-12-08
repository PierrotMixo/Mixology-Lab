
import type {
  RecipeDescription,
  RecipeDescriptionType,
} from '../types'

export type {
  RecipeDescription,
  RecipeDescriptionType,
} from '../types'

export function createRecipeDescription(
  id: string,
  label: string,
  type: RecipeDescriptionType,
  options: {
    quantity?: string
    optional?: boolean
  } = {}
): RecipeDescription {
  return {
    id,
    label: label.trim(),
    type,
    ...options,
  }
}

export function normalizeDescription(value: string): string {
  return value
    .trim()
    .toLocaleLowerCase('fr')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

export function isValidDescription(
  description: RecipeDescription
): boolean {
  return description.id.trim().length > 0 &&
    description.label.trim().length > 0
}
