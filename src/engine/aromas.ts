
import { normalizeIngredientName } from './ingredients'

export type AromaFamilyId =
  | 'agrumes'
  | 'fruits'
  | 'floraux'
  | 'vegetaux'
  | 'epices'
  | 'boises'
  | 'torrefies'
  | 'gourmands'
  | 'mineraux'
  | 'fermentes'

export type AromaDescriptor = {
  id: string
  name: string
  synonyms: string[]
  intensity: number
  tags: string[]
}

export type AromaFamilyDefinition = {
  id: AromaFamilyId
  name: string
  description: string
  descriptors: AromaDescriptor[]
}

export type AromaMatch = {
  family: AromaFamilyId
  familyName: string
  descriptor: AromaDescriptor
  confidence: number
}

export type AromaPairMatch = {
  aromaA: string
  aromaB: string
  family: AromaFamilyId | null
  familyName: string | null
  sharedTags: string[]
  similarity: number
  exact: boolean
}

export type AromaComparison = {
  shared: string[]
  uniqueToA: string[]
  uniqueToB: string[]
  similarity: number
  matches: AromaPairMatch[]
}

export const aromaFamilies: AromaFamilyDefinition[] = [
  {
    id: 'agrumes',
    name: 'Agrumes',
    description: 'Notes fraîches, zestées, acidulées et parfois amères.',
    descriptors: [
      { id: 'citron', name: 'Citron', synonyms: ['citron jaune', 'zeste de citron'], intensity: 4, tags: ['frais', 'acidule', 'zeste'] },
      { id: 'citron-vert', name: 'Citron vert', synonyms: ['lime', 'zeste de lime'], intensity: 5, tags: ['frais', 'acidule', 'vert'] },
      { id: 'orange', name: 'Orange', synonyms: ['orange douce', 'zeste orange'], intensity: 3, tags: ['doux', 'zeste', 'fruit'] },
      { id: 'pamplemousse', name: 'Pamplemousse', synonyms: ['pomelo', 'grapefruit'], intensity: 4, tags: ['amer', 'frais', 'acidule'] },
      { id: 'bergamote', name: 'Bergamote', synonyms: ['zeste bergamote'], intensity: 4, tags: ['floral', 'zeste', 'amer'] },
      { id: 'yuzu', name: 'Yuzu', synonyms: ['jus de yuzu'], intensity: 5, tags: ['acidule', 'floral', 'frais'] },
      { id: 'mandarine', name: 'Mandarine', synonyms: ['clémentine'], intensity: 3, tags: ['doux', 'fruit', 'zeste'] },
      { id: 'combava', name: 'Combava', synonyms: ['kaffir lime', 'feuille de combava'], intensity: 5, tags: ['vert', 'intense', 'zeste'] },
    ],
  },
  {
    id: 'fruits',
    name: 'Fruits',
    description: 'Notes fruitées allant du frais au mûr, confituré et exotique.',
    descriptors: [
      { id: 'pomme', name: 'Pomme', synonyms: ['pomme verte', 'pomme mûre'], intensity: 3, tags: ['frais', 'fruit', 'croquant'] },
      { id: 'poire', name: 'Poire', synonyms: ['poire mûre'], intensity: 3, tags: ['doux', 'fruit', 'delicat'] },
      { id: 'framboise', name: 'Framboise', synonyms: ['framboise fraîche'], intensity: 4, tags: ['acidule', 'rouge', 'fruit'] },
      { id: 'fraise', name: 'Fraise', synonyms: ['fraise des bois'], intensity: 3, tags: ['rouge', 'doux', 'fruit'] },
      { id: 'cerise', name: 'Cerise', synonyms: ['griotte', 'cerise noire'], intensity: 4, tags: ['rouge', 'noyau', 'fruit'] },
      { id: 'ananas', name: 'Ananas', synonyms: ['ananas frais'], intensity: 4, tags: ['exotique', 'acidule', 'sucre'] },
      { id: 'mangue', name: 'Mangue', synonyms: ['mangue mûre'], intensity: 4, tags: ['exotique', 'tropical', 'sucre'] },
      { id: 'passion', name: 'Fruit de la passion', synonyms: ['maracuja', 'passion fruit'], intensity: 5, tags: ['exotique', 'acidule', 'intense'] },
      { id: 'peche', name: 'Pêche', synonyms: ['pêche blanche', 'nectarine'], intensity: 3, tags: ['doux', 'floral', 'fruit'] },
      { id: 'cassis', name: 'Cassis', synonyms: ['baie de cassis'], intensity: 4, tags: ['noir', 'acidule', 'intense'] },
    ],
  },
  {
    id: 'floraux',
    name: 'Floraux',
    description: 'Notes délicates, parfumées, fraîches ou capiteuses.',
    descriptors: [
      { id: 'rose', name: 'Rose', synonyms: ['pétale de rose', 'eau de rose'], intensity: 4, tags: ['floral', 'delicat', 'parfume'] },
      { id: 'jasmin', name: 'Jasmin', synonyms: ['fleur de jasmin'], intensity: 5, tags: ['floral', 'capiteux', 'parfume'] },
      { id: 'fleur-sureau', name: 'Fleur de sureau', synonyms: ['sureau floral'], intensity: 4, tags: ['floral', 'frais', 'delicat'] },
      { id: 'violette', name: 'Violette', synonyms: ['bonbon violette'], intensity: 4, tags: ['floral', 'poudre', 'sucre'] },
      { id: 'lavande', name: 'Lavande', synonyms: ['fleur de lavande'], intensity: 5, tags: ['floral', 'herbace', 'sec'] },
      { id: 'fleur-oranger', name: "Fleur d'oranger", synonyms: ['néroli'], intensity: 4, tags: ['floral', 'agrumes', 'delicat'] },
      { id: 'hibiscus', name: 'Hibiscus', synonyms: ['bissap'], intensity: 4, tags: ['floral', 'acidule', 'fruit'] },
    ],
  },
  {
    id: 'vegetaux',
    name: 'Végétaux et herbacés',
    description: 'Notes vertes, fraîches, aromatiques, végétales et parfois résineuses.',
    descriptors: [
      { id: 'menthe', name: 'Menthe', synonyms: ['menthe fraîche', 'menthe verte'], intensity: 5, tags: ['frais', 'vert', 'menthole'] },
      { id: 'basilic', name: 'Basilic', synonyms: ['basilic frais'], intensity: 4, tags: ['vert', 'anise', 'herbace'] },
      { id: 'romarin', name: 'Romarin', synonyms: ['romarin frais'], intensity: 5, tags: ['resineux', 'boise', 'herbace'] },
      { id: 'thym', name: 'Thym', synonyms: ['thym frais'], intensity: 4, tags: ['sec', 'herbace', 'medicinal'] },
      { id: 'concombre', name: 'Concombre', synonyms: ['concombre frais'], intensity: 3, tags: ['frais', 'vert', 'aqueux'] },
      { id: 'the-vert', name: 'Thé vert', synonyms: ['matcha', 'sencha'], intensity: 4, tags: ['vegetal', 'amer', 'sec'] },
      { id: 'the-noir', name: 'Thé noir', synonyms: ['assam', 'darjeeling'], intensity: 4, tags: ['vegetal', 'tannique', 'boise'] },
    ],
  },
  {
    id: 'epices',
    name: 'Épices',
    description: 'Notes chaudes, piquantes, douces, poivrées et aromatiques.',
    descriptors: [
      { id: 'gingembre', name: 'Gingembre', synonyms: ['gingembre frais'], intensity: 5, tags: ['piquant', 'frais', 'chaud'] },
      { id: 'cannelle', name: 'Cannelle', synonyms: ['bâton de cannelle'], intensity: 4, tags: ['chaud', 'doux', 'boise'] },
      { id: 'poivre-noir', name: 'Poivre noir', synonyms: ['poivre concassé'], intensity: 5, tags: ['piquant', 'sec', 'epice', 'poivre'] },
      { id: 'piment', name: 'Piment', synonyms: ['chili', 'piment rouge'], intensity: 5, tags: ['piquant', 'chaud', 'intense'] },
      { id: 'muscade', name: 'Muscade', synonyms: ['noix de muscade'], intensity: 4, tags: ['chaud', 'boise', 'epice'] },
      { id: 'clou-girofle', name: 'Clou de girofle', synonyms: ['girofle'], intensity: 5, tags: ['chaud', 'medicinal', 'boise'] },
      { id: 'cardamome', name: 'Cardamome', synonyms: ['cardamome verte'], intensity: 5, tags: ['frais', 'epice', 'camphre', 'citronne'] },
      { id: 'anis', name: 'Anis', synonyms: ['anis vert'], intensity: 4, tags: ['anise', 'reglisse', 'aromatique'] },
      ],
  },

  {
    id: 'boises',
    name: 'Boisés et résineux',
    description: 'Notes de bois, résine, sous-bois, fumée et vieillissement.',
    descriptors: [
      { id: 'chene', name: 'Chêne', synonyms: ['bois de chêne', 'fût de chêne'], intensity: 4, tags: ['boise', 'sec', 'vieilli'] },
      { id: 'cedre', name: 'Cèdre', synonyms: ['bois de cèdre'], intensity: 4, tags: ['boise', 'sec', 'resineux'] },
      { id: 'santal', name: 'Santal', synonyms: ['bois de santal'], intensity: 4, tags: ['boise', 'cremeux', 'doux'] },
      { id: 'pin', name: 'Pin', synonyms: ['aiguilles de pin'], intensity: 5, tags: ['resineux', 'frais', 'vert'] },
      { id: 'genievre', name: 'Genévrier', synonyms: ['baie de genièvre'], intensity: 5, tags: ['resineux', 'poivre', 'boise', 'frais'] },
      { id: 'fumee', name: 'Fumée', synonyms: ['fumé', 'tourbé'], intensity: 5, tags: ['fume', 'boise', 'intense'] },
      { id: 'tabac', name: 'Tabac', synonyms: ['feuille de tabac'], intensity: 4, tags: ['sec', 'boise', 'cuir'] },
      { id: 'cuir', name: 'Cuir', synonyms: ['notes animales'], intensity: 4, tags: ['cuir', 'boise', 'sec', 'fume'] },
      { id: 'sous-bois', name: 'Sous-bois', synonyms: ['terre humide', 'humus'], intensity: 3, tags: ['terreux', 'humide', 'boise'] },
    ],
  },
  {
    id: 'torrefies',
    name: 'Torréfiés et grillés',
    description: 'Notes de cuisson, café, cacao, fruits secs et céréales grillées.',
    descriptors: [
      { id: 'cafe', name: 'Café', synonyms: ['café torréfié', 'espresso'], intensity: 5, tags: ['torrefie', 'amer', 'intense'] },
      { id: 'cacao', name: 'Cacao', synonyms: ['fève de cacao'], intensity: 4, tags: ['torrefie', 'amer', 'gourmand'] },
      { id: 'chocolat-noir', name: 'Chocolat noir', synonyms: ['chocolat amer'], intensity: 4, tags: ['gourmand', 'amer', 'torrefie'] },
      { id: 'noisette-grillee', name: 'Noisette grillée', synonyms: ['noisette torréfiée'], intensity: 4, tags: ['grille', 'sec', 'gourmand'] },
      { id: 'amande-grillee', name: 'Amande grillée', synonyms: ['amande torréfiée'], intensity: 3, tags: ['grille', 'sec', 'gourmand'] },
      { id: 'caramelise', name: 'Caramélisé', synonyms: ['caramel brun', 'sucre brûlé'], intensity: 4, tags: ['grille', 'sucre', 'amer'] },
      { id: 'pain-grille', name: 'Pain grillé', synonyms: ['toast', 'croûte de pain'], intensity: 3, tags: ['grille', 'cereale', 'sec'] },
      { id: 'malt', name: 'Malt', synonyms: ['orge maltée'], intensity: 3, tags: ['cereale', 'grille', 'doux'] },
    ],
  },
  {
    id: 'gourmands',
    name: 'Gourmands et pâtissiers',
    description: 'Notes sucrées, crémeuses, pâtissières et réconfortantes.',
    descriptors: [
      { id: 'vanille', name: 'Vanille', synonyms: ['gousse de vanille', 'vanilline'], intensity: 4, tags: ['doux', 'cremeux', 'patisserie'] },
      { id: 'caramel', name: 'Caramel', synonyms: ['caramel doux'], intensity: 4, tags: ['sucre', 'beurre', 'patisserie'] },
      { id: 'miel', name: 'Miel', synonyms: ['miel floral'], intensity: 4, tags: ['sucre', 'floral', 'rond'] },
      { id: 'amande', name: 'Amande', synonyms: ['amande douce'], intensity: 3, tags: ['sec', 'noyau', 'gourmand'] },
      { id: 'noisette', name: 'Noisette', synonyms: ['praline noisette'], intensity: 4, tags: ['noyau', 'grille', 'gourmand'] }, 
      { id: 'coco', name: 'Noix de coco', synonyms: ['lait de coco', 'coco fraîche'], intensity: 4, tags: ['exotique', 'cremeux', 'doux'] },
      { id: 'biscuit', name: 'Biscuit', synonyms: ['sablé', 'biscuit beurré'], intensity: 3, tags: ['patisserie', 'beurre', 'cereale'] },
      { id: 'creme', name: 'Crème', synonyms: ['crème fraîche', 'crème lactée'], intensity: 3, tags: ['lacte', 'cremeux', 'rond'] },
      { id: 'tonka', name: 'Fève tonka', synonyms: ['tonka'], intensity: 5, tags: ['vanille', 'epice', 'amande'] },
    ],
  },
  {
    id: 'mineraux',
    name: 'Minéraux et salins',
    description: 'Notes salines, iodées, pierreuses, métalliques et fraîches.',
    descriptors: [
      { id: 'sel-marin', name: 'Sel marin', synonyms: ['sel de mer', 'salin'], intensity: 3, tags: ['salin', 'mineral', 'umami'] },
      { id: 'iode', name: 'Iodé', synonyms: ['iode marin', 'embruns'], intensity: 4, tags: ['marin', 'salin', 'frais'] },
      { id: 'pierre-mouillee', name: 'Pierre mouillée', synonyms: ['pierre humide'], intensity: 3, tags: ['mineral', 'sec', 'frais'] },
      { id: 'craie', name: 'Craie', synonyms: ['crayeux'], intensity: 2, tags: ['mineral', 'sec', 'delicat'] },
      { id: 'silex', name: 'Silex', synonyms: ['pierre à fusil'], intensity: 4, tags: ['mineral', 'fumee', 'sec'] },
      { id: 'algue', name: 'Algue', synonyms: ['algue marine', 'varech'], intensity: 4, tags: ['marin', 'vegetal', 'iode'] },
      { id: 'metal', name: 'Métallique', synonyms: ['note métallique'], intensity: 2, tags: ['mineral', 'sec', 'fer'] },
    ],
  },
  {
    id: 'fermentes',
    name: 'Fermentés et lactiques',
    description: "Notes issues de fermentations, d'acidité lactique et de maturations.",
    descriptors: [
      { id: 'yaourt', name: 'Yaourt', synonyms: ['yaourt nature', 'lait fermenté'], intensity: 3, tags: ['lacte', 'acidule', 'cremeux'] },
      { id: 'kefir', name: 'Kéfir', synonyms: ['kéfir de fruits', 'kéfir de lait'], intensity: 4, tags: ['fermente', 'acidule', 'frais'] },
      { id: 'kombucha', name: 'Kombucha', synonyms: ['thé fermenté'], intensity: 4, tags: ['fermente', 'acidule', 'the'] },
      { id: 'vinaigre', name: 'Vinaigre', synonyms: ['vinaigre de cidre', 'vinaigre de vin'], intensity: 5, tags: ['acidule', 'fermente', 'piquant'] },
      { id: 'levure', name: 'Levure', synonyms: ['levuré', 'notes de levure'], intensity: 3, tags: ['fermente', 'cereale', 'brioche'] },
      { id: 'brioche', name: 'Brioche', synonyms: ['pâte levée', 'pain brioché'], intensity: 3, tags: ['fermente', 'beurre', 'patisserie'] },
      { id: 'fromage-frais', name: 'Fromage frais', synonyms: ['lait caillé'], intensity: 3, tags: ['lacte', 'acidule', 'cremeux'] },
      { id: 'cidre-fermente', name: 'Cidre fermenté', synonyms: ['pomme fermentée'], intensity: 4, tags: ['fermente', 'fruit', 'acidule'] },
    ],
  },
]
const allAromaMatches: AromaMatch[] = aromaFamilies.flatMap(family =>
  family.descriptors.map(descriptor => ({
    family: family.id,
    familyName: family.name,
    descriptor,
    confidence: 1,
  }))
)


