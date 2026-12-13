
export type InventoryProduct = {
  name: string
  brand?: string
  reference?: string
  category?: string
  abv?: string
  notes?: string
}

export type IngredientFamily =
  | 'spirit'
  | 'liqueur'
  | 'vermouth'
  | 'aperitif'
  | 'bitter'
  | 'syrup'
  | 'juice'
  | 'puree'
  | 'soft'
  | 'acid'
  | 'fresh'
  | 'sweetener'
  | 'non-alcoholic-base'
  | 'other'

export type IngredientRole =
  | 'base'
  | 'modifier'
  | 'acid'
  | 'sweet'
  | 'bitter'
  | 'mixer'
  | 'garnish'
  | 'flavor'

export type AromaProfile =
  | 'citrus'
  | 'fruity'
  | 'floral'
  | 'herbal'
  | 'spicy'
  | 'woody'
  | 'gourmand'
  | 'bitter'
  | 'fresh'
  | 'saline'

export type ClassifiedProduct = {
  product: InventoryProduct
  family: IngredientFamily
  roles: IngredientRole[]
  aromas: AromaProfile[]
  confidence: 'high' | 'medium' | 'low'
  alcohol: 'alcoholic' | 'non-alcoholic' | 'unknown'
}

const normalize = (value: string) =>
  value.toLocaleLowerCase('fr')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’']/g, ' ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

const categoryRules: Record<string, {
  family: IngredientFamily
  roles: IngredientRole[]
}> = {
  spiritueux: { family: 'spirit', roles: ['base'] },
  gin: { family: 'spirit', roles: ['base'] },
  rhum: { family: 'spirit', roles: ['base'] },
  vodka: { family: 'spirit', roles: ['base'] },
  whisky: { family: 'spirit', roles: ['base'] },
  tequila: { family: 'spirit', roles: ['base'] },
  mezcal: { family: 'spirit', roles: ['base'] },
  brandy: { family: 'spirit', roles: ['base'] },
  liqueurs: { family: 'liqueur', roles: ['modifier', 'sweet'] },
  vermouths: { family: 'vermouth', roles: ['modifier'] },
  aperitifs: { family: 'aperitif', roles: ['modifier'] },
  bitters: { family: 'bitter', roles: ['bitter', 'modifier'] },
  sirops: { family: 'syrup', roles: ['sweet'] },
  'jus et purees': { family: 'juice', roles: ['mixer'] },
  softs: { family: 'soft', roles: ['mixer'] },
  autres: { family: 'other', roles: ['flavor'] }
}

const keywordRules: {
  family: IngredientFamily
  roles: IngredientRole[]
  words: string[]
}[] = [
  {
    family: 'vermouth',
    roles: ['modifier'],
    words: ['vermouth', 'martini rosso', 'martini bianco', 'dolin']
  },
  {
    family: 'bitter',
    roles: ['bitter', 'modifier'],
    words: ['angostura', 'peychaud', 'orange bitters', 'chocolate bitters']
  },
  {
    family: 'aperitif',
    roles: ['modifier'],
    words: ['campari', 'aperol', 'suze', 'gentiane', 'amaro', 'americano']
  },
  {
    family: 'liqueur',
    roles: ['modifier', 'sweet'],
    words: ['liqueur', 'triple sec', 'cointreau', 'grand marnier',
      'st germain', 'chartreuse', 'genepi', 'amaretto', 'curaçao',
      'creme de cassis', 'kahlua', 'baileys']
  },
  {
    family: 'syrup',
    roles: ['sweet'],
    words: ['sirop', 'orgeat', 'falernum', 'grenadine', 'demerara']
  },
  {
    family: 'puree',
    roles: ['mixer', 'flavor'],
    words: ['puree', 'purée', 'coulis']
  },
  {
    family: 'juice',
    roles: ['mixer'],
    words: ['jus', 'nectar', 'cordial', 'shrub']
  },
  {
    family: 'acid',
    roles: ['acid'],
    words: ['citron', 'lime', 'yuzu', 'verjus', 'vinaigre']
  },
  {
    family: 'soft',
    roles: ['mixer'],
    words: ['tonic', 'soda', 'cola', 'ginger beer',
      'ginger ale', 'eau gazeuse', 'limonade']
  },
  {
    family: 'fresh',
    roles: ['garnish', 'flavor'],
    words: ['menthe', 'basilic', 'romarin', 'thym',
      'concombre', 'gingembre frais', 'zeste']
  },
  {
    family: 'spirit',
    roles: ['base'],
    words: ['gin', 'vodka', 'rhum', 'whisky', 'whiskey',
      'bourbon', 'cognac', 'armagnac', 'tequila', 'mezcal',
      'pisco', 'calvados', 'eau de vie']
  }
]

