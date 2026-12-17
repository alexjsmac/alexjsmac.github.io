/**
 * Sunntack EPK content. Show history compiled from the 2026 press kit, the
 * March 2026 CV, and Alex's corrections; bio adapted from the CV artist
 * statement; album details from the CAIP 2025 final report.
 */
import manifest from './image-manifest.json'

import press1 from '@/assets/press/sunntack-press-1.webp'
import press2 from '@/assets/press/sunntack-press-2.webp'
import live1 from '@/assets/press/sunntack-live-1.webp'
import live2 from '@/assets/press/sunntack-live-2.webp'
import portrait from '@/assets/press/sunntack-portrait.webp'
import lacLogo from '@/assets/logos/london-arts-council.png'
import cityLogo from '@/assets/logos/city-of-london.png'
import svCover from '@/assets/covers/small-vibrations.webp'

interface Dim {
  width: number
  height: number
}
const pressDims = manifest.press as Record<string, Dim>
const logoDims = manifest.logos as Record<string, Dim>

function logo(slug: string, src: string, alt: string) {
  const dim = logoDims[slug]
  if (!dim) throw new Error(`Missing logo "${slug}" — run npm run migrate`)
  return { src, ...dim, alt }
}

export interface PressPhoto {
  src: string
  width: number
  height: number
  alt: string
  /** Print-quality original in public/press/ */
  download: string
  /** On-page framing for the grid crop (CSS object-position) */
  position?: string
  /** Bright daylight shots: graded down on the page so they sit with the
   *  stage photos. The download stays the untouched original. */
  dim?: boolean
}

function photo(
  slug: string,
  src: string,
  alt: string,
  display: Pick<PressPhoto, 'position' | 'dim'> = {},
): PressPhoto {
  const dim = pressDims[slug]
  if (!dim) throw new Error(`Missing press image "${slug}" — run npm run migrate`)
  return { src, ...dim, alt, download: `/press/${slug}.jpg`, ...display }
}

export interface Show {
  date: string
  title: string
  venue: string
  note?: string
  href?: string
}