function normalizeAromaText(value: string): string {
  return normalizeIngredientName(value.trim())
}

function getDescriptorTerms(
  descriptor: AromaDescriptor
): string[] {
  return [
    descriptor.name,
    ...descriptor.synonyms,
  ]
    .map(normalizeAromaText)
    .filter(Boolean)
}

function getNormalizedTags(
  descriptor: AromaDescriptor
): Set<string> {
  return new Set(
    descriptor.tags
      .map(normalizeAromaText)
      .filter(Boolean)
  )
}

function createMatch(
  family: AromaFamilyDefinition,
  descriptor: AromaDescriptor,
  confidence: number
): AromaMatch {
  return {
    family: family.id,
    familyName: family.name,
    descriptor,
    confidence: Math.max(0, Math.min(1, confidence)),
  }
}

/**
 * Recherche une correspondance exacte dans les noms
 * et les synonymes.
 */
export function findAroma(query: string): AromaMatch[] {
  const normalizedQuery = normalizeAromaText(query)

  if (!normalizedQuery) return []

  return aromaFamilies.flatMap(family =>
    family.descriptors
      .filter(descriptor =>
        getDescriptorTerms(descriptor).includes(normalizedQuery)
      )
      .map(descriptor =>
        createMatch(family, descriptor, 1)
      )
  )
}

