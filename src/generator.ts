
import type { Recipe, DrinkType } from './types'

type Base = {
  spirit: string
  amount: string
  accent: string
  accentAmount: string
  acid: string
  acidAmount: string
  sweet: string
  sweetAmount: string
  glass: string
  garnish: string
  method: string[]
}

const cocktailBases: Base[] = [
  {
    spirit: 'Gin',
    amount: '55 ml',
    accent: 'Basilic frais',
    accentAmount: '5 feuilles',
    acid: 'Jus de citron vert',
    acidAmount: '20 ml',
    sweet: 'Sirop simple',
    sweetAmount: '7,5 ml',
    glass: 'Nick & Nora',
    garnish: 'Zeste de citron vert et basilic',
    method: ['Claquer le basilic entre les mains puis le déposer dans le shaker.', 'Ajouter les liquides et de la glace.', 'Shaker vivement puis double filtrer dans une verrerie froide.']
  },
  {
    spirit: 'Rhum blanc',
    amount: '60 ml',
    accent: 'Liqueur d’orange',
    accentAmount: '10 ml',
    acid: 'Jus de citron vert',
    acidAmount: '22,5 ml',
    sweet: 'Sirop de gingembre',
    sweetAmount: '7,5 ml',
    glass: 'Coupe',
    garnish: 'Zeste de citron vert',
    method: ['Verser tous les ingrédients au shaker.', 'Shaker avec glace puis double filtrer dans une coupe froide.']
  },
  {
    spirit: 'Tequila blanco',
    amount: '55 ml',
    accent: 'Liqueur de pamplemousse',
    accentAmount: '15 ml',
    acid: 'Jus de citron vert',
    acidAmount: '20 ml',
    sweet: 'Sirop d’agave',
    sweetAmount: '5 ml',
    glass: 'Old Fashioned',
    garnish: 'Pamplemousse exprimé et pincée de sel',
    method: ['Shaker tous les ingrédients avec glace.', 'Filtrer sur un gros glaçon dans un verre rafraîchi.']
  },
  {
    spirit: 'Vodka',
    amount: '55 ml',
    accent: 'Liqueur de sureau',
    accentAmount: '10 ml',
    acid: 'Jus de citron jaune',
    acidAmount: '20 ml',
    sweet: 'Sirop simple',
    sweetAmount: '5 ml',
    glass: 'Coupe',
    garnish: 'Fine lamelle de concombre',
    method: ['Shaker tous les ingrédients avec glace.', 'Double filtrer dans une coupe froide.']
  },
  {
    spirit: 'Gin',
    amount: '60 ml',
    accent: 'Vermouth dry',
    accentAmount: '15 ml',
    acid: 'Cordial de citron',
    acidAmount: '10 ml',
    sweet: 'Solution saline 10 %',
    sweetAmount: '2 gouttes',
    glass: 'Nick & Nora',
    garnish: 'Twist de citron',
    method: ['Verser les ingrédients dans un verre à mélange avec glace.', 'Remuer 20 à 25 secondes.', 'Filtrer dans une coupe glacée.']
  },
  {
    spirit: 'Whisky bourbon',
    amount: '50 ml',
    accent: 'Liqueur de cacao',
    accentAmount: '15 ml',
    acid: 'Cordial d’orange',
    acidAmount: '7,5 ml',
    sweet: 'Sirop de vanille',
    sweetAmount: '5 ml',
    glass: 'Old Fashioned',
    garnish: 'Zeste d’orange et fève tonka',
    method: ['Verser les ingrédients dans un verre à mélange.', 'Remuer sur glace puis filtrer sur un gros glaçon.']
  },
  {
    spirit: 'Cognac',
    amount: '50 ml',
    accent: 'Amaro',
    accentAmount: '15 ml',
    acid: 'Jus de citron jaune',
    acidAmount: '10 ml',
    sweet: 'Sirop de miel',
    sweetAmount: '5 ml',
    glass: 'Coupe',
    garnish: 'Zeste d’orange',
    method: ['Shaker les ingrédients avec glace.', 'Double filtrer dans une coupe froide.']
  },
  {
    spirit: 'Rhum ambré',
    amount: '55 ml',
    accent: 'Liqueur de café',
    accentAmount: '15 ml',
    acid: 'Jus de citron vert',
    acidAmount: '10 ml',
    sweet: 'Sirop de cannelle',
    sweetAmount: '5 ml',
    glass: 'Old Fashioned',
    garnish: 'Poudre de cacao',
    method: ['Remuer les ingrédients sur glace.', 'Filtrer sur un gros glaçon.']
  }
]

