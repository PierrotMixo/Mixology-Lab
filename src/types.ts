
export type DrinkType = 'cocktail' | 'mocktail'

/**
 * Éléments descriptifs associés à une recette.
 * Ils ne font pas partie de sa composition réelle.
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

export type Recipe = {
  id: string
  name: string
  type: DrinkType
  category: string
  profile: string[]
  strength: string

  // Composition réelle de la recette
  ingredients: { name: string; amount: string }[]

  // Présentation et informations descriptives
  descriptions?: RecipeDescription[]

  // Préparation et service
  method: string[]
  glass: string
  garnish: string
  notes: string
  original: boolean
}

export type RecipeStructure =
  | 'sour'
  | 'spirit-forward'
  | 'highball'
  | 'collins'
  | 'fizz'
  | 'spritz'
  | 'tiki'
  | 'smash'
  | 'creamy'
  | 'non-alcoholic-signature'

export type PreparationTechnique =
  | 'shake'
  | 'stir'
  | 'build'
  | 'blend'
  | 'roll'
  | 'muddle'
  | 'throw'

export type RecipeIngredientRole =
  | 'base'
  | 'acid'
  | 'sweet'
  | 'modifier'
  | 'diluent'
  | 'garnish'

export type DataConfidence =
  | 'confirmed'
  | 'estimated'
  | 'unknown'

export type RecipeValidationStatus =
  | 'valid'
  | 'needs-review'
  | 'rejected'

export type ExpertRecipe = Recipe & {
  technical: {
    structure: RecipeStructure
    technique: PreparationTechnique
    validation: RecipeValidationStatus
  }
}