/**
 * Calcule une proximité entre deux textes.
 * Les termes courts et les correspondances partielles
 * sont fortement pénalisés.
 */
function isOneCharacterTypo(
  a: string,
  b: string
): boolean {
  if (a === b) return true

  if (Math.abs(a.length - b.length) > 1) {
    return false
  }

  let differences = 0
  let indexA = 0
  let indexB = 0

  while (indexA < a.length && indexB < b.length) {
    if (a[indexA] === b[indexB]) {
      indexA++
      indexB++
      continue
    }

    differences++

    if (differences > 1) return false

    if (a.length > b.length) {
      indexA++
    } else if (b.length > a.length) {
      indexB++
    } else {
      indexA++
      indexB++
    }
  }

  if (indexA < a.length || indexB < b.length) {
    differences++
  }

  return differences === 1
}
function calculateSearchConfidence(
  query: string,
  terms: string[]
): number {
  const normalizedQuery = normalizeAromaText(query)

  if (!normalizedQuery || normalizedQuery.length < 3) {
    return 0
  }

  const normalizedTerms = terms
    .map(normalizeAromaText)
    .filter(Boolean)

  if (normalizedTerms.includes(normalizedQuery)) {
    return 1
  }

  let bestScore = 0

  for (const term of normalizedTerms) {
    if (term.length < 3) continue

    const queryWords = normalizedQuery
      .split(/\s+/)
      .filter(word => word.length >= 3)

    const termWords = term
      .split(/\s+/)
      .filter(word => word.length >= 3)

    if (
      queryWords.length === 0 ||
      termWords.length === 0
    ) {
      continue
    }

    const matchedWords = queryWords.filter(word =>
      termWords.some(termWord => {
        if (termWord === word) return true

        const distance = Math.abs(
          termWord.length - word.length
        )

        if (distance > 1) return false

        return isOneCharacterTypo(termWord, word)
      })
    )

    const coverage = matchedWords.length / queryWords.length

    const wordScore = coverage === 1
      ? 0.75
      : coverage * 0.6

    bestScore = Math.max(bestScore, wordScore)
  }

  return bestScore
}
        