const mockBases: Base[] = [
  {
    spirit: 'Thé vert infusé à froid',
    amount: '70 ml',
    accent: 'Cordial de yuzu',
    accentAmount: '15 ml',
    acid: 'Jus de citron vert',
    acidAmount: '10 ml',
    sweet: 'Sirop de basilic',
    sweetAmount: '10 ml',
    glass: 'Highball',
    garnish: 'Basilic et zeste de citron',
    method: ['Verser les ingrédients dans un shaker avec glace.', 'Shaker brièvement et filtrer sur glace fraîche.', 'Compléter avec 40 ml d’eau pétillante.']
  },
  {
    spirit: 'Verjus',
    amount: '45 ml',
    accent: 'Shrub de pomme',
    accentAmount: '20 ml',
    acid: 'Jus de citron jaune',
    acidAmount: '5 ml',
    sweet: 'Sirop de romarin',
    sweetAmount: '10 ml',
    glass: 'Coupe',
    garnish: 'Brin de romarin',
    method: ['Shaker les ingrédients avec glace.', 'Double filtrer dans une coupe froide.']
  },
  {
    spirit: 'Infusion froide d’hibiscus',
    amount: '70 ml',
    accent: 'Jus de cranberry',
    accentAmount: '25 ml',
    acid: 'Jus de citron vert',
    acidAmount: '15 ml',
    sweet: 'Sirop simple',
    sweetAmount: '7,5 ml',
    glass: 'Highball',
    garnish: 'Zeste d’orange',
    method: ['Shaker les ingrédients sauf 40 ml d’eau gazeuse.', 'Filtrer sur glace puis compléter avec l’eau gazeuse.']
  },
  {
    spirit: 'Cold brew décaféiné',
    amount: '60 ml',
    accent: 'Purée de poire',
    accentAmount: '20 ml',
    acid: 'Verjus',
    acidAmount: '10 ml',
    sweet: 'Sirop d’érable',
    sweetAmount: '5 ml',
    glass: 'Old Fashioned',
    garnish: 'Fine lamelle de poire',
    method: ['Shaker les ingrédients avec glace.', 'Filtrer sur glace fraîche.']
  },
  {
    spirit: 'Infusion de rooibos',
    amount: '70 ml',
    accent: 'Sirop de gingembre',
    accentAmount: '10 ml',
    acid: 'Jus de citron jaune',
    acidAmount: '15 ml',
    sweet: 'Sirop de miel',
    sweetAmount: '5 ml',
    glass: 'Highball',
    garnish: 'Gingembre frais et citron',
    method: ['Shaker les ingrédients avec glace.', 'Filtrer sur glace et compléter avec eau pétillante.']
  }
]

type ProfileStyle = {
  spirit?: string
  accent: string
  acid: string
  sweet: string
  accentAmount?: string
  acidAmount?: string
  sweetAmount?: string
  garnish: string
  glass?: string
}