const aromaRules: Record<AromaProfile, string[]> = {
  citrus: ['citron', 'lime', 'yuzu', 'orange', 'mandarine',
    'pamplemousse', 'bergamote', 'combava'],
  fruity: ['fraise', 'framboise', 'peche', 'abricot',
    'mangue', 'ananas', 'passion', 'pomme', 'poire',
    'cassis', 'mure', 'cerise', 'litchi'],
  floral: ['fleur', 'sureau', 'violette', 'rose',
    'jasmin', 'lavande', 'hibiscus', 'camomille'],
  herbal: ['basilic', 'menthe', 'romarin', 'thym',
    'verveine', 'genepi', 'botanique', 'herbes'],
  spicy: ['gingembre', 'cannelle', 'poivre', 'piment',
    'cardamome', 'muscade', 'clou de girofle'],
  woody: ['chene', 'boise', 'vanille', 'tabac',
    'cedre', 'tonka', 'rhum vieux', 'whisky'],
  gourmand: ['cafe', 'cacao', 'chocolat', 'caramel',
    'noisette', 'amande', 'vanille', 'creme'],
  bitter: ['amer', 'gentiane', 'quinquina', 'bitter',
    'amaro', 'tonic'],
  fresh: ['concombre', 'menthe', 'citronnelle',
    'aloe vera', 'the vert'],
  saline: ['sale', 'salin', 'olive', 'solution saline']
}

function containsTerm(text: string, term: string): boolean {
  const normalizedTerm = normalize(term)
  return ` ${text} `.includes(` ${normalizedTerm} `)
}

function getAromas(text: string): AromaProfile[] {
  return (Object.entries(aromaRules) as [AromaProfile, string[]][])
    .filter(([, terms]) =>
      terms.some(term => containsTerm(text, term))
    )
    .map(([aroma]) => aroma)
}

function getAlcohol(abv?: string): ClassifiedProduct['alcohol'] {
  if (!abv?.trim()) return 'unknown'

  const value = Number(abv.replace(',', '.').replace('%', '').trim())

  if (!Number.isFinite(value)) return 'unknown'

  return value > 0 ? 'alcoholic' : 'non-alcoholic'
}

export function classifyProduct(
  product: InventoryProduct
): ClassifiedProduct {
  const category = normalize(product.category ?? '')
  const text = normalize([
    product.name,
    product.brand,
    product.reference,
    product.notes
  ].filter(Boolean).join(' '))

  const categoryRule = categoryRules[category]

  if (categoryRule) {
    return {
      product,
      family: categoryRule.family,
      roles: [...categoryRule.roles],
      aromas: getAromas(text),
      confidence: 'high',
      alcohol: getAlcohol(product.abv)
    }
  }

  const matchedRule = keywordRules.find(rule =>
    rule.words.some(word => containsTerm(text, word))
  )

  if (matchedRule) {
    return {
      product,
      family: matchedRule.family,
      roles: [...matchedRule.roles],
      aromas: getAromas(text),
      confidence: 'medium',
      alcohol: getAlcohol(product.abv)
    }
  }

  return {
    product,
    family: 'other',
    roles: ['flavor'],
    aromas: getAromas(text),
    confidence: 'low',
    alcohol: getAlcohol(product.abv)
  }
}

export function classifyInventory(
  inventory: InventoryProduct[]
): ClassifiedProduct[] {
  return inventory.map(classifyProduct)
    }
