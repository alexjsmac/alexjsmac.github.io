import manifest from './image-manifest.json'

/**
 * Funders and presenters shown as a logo row on the home page.
 *
 * Every mark in src/assets/logos is white artwork on a transparent ground
 * (the organisation's own reverse version where one exists), so it sits on
 * the dark site without a filter. An entry without a `slug` shows its name
 * in type, so a funder can be listed before its artwork arrives.
 */
export interface Supporter {
  name: string
  logo?: { src: string; width: number; height: number }
  /** Multiplier on the balanced size, for marks whose small type must stay legible */
  scale?: number
}

const srcs = import.meta.glob<string>('../assets/logos/*.png', {
  eager: true,
  import: 'default',
})
const dims = manifest.logos as Record<string, { width: number; height: number }>

function supporter(name: string, slug?: string, scale?: number): Supporter {
  if (!slug) return { name }
  const src = srcs[`../assets/logos/${slug}.png`]
  const dim = dims[slug]
  if (!src || !dim) throw new Error(`Missing logo "${slug}"`)
  return { name, logo: { src, ...dim }, scale }
}

export const funders: Supporter[] = [
  supporter(
    'Canada Council for the Arts',
    'canada-council-for-the-arts',
    1.3,
  ),
  supporter('Ontario Arts Council', 'ontario-arts-council', 1.3),
  supporter('London Arts Council', 'london-arts-council'),
  supporter('City of London', 'city-of-london'),
  supporter('Ocean Week Canada', 'ocean-week-canada'),
]

/** Festivals and cities that have presented the work */
export const presenters: Supporter[] = [
  supporter('Nuit Blanche London', 'nuit-blanche-london'),
  // Lumen Festival is the City of Waterloo's festival
  supporter('City of Waterloo', 'city-of-waterloo'),
]
