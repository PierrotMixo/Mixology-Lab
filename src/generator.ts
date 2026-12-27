
import type { Recipe, DrinkType } from './types'
import {
  classifyInventory,
  type InventoryProduct,
  type ClassifiedProduct,
} from './inventory'
import { findIngredient } from './engine/ingredients'
import { compareIngredients } from './engine/pairing'
import {
  recognizeIngredientInputs,
} from './engine/ingredient-recognition'
import { rankRecipes } from './engine/recipe-validation'
type ProfileSpec = {
  spirits: string[]
  accents: string[]
  acids: string[]
  sweeteners: string[]
  mockBases: string[]
  mockAccents: string[]
  mockSweeteners: string[]
  garnish: string[]
  glass: string[]
  notes: string
}

const profileSpecs: Record<string, ProfileSpec> = {

  agrume: {
    spirits: [
      'Gin',
      'Tequila blanco',
      'Vodka',
      'Rhum blanc',
      'Pisco',
    ],
    accents: [
      'Liqueur de pamplemousse',
      'Triple sec',
      'Cordial de yuzu',
      'Liqueur de bergamote',
      'Liqueur d’orange',
    ],
    acids: [
      'Jus de citron vert',
      'Jus de citron jaune',
      'Pamplemousse',
    ],
    sweeteners: [
      'Sirop d’agave',
      'Cordial de yuzu',
      'Sirop simple',
    ],
    mockBases: [
      'Thé vert',
      'Eau de coco',
      'Eau gazeuse',
      'Jus de cranberry',
    ],
    mockAccents: [
      'Cordial de yuzu',
      'Pamplemousse',
      'Orange',
      'Yuzu',
    ],
    mockSweeteners: [
      'Sirop d’agave',
      'Sirop simple',
      'Cordial de yuzu',
    ],
    garnish: [
      'Twist de citron jaune',
      'Zeste de pamplemousse',
      'Quartier de mandarine',
    ],
    glass: ['Coupe', 'Highball', 'Nick & Nora'],
    notes: 'Agrumes nets, huiles essentielles, acidité vive et finale fraîche.',
  },


  
  fruite: {
    spirits: [
      'Vodka',
      'Gin',
      'Rhum blanc',
      'Pisco',
      'Tequila blanco',
    ],
    accents: [
      'Purée de framboise',
      'Fraise',
      'Crème de cassis',
    ],
    acids: [
      'Jus de citron jaune',
      'Jus de citron vert',
    ],
    sweeteners: [
      'Sirop simple',
    ],
    mockBases: [
      'Thé vert',
      'Jus de pomme',
      'Eau de coco',
      'Jus de cranberry',
      'Jus de grenade',
    ],
    mockAccents: [
      'Purée de framboise',
      'Fraise',
      'Cassis',
    ],
    mockSweeteners: [
      'Sirop de grenadine',
      'Sirop simple',
      'Sirop d’orgeat',
    ],
    garnish: [
      'Framboise fraîche',
      'Fine tranche de pêche',
      'Fraise et feuille de menthe',
    ],
    glass: ['Coupe', 'Highball', 'Tumbler'],
    notes: 'Fruit identifiable, fraîcheur préservée et sucre maîtrisé.',
  },


  floral: {
  spirits: [
    'Gin',
    'Vodka',
    'Pisco',
    'Rhum blanc',
    'Eau-de-vie de poire',
  ],
  accents: [
    'Liqueur de sureau',
    'Liqueur de violette',
    'Liqueur de litchi',
    'Poire',
  ],
  acids: [
    'Jus de citron jaune',
    'Jus de citron vert',
  ],
  sweeteners: [
    'Sirop de miel',
    'Sirop simple',
  ],
  mockBases: [
    'Thé vert',
    'Eau de concombre',
    'Jus de poire',
  ],
  mockAccents: [
    'Poire',
    'Concombre',
    'Thé vert',
  ],
  mockSweeteners: [
    'Sirop de miel',
    'Sirop simple',
  ],
  garnish: [
    'Pétale comestible',
    'Litchi frais',
    'Ruban de concombre',
  ],
  glass: ['Coupe', 'Nick & Nora', 'Flûte'],
  notes: 'Notes florales délicates, dosage prudent et acidité équilibrée.',
},

  amer: {
  spirits: [
    'Gin',
    'Bourbon',
    'Rye whiskey',
    'Tequila Reposado',
    'Rhum ambré',
  ],
  accents: [
    'Bitter rouge',
    'Amaro',
    'Gentiane',
    'Vermouth rouge',
    'Orange bitters',
  ],
  acids: [
    'Jus d’orange',
    'Jus de pamplemousse',
  ],
  sweeteners: [
    'Sirop simple',
    'Sirop de miel',
  ],
  mockBases: [
    'Thé vert',
    'Café froid',
    'Jus de pomme',
  ],
  mockAccents: [
  'Eau tonique',
  'Pamplemousse',
  'Shrub de pomme',
  'Cordial de concombre',
],
  mockSweeteners: [
    'Sirop simple',
    'Sirop de miel',
  ],
  garnish: [
    'Zeste d’orange exprimé',
    'Pamplemousse séché',
    'Olive verte',
  ],
  glass: ['Old Fashioned', 'Nick & Nora', 'Highball'],
  notes: 'Amertume structurée, douceur courte et finale longue.',
},

  epice: {
  spirits: [
    'Rhum épicé',
    'Rhum vieux',
    'Bourbon',
    'Tequila Reposado',
    'Gin',
  ],
  accents: [
    'Liqueur de gingembre',
    'Gingembre',
    'Falernum',
    'Liqueur de cannelle',
    'Cannelle',
  ],
  acids: [
    'Citron vert',
    'Citron jaune',
    'Ananas',
    'Fruit de la passion',
  ],
  sweeteners: [
    'Sirop de miel',
    'Sirop simple',
    'Sirop d’agave',
    'Sirop d’érable',
  ],
  mockBases: [
    'Thé vert',
    'Jus de pomme',
    'Café',
    'Eau de coco',
    'Ginger beer',
  ],
  mockAccents: [
    'Gingembre',
    'Cannelle',
    'Poivre noir',
    'Shrub de pomme',
    'Fruit de la passion',
  ],
  mockSweeteners: [
    'Sirop de miel',
    'Sirop simple',
    'Sirop d’agave',
  ],
  garnish: [
    'Gingembre frais',
    'Fine lamelle de piment doux',
    'Zeste de citron vert',
  ],
  glass: ['Tumbler', 'Highball', 'Coupe'],
  notes: 'Chaleur progressive, épices lisibles et équilibre entre piquant, acidité et sucre.',
},
  boise: {
  spirits: [
    'Bourbon',
    'Rye whiskey',
    'Cognac',
    'Rhum vieux',
    'Calvados',
  ],
  accents: [
    'Amaro',
    'Liqueur de café',
    'Vermouth rouge',
    'Amaretto',
    'Angostura bitters',
  ],
  acids: [
    'Orange',
    'Citron jaune',
    'Pamplemousse',
  ],
  sweeteners: [
    'Sirop d’érable',
    'Sirop de miel',
    'Sirop simple',
  ],
  mockBases: [
    'Café',
    'Thé vert',
    'Jus de pomme',
    'Eau de coco',
    'Eau tonique',
  ],
  mockAccents: [
    'Shrub de pomme',
    'Pomme',
    'Cannelle',
    'Gingembre',
    'Sirop d’orgeat',
  ],
  mockSweeteners: [
    'Sirop d’érable',
    'Sirop de miel',
    'Sirop simple',
  ],
  garnish: [
    'Zeste d’orange',
    'Noix torréfiée',
    'Pomme séchée',
  ],
  glass: ['Old Fashioned', 'Nick & Nora', 'Tumbler'],
  notes: 'Bois, torréfaction et épices douces. Texture ronde et sucre discret.',
},

  herbace: {
  spirits: [
    'Gin',
    'Tequila blanco',
    'Rhum blanc',
    'Vodka',
    'Pisco',
  ],
  accents: [
    'Chartreuse verte',
    'Basilic',
    'Menthe',
    'Liqueur de génépi',
    'Romarin',
    'Thym',
  ],
  acids: [
    'Citron vert',
    'Citron jaune',
  ],
  sweeteners: [
    'Sirop simple',
    'Sirop de miel',
    'Sirop d’agave',
  ],
  mockBases: [
    'Thé vert',
    'Eau de concombre',
    'Eau de coco',
    'Eau tonique',
    'Jus de pomme',
  ],
  mockAccents: [
    'Basilic',
    'Menthe',
    'Romarin',
    'Thym',
    'Concombre',
  ],
  mockSweeteners: [
    'Sirop simple',
    'Sirop de miel',
    'Sirop d’agave',
  ],
  garnish: [
    'Sommité de basilic',
    'Brin de romarin',
    'Feuille de menthe',
  ],
  glass: ['Highball', 'Coupe', 'Nick & Nora'],
  notes: 'Végétal frais, herbes identifiables et extraction douce.',
},

  gourmand: {
  spirits: [
    'Bourbon',
    'Rhum vieux',
    'Cognac',
    'Vodka',
    'Calvados',
  ],
  accents: [
    'Liqueur de café',
    'Amaretto',
    'Liqueur de marasquin',
    'Falernum',
  ],
  acids: [
  'Orange',
  'Citron jaune',
  'Citron vert',
],
  sweeteners: [
    'Sirop de miel',
    'Sirop d’érable',
    'Sirop d’orgeat',
    'Sirop simple',
  ],
  mockBases: [
    'Café',
    'Jus de poire',
    'Eau de coco',
    'Thé vert',
  ],
  mockAccents: [
    'Café',
    'Poire',
    'Pomme',
    'Sirop d’orgeat',
    'Cannelle',
  ],
  mockSweeteners: [
    'Sirop de miel',
    'Sirop d’érable',
    'Sirop d’orgeat',
  ],
  garnish: [
    'Zeste d’orange',
    'Amande torréfiée',
    'Pomme séchée',
  ],
  glass: ['Old Fashioned', 'Coupe', 'Tumbler'],
  notes: 'Rondeur, notes pâtissières et texture. La douceur doit rester équilibrée.',
},

sec: {
  spirits: [
    'Gin',
    'Vodka',
    'Rye whiskey',
    'Tequila blanco',
    'Cognac',
  ],
  accents: [
    'Vermouth dry',
    'Fino sherry',
    'Manzanilla',
    'Angostura bitters',
    'Orange bitters',
  ],
  acids: [
    'Citron vert',
    'Citron jaune',
    'Pamplemousse',
    'Yuzu',
  ],
  sweeteners: [
    'Sirop simple',
  ],
  mockBases: [
    'Thé vert',
    'Eau tonique',
    'Eau gazeuse',
    'Eau de coco',
  ],
  mockAccents: [
  'Concombre',
  'Romarin',
  'Pamplemousse',
  'Shrub de pomme',
  'Cordial de yuzu',
],
  mockSweeteners: [
    'Sirop simple',
    'Cordial de concombre',
  ],
  garnish: [
    'Twist de citron',
    'Olive verte',
    'Zeste de pamplemousse',
  ],
  glass: ['Nick & Nora', 'Coupe', 'Highball'],
  notes: 'Profil tendu et peu sucré, salinité mesurée et finale nette.',
},

  frais: {
  spirits: [
    'Gin',
    'Vodka',
    'Rhum blanc',
    'Tequila blanco',
    'Pisco',
  ],
  accents: [
    'Concombre',
    'Menthe',
    'Liqueur de sureau',
    'Cordial de concombre',
    'Basilic',
  ],
  acids: [
    'Citron vert',
    'Citron jaune',
  ],
  sweeteners: [
    'Sirop simple',
    'Sirop d’agave',
    'Sirop de miel',
  ],
  mockBases: [
    'Eau de concombre',
    'Thé vert',
    'Eau de coco',
    'Eau tonique',
  ],
  mockAccents: [
    'Concombre',
    'Menthe',
    'Basilic',
    'Cordial de concombre',
  ],
  mockSweeteners: [
    'Sirop simple',
    'Sirop d’agave',
    'Sirop de miel',
  ],
  garnish: [
    'Concombre et menthe',
    'Feuille de menthe',
    'Zeste de citron vert',
  ],
  glass: ['Highball', 'Tumbler', 'Coupe'],
  notes: 'Fraîcheur immédiate, dilution maîtrisée et aromatique légère.',
},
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

const isVerjus = (value: string): boolean =>
  normalize(value).includes('verjus')

function pick<T>(items: T[], index: number): T {
  return items[((index % items.length) + items.length) % items.length]
}

function pickIngredient(items: string[], index: number): string {
  const available = items.filter(item => !isVerjus(item))

  if (available.length === 0) {
    throw new Error('Aucun ingrédient disponible après exclusion du verjus.')
  }

  return pick(available, index)
}
function seededIndex(
  seed: number,
  recipeIndex: number,
  salt: number,
  length: number
): number {
  if (length <= 1) return 0

  let value = (
    seed ^
    Math.imul(recipeIndex + 1, 0x9e3779b1) ^
    salt
  ) | 0

  value = Math.imul(value ^ (value >>> 16), 0x7feb352d)
  value = Math.imul(value ^ (value >>> 15), 0x846ca68b)
  value ^= value >>> 16

  return (value >>> 0) % length
}
const cocktailMethods = [
  [
    'Verser les ingrédients liquides dans un shaker rempli de glace.',
    'Shaker vivement 10 à 12 secondes.',
    'Double filtrer dans une verrerie refroidie.',
  ],
  [
    'Verser les ingrédients dans un verre à mélange rempli de glace.',
    'Remuer 20 à 25 secondes pour refroidir et diluer.',
    'Filtrer sur un gros glaçon dans le verre rafraîchi.',
  ],
  [
    'Déposer les éléments frais dans le shaker et les presser délicatement si nécessaire.',
    'Ajouter les liquides et la glace, puis shaker brièvement.',
    'Double filtrer sur glace fraîche.',
  ],
  [
    'Verser les ingrédients dans un shaker avec de la glace.',
    'Shaker puis filtrer dans un verre rempli de glace.',
    'Ajouter l’eau pétillante indiquée dans la composition et mélanger délicatement.',
  ],
  [
    'Verser les ingrédients dans un shaker avec de la glace.',
    'Shaker énergiquement pour obtenir une texture bien froide.',
    'Double filtrer dans une coupe froide.',
  ],
]

const mocktailMethods = [
  [
    'Assembler les ingrédients dans un shaker rempli de glace.',
    'Shaker brièvement puis filtrer sur glace fraîche.',
  ],
  [
    'Verser les ingrédients dans un verre à mélange avec de la glace.',
    'Remuer doucement pour homogénéiser et refroidir.',
    'Servir sur un gros glaçon.',
  ],
  [
    'Déposer les éléments frais dans le verre et les presser délicatement.',
    'Ajouter les liquides et la glace, puis mélanger doucement.',
  ],
  [
    'Verser les ingrédients dans un highball rempli de glace.',
    'Ajouter l’eau pétillante indiquée dans la composition et mélanger délicatement.',
    'Mélanger une seule fois à la cuillère.',
  ],
  [
    'Shaker les ingrédients avec de la glace.',
    'Double filtrer dans une coupe froide.',
  ],
]

const names = [
  'Éclat',
  'Contrepoint',
  'Lisière',
  'Équinoxe',
  'Traverse',
  'Sillage',
  'Accord',
  'Canopée',
  'Velours',
  'Perspective',
  'Vertige',
  'Clair-obscur',
  'Rivage',
  'Herbier',
  'Empreinte',
  'Pas de putain de mojito',
  'Le Dahmer'
]


function amountFor(
  index: number,
  strength: string,
  type: DrinkType
): string {
  const safeIndex = ((index % 5) + 5) % 5

  if (type === 'mocktail') {
    return ['7 cl', '6 cl', '7,5 cl', '6,5 cl', '8 cl'][safeIndex]
  }

  if (strength === 'strong') {
    return ['6 cl', '6,5 cl', '5,5 cl', '6 cl', '6,5 cl'][safeIndex]
  }

  if (strength === 'light') {
    return ['4 cl', '4,5 cl', '4 cl', '4,5 cl', '4 cl'][safeIndex]
  }

  return ['5 cl', '5,5 cl', '5 cl', '5,5 cl', '5 cl'][safeIndex]
}

function getSafeSeed(seed: number): number {
  return Number.isFinite(seed)
    ? Math.abs(Math.trunc(seed))
    : Date.now()
}

function resolveDrinkType(
  type: DrinkType | 'surprise',
  seed: number
): DrinkType {
  if (type !== 'surprise') {
    return type
  }

  return seed % 2 === 0
    ? 'cocktail'
    : 'mocktail'
}
function hasVermouth(ingredients: Recipe['ingredients']): boolean {
  return ingredients.some(item =>
    normalize(item.name).includes('vermouth')
  )
}

function getRecipeMethod(
  ingredients: Recipe['ingredients'],
  type: DrinkType
): string[] {
  const hasSparkling = ingredients.some(item =>
    normalize(item.name).includes('eau petillante')
  )

  if (type === 'mocktail') {
    return hasSparkling
      ? mocktailMethods[3]
      : mocktailMethods[0]
  }

  // Priorité au remuage si un vermouth est présent.
  if (hasVermouth(ingredients)) {
    return cocktailMethods[1]
  }

  if (hasSparkling) {
    return cocktailMethods[3]
  }

  const hasFreshElements = ingredients.some(item => {
    const value = normalize(item.name)

    return (
      value.includes('basilic') ||
      value.includes('menthe') ||
      value.includes('gingembre frais') ||
      value.includes('concombre frais')
    )
  })

  if (hasFreshElements) {
    return cocktailMethods[2]
  }

  return cocktailMethods[0]
}

function getRecipeStructureDescription(
  ingredients: Recipe['ingredients'],
  type: DrinkType
): string {
  if (type === 'mocktail') {
    return ingredients.some(item =>
      normalize(item.name).includes('eau petillante')
    )
      ? 'Structure allongée'
      : 'Structure assemblée'
  }

  if (hasVermouth(ingredients)) {
    return 'Structure remuée'
  }

  if (ingredients.some(item =>
    normalize(item.name).includes('eau petillante')
  )) {
    return 'Structure allongée'
  }

  return 'Structure shakée'
}

export function generateRecipes(
  type: DrinkType | 'surprise',
  profile: string,
  strength: string,
  seed = Date.now(),
  ingredientText = ''
): Recipe[] {
  const safeSeed = getSafeSeed(seed)
  const actualType = resolveDrinkType(type, safeSeed)
  const key = normalize(profile)
  const spec = profileSpecs[key] ?? profileSpecs.agrume

  const recognizedInputs = recognizeIngredientInputs(ingredientText)

const requested = recognizedInputs
  .map(result =>
    result.confidence === 'confirmed'
      ? result.ingredient.name
      : result.input
  )
  .filter(value => !isVerjus(value))

const unknownInputs = recognizedInputs.filter(
  result => result.confidence === 'unknown'
)

const recognitionNotes = unknownInputs.length > 0
  ? ` Ingrédients non reconnus dans le catalogue : ${
      unknownInputs.map(result => {
        const suggestions = result.suggestions
          .map(ingredient => ingredient.name)

        return suggestions.length > 0
          ? `${result.input} (suggestions : ${suggestions.join(', ')})`
          : `${result.input} (aucune suggestion disponible)`
      }).join(' ; ')
    }. Vérifier ces ingrédients avant validation de la recette.`
  : ''


  const recipes = Array.from({ length: 5 }, (_, i) => {
    const variant = seededIndex(safeSeed, i, 101, 5)

    const spirit = actualType === 'cocktail'
      ? pickIngredient(
          spec.spirits,
          seededIndex(safeSeed, i, 211, spec.spirits.length)
        )
      : pickIngredient(
          spec.mockBases,
          seededIndex(safeSeed, i, 223, spec.mockBases.length)
        )

    const accent = actualType === 'cocktail'
      ? pickIngredient(
          spec.accents,
          seededIndex(safeSeed, i, 307, spec.accents.length)
        )
      : pickIngredient(
          spec.mockAccents,
          seededIndex(safeSeed, i, 311, spec.mockAccents.length)
        )

    const acid = pickIngredient(
      spec.acids,
      seededIndex(safeSeed, i, 401, spec.acids.length)
    )

    const sweet = actualType === 'cocktail'
      ? pickIngredient(
          spec.sweeteners,
          seededIndex(safeSeed, i, 503, spec.sweeteners.length)
        )
      : pickIngredient(
          spec.mockSweeteners,
          seededIndex(safeSeed, i, 601, spec.mockSweeteners.length)
        )

    const amount = amountFor(i, strength, actualType)

    const accentAmount = actualType === 'mocktail'
  ? variant === 2 ? '2,5 cl' : '2 cl'
  : variant === 1 ? '2 cl'
    : variant === 3 ? '1,5 cl' : '1,25 cl'

const acidAmount = variant === 1 || variant === 3
  ? '1,5 cl'
  : '2 cl'

const sweetAmount = normalize(sweet).includes('solution saline')
  ? '2 gouttes'
  : variant === 1 ? '0,5 cl'
    : variant === 3 ? '0,75 cl' : '1 cl'

    const ingredients: Recipe['ingredients'] = [
      { name: spirit, amount },
      { name: accent, amount: accentAmount },
      { name: acid, amount: acidAmount },
      { name: sweet, amount: sweetAmount },
      ...requested
        .filter(name =>
          ![spirit, accent, acid, sweet].some(
            item => normalize(item) === normalize(name)
          )
        )
        .map(name => ({
          name,
          amount: 'À doser après essai',
        })),
    ]
const sparkling = variant === 3
    if (sparkling) {
      ingredients.push({
        name: 'Eau pétillante',
        amount: actualType === 'mocktail' ? '10 cl' : '6 cl',
      })
    }

    if (
      actualType === 'mocktail' &&
      (key === 'gourmand' || key === 'boise')
    ) {
      ingredients.push({
        name: 'Lait végétal ou mousse légère',
        amount: '3 cl (optionnel)',
      })
    }

    const method = getRecipeMethod(ingredients, actualType)

    const glass = pick(spec.glass, variant)

    const garnish = pick(
      spec.garnish,
      (variant + 1) % spec.garnish.length
    )

    const recipeName = names[(safeSeed + i * 3) % names.length]

    const structure = getRecipeStructureDescription(
      ingredients,
      actualType
    )

    return {
      id: `lab-${safeSeed}-${i}-${key}-${actualType}`,
      name: recipeName,
      type: actualType,
      category: actualType === 'mocktail'
        ? 'Création sans alcool · à tester'
        : 'Création générée · à tester',
      profile: [profile || 'agrume'],
      strength: actualType === 'mocktail'
        ? 'Sans alcool'
        : strength === 'strong'
          ? 'Puissant'
          : strength === 'light'
            ? 'Léger'
            : 'Équilibré',
      ingredients,
      method: [...method],
      glass,
      garnish,
      notes: `Profil ${profile || 'agrume'} : ${spec.notes} ${structure} ; proportions de départ à ajuster selon le degré Brix, l’acidité des produits et la dilution. Les ingrédients ajoutés manuellement sont des pistes à intégrer et à doser après essai.${recognitionNotes} Prototype de création, à valider avant service.`,
      original: true,
    } satisfies Recipe
  })
  return rankRecipes(recipes)
}

const profileAromas: Record<string, string[]> = {
  agrume: ['citrus', 'fresh'],
  fruite: ['fruity', 'citrus'],
  floral: ['floral', 'fruity'],
  amer: ['bitter', 'citrus', 'woody'],
  epice: ['spicy', 'woody'],
  boise: ['woody', 'gourmand', 'spicy'],
  herbace: ['herbal', 'fresh'],
  gourmand: ['gourmand', 'woody'],
  sec: ['bitter', 'saline', 'herbal'],
  frais: ['fresh', 'citrus', 'herbal'],
}

type InventoryRole = 'base' | 'modifier' | 'acid' | 'sweet'

function getProductKey(item: ClassifiedProduct): string {
  return normalize(
    `${item.product.name}|${item.product.brand ?? ''}`
  )
}

function isEligibleProduct(
  item: ClassifiedProduct,
  role: InventoryRole,
  type: DrinkType
): boolean {
  if (item.confidence === 'low') return false

  const productText = normalize([
    item.product.name,
    item.product.reference ?? '',
    item.product.category ?? '',
  ].join(' '))

  // Exclusion absolue du verjus.
  if (productText.includes('verjus')) return false

  if (role === 'base' && type === 'cocktail') {
    return (
      item.family === 'spirit' &&
      item.alcohol !== 'non-alcoholic'
    )
  }

  if (role === 'base' && type === 'mocktail') {
    return (
      item.alcohol === 'non-alcoholic' ||
      (
        item.alcohol === 'unknown' &&
        [
          'juice',
          'puree',
          'soft',
          'non-alcoholic-base',
        ].includes(item.family)
      )
    )
  }

  if (role === 'acid') {
    const acidKeywords = [
      'citron',
      'lime',
      'yuzu',
      'pamplemousse',
      'vinaigre',
    ]

    return (
      item.roles.includes('acid') ||
      acidKeywords.some(term => productText.includes(term))
    )
  }

  if (role === 'modifier' && type === 'mocktail') {
    return (
      item.roles.includes('modifier') ||
      item.roles.includes('flavor') ||
      item.roles.includes('mixer')
    )
  }

  return item.roles.includes(role)
}

/**
 * Cherche un ingrédient du catalogue correspondant au produit.
 * Les références sont également testées pour les produits de marque.
 */

function findCatalogIngredient(item: ClassifiedProduct) {
  const candidates = [
    item.product.name,
    item.product.reference,
    item.product.category,
    item.product.notes,
  ].filter((value): value is string =>
    Boolean(value?.trim())
  )

  for (const candidate of candidates) {
    const recognized = recognizeIngredientInputs(candidate)

    const match = recognized.find(
      result => result.confidence === 'confirmed'
    )

    if (match?.confidence === 'confirmed') {
      return match.ingredient
    }
  }

  return undefined
}


/**
 * Ajoute un bonus lorsqu'une association est reconnue
 * par le moteur de pairing.
 *
 * Si un produit n'existe pas dans le catalogue,
 * sa sélection reste possible grâce à sa classification.
 */
function getPairingBoost(
  base: ClassifiedProduct | undefined,
  candidate: ClassifiedProduct
): number {
  if (!base) return 0

  const baseIngredient = findCatalogIngredient(base)
  const candidateIngredient = findCatalogIngredient(candidate)

  if (!baseIngredient || !candidateIngredient) {
    return 0
  }

  const comparison = compareIngredients(
    baseIngredient,
    candidateIngredient
  )

  return Math.round(comparison.score * 0.1)
}

/**
 * Classe les produits selon leur rôle,
 * leur profil aromatique et leur compatibilité avec la base.
 */
function scoreInventoryProduct(
  item: ClassifiedProduct,
  targets: string[],
  selectedBase?: ClassifiedProduct
): number {
  const aromaScore = item.aromas.reduce(
    (score, aroma) =>
      score + (targets.includes(aroma) ? 4 : 0),
    0
  )

  const confidenceScore = item.confidence === 'high'
    ? 3
    : item.confidence === 'medium'
      ? 1
      : 0

  const pairingScore = getPairingBoost(
    selectedBase,
    item
  )

  return aromaScore + confidenceScore + pairingScore
}

/**
 * Sélectionne un produit disponible dans l'inventaire.
 */
function selectAromaticProduct(
  classified: ClassifiedProduct[],
  role: InventoryRole,
  profile: string,
  offset: number,
  type: DrinkType,
  used: Set<string>,
  selectedBase?: ClassifiedProduct
): ClassifiedProduct | undefined {
  const targets = profileAromas[profile] ?? profileAromas.agrume

  const eligible = classified.filter(item =>
    !used.has(getProductKey(item)) &&
    isEligibleProduct(item, role, type)
  )

  if (eligible.length === 0) {
    return undefined
  }

  const ranked = eligible
    .map(item => ({
      item,
      score: scoreInventoryProduct(
        item,
        targets,
        selectedBase
      ),
    }))
    .sort((a, b) => b.score - a.score)

  const bestScore = ranked[0].score

  const bestMatches = ranked.filter(
    item => item.score === bestScore
  )

  const safeOffset = Math.abs(Math.trunc(offset))

  const selected = bestMatches[
    safeOffset % bestMatches.length
  ].item

  used.add(getProductKey(selected))

  return selected
}

export function generateRecipesFromInventory(
  type: DrinkType | 'surprise',
  profile: string,
  strength: string,
  seed: number,
  inventory: InventoryProduct[]
): Recipe[] {
  const safeSeed = getSafeSeed(seed)
  const actualType = resolveDrinkType(type, safeSeed)

  const key = normalize(profile)
  // Le verjus est exclu avant même la classification.
  const safeInventory = inventory.filter(item => {
    const productText = normalize([
      item.name,
      item.reference ?? '',
      item.category ?? '',
    ].join(' '))

    return !productText.includes('verjus')
  })

  const classified = classifyInventory(safeInventory)

  const recipes = generateRecipes(
    actualType,
    profile,
    strength,
    safeSeed
  )

  const roles: InventoryRole[] = [
    'base',
    'modifier',
    'acid',
    'sweet',
  ]

    const stockRecipes = recipes.map((recipe, recipeIndex) => {
    const used = new Set<string>()

    const variant = (safeSeed + recipeIndex) % 5

    let selectedBase: ClassifiedProduct | undefined

    const ingredients = recipe.ingredients.map(
      (ingredient, index) => {
        // Les ingrédients supplémentaires (garnitures,
        // eau pétillante, mousse...) ne sont pas remplacés.
        if (index >= roles.length) {
          return {
            ...ingredient,
            amount: `À prévoir · ${ingredient.amount}`,
          }
        }

        const role = roles[index]

        const selected = selectAromaticProduct(
          classified,
          role,
          key,
          seededIndex(
  safeSeed,
  recipeIndex,
  701 + index,
  1_000_000
),
          actualType,
          used,
          selectedBase
        )

        if (!selected) {
          return {
            ...ingredient,
            amount: `À prévoir · ${ingredient.amount}`,
          }
        }

        if (role === 'base') {
          selectedBase = selected
        }

        return {
          ...ingredient,
          name: `${selected.product.name}${
            selected.product.brand
              ? ` · ${selected.product.brand}`
              : ''
          }`,
        }
      }
    )

    // Sécurité supplémentaire : aucun verjus ne doit subsister.
    const safeIngredients = ingredients.filter(
      item => !isVerjus(item.name)
    )

    // Recalcul après remplacement par les produits du stock.
    const method = getRecipeMethod(
      safeIngredients,
      actualType
    )

    const structure = getRecipeStructureDescription(
      safeIngredients,
      actualType
    )

    const notes = recipe.notes.replace(
      /Structure [^;]+;/,
      `${structure} ;`
    )

    return {
      ...recipe,
      id: `stock-${safeSeed}-${recipeIndex}-${actualType}`,
      category: actualType === 'mocktail'
        ? 'Création sans alcool · inventaire'
        : 'Création avec inventaire',
      ingredients: safeIngredients,
      method: [...method],
      notes: `${notes} Sélection des produits selon leur rôle, leur profil aromatique et leur compatibilité avec la base lorsque celle-ci est reconnue dans le catalogue. Les ingrédients absents sont signalés « À prévoir ». Les dosages et équilibres restent à valider avant service.`,
    }
  })
  return rankRecipes(stockRecipes)
}