/**
 * Recherche les arômes par nom, synonyme ou tag.
 */
export function searchAromas(query: string): AromaMatch[] {
  const normalizedQuery = normalizeAromaText(query)

  if (!normalizedQuery) return []

  const exactMatches = findAroma(normalizedQuery)

  if (exactMatches.length > 0) {
    return exactMatches
  }

  const results: AromaMatch[] = []

  for (const family of aromaFamilies) {
    for (const descriptor of family.descriptors) {
      const nameConfidence = calculateSearchConfidence(
        normalizedQuery,
        getDescriptorTerms(descriptor)
      )

      const tagConfidence = calculateSearchConfidence(
        normalizedQuery,
        descriptor.tags
      ) * 0.75

      const confidence = Math.max(
        nameConfidence,
        tagConfidence
      )

      if (confidence >= 0.65) {
        results.push(
          createMatch(family, descriptor, confidence)
        )
      }
    }
  }

  return results.sort((a, b) => {
    if (b.confidence !== a.confidence) {
      return b.confidence - a.confidence
    }

    return a.descriptor.name.localeCompare(
      b.descriptor.name
    )
  })
}

/**
 * Retrouve un arôme connu.
 * Les correspondances approximatives doivent être fiables.
 */
function resolveAroma(value: string): AromaMatch | null {
  const exactMatch = findAroma(value)[0]

  if (exactMatch) return exactMatch

  const approximateMatch = searchAromas(value)
    .find(match => match.confidence >= 0.85)

  return approximateMatch ?? null
}

