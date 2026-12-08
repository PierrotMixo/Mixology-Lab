
/**
 * Gestion des éléments descriptifs des recettes.
 *
 * Ces éléments ne sont pas des ingrédients du catalogue :
 * ils décrivent la présentation, la décoration ou la préparation.
 */

export type RecipeDescriptionType =
  | 'garnish'
  | 'decoration'
  | 'preparation'
  | 'note'

export type RecipeDescription = {
  id: string
  label: string
  type: RecipeDescriptionType
  quantity?: string
  optional?: boolean
}

export function createRecipeDescription(
  label: string,
  type: RecipeDescriptionType,
  options: {
    quantity?: string
    optional?: boolean
  } = {}
): RecipeDescription {
  return {
    id: `description-${crypto.randomUUID()}`,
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
  return description.label.trim().length > 0
}