const profileStyles: Record<string, ProfileStyle> = {
  agrume: {
    accent: 'Liqueur de pamplemousse',
    acid: 'Jus de citron vert',
    sweet: 'Cordial d’agrumes',
    garnish: 'Twist de citron et pamplemousse'
  },
  fruite: {
    accent: 'Purée de framboise',
    acid: 'Jus de citron jaune',
    sweet: 'Sirop de fruit rouge',
    garnish: 'Framboise fraîche'
  },
  floral: {
    accent: 'Liqueur de fleur de sureau',
    acid: 'Jus de citron jaune',
    sweet: 'Sirop de rose',
    garnish: 'Pétale comestible et zeste de citron'
  },
  amer: {
    accent: 'Bitter rouge',
    acid: 'Cordial d’orange',
    sweet: 'Sirop léger',
    sweetAmount: '5 ml',
    garnish: 'Zeste d’orange',
    glass: 'Old Fashioned'
  },
  epice: {
    accent: 'Liqueur de gingembre',
    acid: 'Jus de citron vert',
    sweet: 'Sirop de cannelle',
    garnish: 'Gingembre frais et zeste de citron'
  },
  boise: {
    spirit: 'Whisky',
    accent: 'Amaro aux notes boisées',
    acid: 'Cordial d’orange',
    sweet: 'Sirop d’érable',
    garnish: 'Zeste d’orange exprimé',
    glass: 'Old Fashioned'
  },
  herbace: {
    accent: 'Chartreuse verte',
    acid: 'Jus de citron vert',
    sweet: 'Sirop de basilic',
    garnish: 'Basilic frais et citron'
  },
  gourmand: {
    spirit: 'Bourbon',
    accent: 'Liqueur de cacao',
    acid: 'Cordial d’orange',
    sweet: 'Sirop de vanille',
    sweetAmount: '5 ml',
    garnish: 'Cacao et zeste d’orange',
    glass: 'Old Fashioned'
  },
  sec: {
    accent: 'Vermouth dry',
    acid: 'Cordial de citron peu sucré',
    sweet: 'Solution saline 10 %',
    sweetAmount: '2 gouttes',
    garnish: 'Twist de citron',
    glass: 'Nick & Nora'
  },
  frais: {
    accent: 'Concombre frais',
    accentAmount: '4 rondelles',
    acid: 'Jus de citron vert',
    sweet: 'Sirop léger de menthe',
    sweetAmount: '5 ml',
    garnish: 'Concombre et menthe',
    glass: 'Highball'
  }
}

const normalize = (value: string) =>
  value
    .toLocaleLowerCase('fr')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()

export function generateRecipes(
  type: DrinkType | 'surprise',
  profile: string,
  strength: string,
  seed = Date.now(),
  ingredientText = ''
): Recipe[] {
  const actualType: DrinkType =
    type === 'mocktail' ? 'mocktail' : 'cocktail'

  const source =
    actualType === 'mocktail' ? mockBases : cocktailBases

  const key = normalize(profile)
  const style = profileStyles[key] ?? profileStyles.agrume

  const requested = ingredientText
    .split(/[,;\n]+/)
    .map(value => value.trim())
    .filter(Boolean)

  return Array.from({ length: 5 }, (_, i) => {
    const base = source[(Math.abs(seed) + i * 3) % source.length]

    const high = strength === 'strong' && actualType === 'cocktail'
    const light = strength === 'light'

    const spirit =
      actualType === 'mocktail'
        ? base.spirit
        : style.spirit ?? base.spirit

    const accent = style.accent
    const acid = style.acid
    const sweet = style.sweet

    const baseAmount =
      actualType === 'mocktail'
        ? base.amount
        : high
          ? '65 ml'
          : light
            ? '45 ml'
            : base.amount

    const ingredients = [
      { name: spirit, amount: baseAmount },
      {
        name: accent,
        amount: style.accentAmount ?? base.accentAmount
      },
      {
        name: acid,
        amount: style.acidAmount ?? base.acidAmount
      },
      {
        name: sweet,
        amount: style.sweetAmount ?? base.sweetAmount
      },
      ...requested
        .filter(name =>
          ![spirit, accent, acid, sweet].some(
            item => normalize(item) === normalize(name)
          )
        )
        .map(name => ({
          name,
          amount: 'À doser selon le produit'
        }))
    ]

    const names = [
      'Verdant Signal',
      'Citrus Theory',
      'Botanical No. 5',
      'Bright Matter',
      'Afterglow',
      'Golden Hour',
      'Silent Garden',
      'Velvet Current'
    ]

    const id = `lab-${seed}-${i}`
    const profileLabel = profile || 'agrume'

    return {
      id,
      name: names[(Math.abs(seed) + i) % names.length],
      type: actualType,
      category: 'Création générée · à tester',
      profile: [profileLabel],
      strength:
        actualType === 'mocktail'
          ? 'Sans alcool'
          : high
            ? 'Puissant'
            : light
              ? 'Léger'
              : 'Équilibré',
      ingredients,
      method: [...base.method],
      glass: style.glass ?? base.glass,
      garnish: style.garnish,
      notes: `Profil aromatique demandé : ${profileLabel}. La sélection des accents, de l’acidité et du sucrant est orientée vers ce profil. Les ingrédients ajoutés manuellement sont inclus sans dosage imposé. Goûter, ajuster l’équilibre et valider avant service ; création de travail non documentée historiquement.`,
      original: true
    } satisfies Recipe
  })
      }