/**
 * Compare deux descripteurs aromatiques.
 */
function calculateAromaSimilarity(
  aromaA: AromaMatch,
  aromaB: AromaMatch
): number {
  if (
    aromaA.descriptor.id === aromaB.descriptor.id
  ) {
    return 1
  }

  const tagsA = getNormalizedTags(aromaA.descriptor)
  const tagsB = getNormalizedTags(aromaB.descriptor)

  const sharedTags = [...tagsA].filter(tag =>
    tagsB.has(tag)
  )

  const unionSize = new Set([
    ...tagsA,
    ...tagsB,
  ]).size

  const tagSimilarity = unionSize > 0
    ? sharedTags.length / unionSize
    : 0

  const sameFamily =
    aromaA.family === aromaB.family

  const intensityDifference = Math.abs(
    aromaA.descriptor.intensity -
    aromaB.descriptor.intensity
  )

  const familyBonus = sameFamily ? 0.25 : 0

  const intensityBonus =
    intensityDifference === 0
      ? 0.10
      : intensityDifference === 1
        ? 0.05
        : 0

  const tagScore = tagSimilarity * 0.5

  return Math.min(
    0.85,
    familyBonus + intensityBonus + tagScore
  )
}

type ResolvedAroma = {
  key: string
  label: string
  match: AromaMatch | null
}