export const sunntack = {
  name: 'Sunntack',
  oneLiner:
    'Live audiovisual performance — experimental electronics, generative visuals, and synthesized light, improvised as one instrument.',
  location: 'London, Ontario, Canada',
  /** Bandcamp embeds, newest first — the latest release sits on top */
  listen: [
    {
      kind: 'album' as const,
      title: 'Small Vibrations',
      id: '3737159743',
      meta: 'Album · 2026',
    },
    {
      kind: 'track' as const,
      title: 'Windworm',
      id: '3551109682',
      meta: 'Single · 2024',
    },
  ],
  bandcampUrl: 'https://sunntack.bandcamp.com',

  album: {
    label: 'Out now',
    title: 'Small Vibrations',
    cover: {
      src: svCover,
      ...(manifest.covers as Record<string, Dim>)['small-vibrations']!,
      alt: 'Small Vibrations album cover — an insect suspended in translucent blue',
    },
    detail: 'Debut full-length album · Digital & limited translucent-blue vinyl',
    description:
      'A sonic tribute to declining insect populations: six tracks tracing an arc from the emergence of the first insects to their extinction and the sterile world left behind — built from field and sampled insect recordings, modular synthesis, and generative composition. Released digitally and as a limited translucent-blue vinyl edition.',
    support:
      'Created with the support of the London Arts Council’s Community Arts Investment Program and the City of London.',
    /** Grant-required funder logos, shown beside the support credit */
    logos: [
      logo('london-arts-council', lacLogo, 'London Arts Council'),
      logo('city-of-london', cityLogo, 'City of London'),
    ],
    /**
     * CTAs, most important first. A root-relative href is rendered as a
     * same-tab link: /small-vibrations/ is on this domain but is a separate
     * GitHub Pages project site, so it needs a real navigation, not a
     * client-side route (see src/data/project-sites.json).
     */
    actions: [
      {
        label: 'Experience the visual album',
        href: '/small-vibrations/',
        style: 'primary' as const,
      },
      {
        label: 'Listen on Bandcamp',
        href: 'https://sunntack.bandcamp.com/album/small-vibrations',
        style: 'secondary' as const,
      },
      {
        label: 'Linktree',
        href: 'https://linktr.ee/alexjsmac',
        style: 'link' as const,
      },
    ],
  },

  bio:
    'Sunntack is the live A/V project of Alex MacLean, a new media artist and programmer based in London, Ontario. His performances blend experimental electronic music with audio-reactive projections and synthesized light — improvised systems in which sound, image, and language process one another in real time. Drawing on human ecology, alternative futures, and science fiction, Sunntack has appeared at international festivals and conferences including ICLC, NIME, and the Network Music Festival, and was recognized with the 2022 Shirley Elford Emerging Artist Commission Prize. His debut full-length album, Small Vibrations, was released in August 2026.',

  /** The current live set */
  currentSet: {
    title: 'Terminal Taxonomy',
    description:
      'The current Sunntack set is Terminal Taxonomy — a meditation on the cascading erosion of language and life in the age of algorithmic mediation. A custom TouchDesigner system built around a modified speech-to-text operator transcribes live vocal samples, reporting the detected language and its own confidence; those transcriptions drive the entire piece. As the system loses confidence in its evaluations, entropy increases and it becomes unstable — in both the audio and the visuals — while Alex improvises with the results in real time, alongside ten Art-Net LED bars that map the system’s state into physical light.',
    workSlug: 'terminal-taxonomy',
  },

  /**
   * Upcoming shows — rendered under an "Upcoming" label above past shows.
   * The section is hidden entirely while this is empty.
   */
  upcoming: [] as Show[],

  shows: [
    {
      date: 'Aug 2026',
      title: 'Small Vibrations Online Listening Party',
      venue: 'Bandcamp · Online',
    },
    {
      date: 'Jul 2026',
      title: 'Small Vibrations Listening Party',
      venue: 'Studio Coffee, London, ON',
    },
    {
      date: 'Mar 2026',
      title: 'Brew.exe',
      venue: 'TWB Brewing, Kitchener, ON',
    },
    {
      date: 'Feb 2026',
      title: 'Polaris Pitch Competition',
      venue: 'London Music Hall, London, ON',
    },
    {
      date: 'Feb 2026',
      title: 'Terminal Taxonomy',
      venue: 'Honey Dip Bar, London, ON',
      note: 'w/ Mas Aya',
    },
    { date: 'Oct 2025', title: 'CoQuest', venue: 'Sevens Social, London, ON' },
    {
      date: 'Sep 2025',
      title: 'A/V Nights: An Immersive Art Showcase',
      venue: 'XUUX Artists, London, ON',
    },
    {
      date: 'Aug 2025',
      title: 'Ambient Afternoon',
      venue: 'Standard Time, Toronto, ON',
    },
    {
      date: 'Aug 2025',
      title: 'Hear There',
      venue: 'Museum London, London, ON',
    },
    {
      date: 'Jul 2025',
      title: 'Honey Dip',
      venue: 'London, ON',
      note: 'w/ Bitters, Closeout, and SD Henhawke',
    },
    {
      date: 'May 2025',
      title: 'Kitchener Electronic Music Open Mic Night',
      venue: 'TWB Brewing, Kitchener, ON',
    },
    {
      date: 'Oct 2024',
      title: 'Sonic Horizons',
      venue: 'Heads & Tails, London, ON',
    },
    {
      date: 'Jun 2024',
      title: 'Our Home Your Home',
      venue: 'Vibra-Fusion Lab, Hamilton, ON',
    },
    {
      date: 'Feb 2024',
      title: 'Hear Here: Ambient Avant-Garde Sounds',
      venue: 'Forest City Gallery, London, ON',
    },
    {
      date: 'Jul 2023',
      title: 'Synth Syntax',
      venue: 'The Casbah, Hamilton, ON',
    },
    {
      date: 'Jul 2023',
      title: 'AUTO{}Construcción: Algorithmic Concert',
      venue: 'Factory Media Centre, Hamilton, ON',
    },
    {
      date: 'Oct 2022',
      title: 'Chirping Circuits',
      venue: 'Factory Media Centre, Hamilton, ON',
    },
    {
      date: 'Jul 2020',
      title: 'Network Music Festival',
      venue: 'Remote',
      note: 'w/ The Cybernetic Orchestra',
    },
    {
      date: 'Feb 2020',
      title: 'ICLC — International Conference on Live Coding',
      venue: 'Limerick, Ireland',
      note: 'Multi-lingual audio-visual collaboration',
    },
  ],

  photos: [
    photo(
      'sunntack-press-1',
      press1,
      'Sunntack at the modular rig in blue and violet light',
    ),
    photo(
      'sunntack-press-2',
      press2,
      'Sunntack performing in front of audio-reactive projections',
    ),
    photo(
      'sunntack-live-1',
      live1,
      'Terminal Taxonomy at the Polaris Pitch Competition, London Music Hall — the transcription system projected behind the performer',
    ),
    photo(
      'sunntack-live-2',
      live2,
      'Sunntack on stage at London Music Hall with laptop and modular synthesizer',
    ),
    // Square daylight portrait: frame low so the 4:3 crop keeps the chin
    photo('sunntack-portrait', portrait, 'Portrait of Sunntack in the studio', {
      position: '50% 86%',
      dim: true,
    }),
  ],

  links: [
    { label: 'Linktree', href: 'https://linktr.ee/alexjsmac' },
    { label: 'YouTube', href: 'https://www.youtube.com/@alexjsmac' },
    { label: 'Instagram', href: 'https://instagram.com/alexjsmac' },
  ],
}