function resolveComparisonItem(
  value: string
): ResolvedAroma {
  const normalized = normalizeAromaText(value)
  const match = resolveAroma(normalized)

  if (match) {
    return {
      key: match.descriptor.id,
      label: match.descriptor.name,
      match,
    }
  }

  return {
    key: normalized,
    label: value.trim(),
    match: null,
  }
}

/**
 * Compare deux profils aromatiques.
 *
 * La comparaison tient compte :
 * - des arômes strictement identiques ;
 * - des familles aromatiques communes ;
 * - des tags aromatiques partagés.
 *
 * Le score final est exprimé en pourcentage.
 */
export function compareAromaProfiles(
  ingredientA: string[],
  ingredientB: string[]
): AromaComparison {
  const a = ingredientA
    .map(resolveComparisonItem)
    .filter(item => item.key)

  const b = ingredientB
    .map(resolveComparisonItem)
    .filter(item => item.key)

  // Déduplication pour éviter de surpondérer un arôme répété.
  const uniqueA = Array.from(
    new Map(a.map(item => [item.key, item])).values()
  )

  const uniqueB = Array.from(
    new Map(b.map(item => [item.key, item])).values()
  )

  if (uniqueA.length === 0 || uniqueB.length === 0) {
    return {
      shared: [],
      uniqueToA: uniqueA.map(item => item.label),
      uniqueToB: uniqueB.map(item => item.label),
      similarity: 0,
      matches: [],
    }
  }

  const possiblePairs: Array<{
    indexA: number
    indexB: number
    score: number
  }> = []

  for (
    let indexA = 0;
    indexA < uniqueA.length;
    indexA++
  ) {
    for (
      let indexB = 0;
      indexB < uniqueB.length;
      indexB++
    ) {
      const itemA = uniqueA[indexA]
      const itemB = uniqueB[indexB]

      let score = 0

      if (itemA.key === itemB.key) {
        score = 1
      } else if (itemA.match && itemB.match) {
        score = calculateAromaSimilarity(
          itemA.match,
          itemB.match
        )
      }

      // On ignore les rapprochements trop faibles.
      if (score >= 0.45) {
        possiblePairs.push({
          indexA,
          indexB,
          score,
        })
      }
    }
  }

  // Les meilleures correspondances sont traitées en premier.
  possiblePairs.sort((a, b) => b.score - a.score)

  const matchedA = new Set<number>()
  const matchedB = new Set<number>()

  const shared: string[] = []
  const matches: AromaPairMatch[] = []
  let totalSimilarity = 0

  for (const pair of possiblePairs) {
    if (
      matchedA.has(pair.indexA) ||
      matchedB.has(pair.indexB)
    ) {
      continue
    }

    matchedA.add(pair.indexA)
    matchedB.add(pair.indexB)

    const itemA = uniqueA[pair.indexA]
const itemB = uniqueB[pair.indexB]

const exact = itemA.key === itemB.key

const matchA = itemA.match
const matchB = itemB.match

const sameFamily = Boolean(
  matchA &&
  matchB &&
  matchA.family === matchB.family
)

const tagsB = matchB
  ? getNormalizedTags(matchB.descriptor)
  : new Set<string>()

const sharedTags = matchA && matchB
  ? matchA.descriptor.tags.filter(tag =>
      tagsB.has(normalizeAromaText(tag))
    )
  : []

matches.push({
  aromaA: itemA.label,
  aromaB: itemB.label,
  family: sameFamily && matchA ? matchA.family : null,
  familyName: sameFamily && matchA ? matchA.familyName : null,
  sharedTags,
  similarity: exact ? 100 : Math.round(pair.score * 100),
  exact,
})

if (exact) {
  shared.push(itemA.label)
} else {
  shared.push(`${itemA.label} ↔ ${itemB.label}`)
}

totalSimilarity += pair.score
  }
  const uniqueToA = uniqueA
    .filter((_, index) => !matchedA.has(index))
    .map(item => item.label)

  const uniqueToB = uniqueB
    .filter((_, index) => !matchedB.has(index))
    .map(item => item.label)

  // Similarité de type Dice :
  // une correspondance parfaite entre deux profils
  // identiques donne 100 %.
  const denominator = uniqueA.length + uniqueB.length

  const similarity = denominator > 0
    ? Math.round(
        (2 * totalSimilarity / denominator) * 100
      )
    : 0

  return {
    shared,
    uniqueToA,
    uniqueToB,
    similarity: Math.max(
      0,
      Math.min(100, similarity)
    ),
    matches,
  }
}

/**
 * Identifie les arômes présents dans une liste
 * de descripteurs.
 */
export function identifyIngredientAromas(
  aromas: string[]
): AromaMatch[] {
  const results = new Map<string, AromaMatch>()

  for (const aroma of aromas) {
    const normalized = normalizeAromaText(aroma)

    if (!normalized) continue

    const exactMatches = findAroma(normalized)

    if (exactMatches.length > 0) {
      for (const match of exactMatches) {
        const existing = results.get(
          match.descriptor.id
        )

        if (
          !existing ||
          match.confidence > existing.confidence
        ) {
          results.set(
            match.descriptor.id,
            match
          )
        }
      }

      continue
    }

    const approximateMatches = searchAromas(normalized)
      .filter(match => match.confidence >= 0.9)

    for (const match of approximateMatches) {
      const existing = results.get(
        match.descriptor.id
      )

      if (
        !existing ||
        match.confidence > existing.confidence
      ) {
        results.set(
          match.descriptor.id,
          match
        )
      }
    }
  }

  return Array.from(results.values()).sort((a, b) => {
    if (b.confidence !== a.confidence) {
      return b.confidence - a.confidence
    }

    return a.descriptor.name.localeCompare(
      b.descriptor.name
    )
  })
}
