import { Link } from 'wouter'
import { Meta } from '@/components/ui/Meta'
import { ProjectCard } from '@/components/ui/ProjectCard'
import { LogoRow } from '@/components/ui/LogoRow'
import { featured, projects, type ProjectImage } from '@/data/projects'
import { funders, presenters } from '@/data/supporters'
import { profile } from '@/data/profile'
import seo from '@/data/seo.json'
import manifest from '@/data/image-manifest.json'
import ttLiveBlue from '@/assets/stills/tt-live-blue.webp'
import ttCrowd from '@/assets/stills/tt-crowd.webp'
import ccFacade from '@/assets/stills/cc-facade.webp'
import reelSrc from '@/assets/reel/home-reel.mp4'
import { useHeroReel } from '@/lib/useHeroReel'
import styles from './Home.module.css'

interface Dim {
  width: number
  height: number
}
const stillDims = manifest.stills as Record<string, Dim>

function still(name: string, src: string, alt: string): ProjectImage {
  const dim = stillDims[name]
  if (!dim) throw new Error(`Missing still "${name}" — run npm run migrate`)
  return { src, ...dim, alt }
}

/** Film stills — each image appears exactly once on this page */
const HERO_STILL = still(
  'tt-live-blue',
  ttLiveBlue,
  'Alex MacLean performing Terminal Taxonomy live — bathed in electric blue light at the modular rig, neon bars in haze',
)
const CARD_STILLS: Record<string, ProjectImage> = {
  'terminal-taxonomy': still(
    'tt-crowd',
    ttCrowd,
    'The crowd at Terminal Taxonomy, silhouetted against the projection and LED triangles',
  ),
  'concrete-canopy': still(
    'cc-facade',
    ccFacade,
    'The Kingsmill’s façade wrapped floor-to-roof in botanical projection at night',
  ),
}

/** Status caption per work in the hero reel (cues: hero-reel.json). The
 *  first entry also captions the still, which is the reel's opening shot. */
const HERO_CAPTIONS: Record<string, string> = {
  'terminal-taxonomy': 'Terminal Taxonomy — live at Honey Dip Bar, 2026',
  'concrete-canopy': 'Concrete Canopy — Nuit Blanche London, 2025',
  'the-commons': 'The Commons — Lumen Festival, Waterloo, 2026',
}

interface PracticeRow {
  index: string
  title: string
  description: string
  href: string
  external?: boolean
}

const PRACTICE: PracticeRow[] = [
  {
    index: '01',
    title: 'Installations & projection mapping',
    description:
      'Interactive installations, public-scale projection, and VR sound art — from gallery rooms to building façades.',
    href: '/work',
  },
  {
    index: '02',
    title: 'Live A/V performance as “Sunntack”',
    description:
      'Improvised sets where modular synthesis, vocal transcription systems, and synthesized light behave as one instrument.',
    href: '/sunntack',
  },
  {
    index: '03',
    title: 'Technical art direction — BluHeron Interactive',
    description:
      'The studio I co-founded and direct — software, real-time graphics, and immersive systems for museums, studios, and events.',
    href: 'https://bluheroninteractive.com',
    external: true,
  },
]

function PracticeRowItem({ row }: { row: PracticeRow }) {
  const inner = (
    <>
      <span className={`${styles.practiceIndex} label-mono`}>{row.index}</span>
      <span className={styles.practiceBody}>
        <span className={styles.practiceTitle}>{row.title}</span>
        <span className={styles.practiceDescription}>{row.description}</span>
      </span>
      <span className={`${styles.practiceArrow} label-mono`} aria-hidden="true">
        {row.external ? '↗' : '→'}
      </span>
    </>
  )
  return (
    <li className={styles.practiceRow} data-st>
      {row.external ? (
        <a
          href={row.href}
          target="_blank"
          rel="noreferrer"
          className={styles.practiceLink}
        >
          {inner}
        </a>
      ) : (
        <Link href={row.href} className={styles.practiceLink}>
          {inner}
        </Link>
      )}
    </li>
  )
}

export default function Home() {
  const {
    ref: reelRef,
    enabled: reelEnabled,
    live: reelLive,
    paused: reelPaused,
    toggle: toggleReel,
    slug: reelSlug,
  } = useHeroReel()

  return (
    <>
      <Meta path="/" {...seo['/']} />

      {/* Surface — one knockout frame, fused with the ocean */}
      <section className={styles.hero}>
        <div
          className={styles.heroMedia}
          aria-hidden="true"
          data-reel={reelLive ? '' : undefined}
        >
          <img
            src={HERO_STILL.src}
            width={HERO_STILL.width}
            height={HERO_STILL.height}
            alt=""
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
          {/* Performance ↔ installation reel, over the still. Hidden until
              it is actually playing, so the still is the fallback. */}
          {reelEnabled && (
            <video
              ref={reelRef}
              className={styles.heroVideo}
              data-live={reelLive ? '' : undefined}
              src={reelSrc}
              muted
              loop
              playsInline
              preload="auto"
              tabIndex={-1}
            />
          )}
          <span className={styles.heroGrain} />
        </div>

        <div className={`container ${styles.heroContent}`}>
          <p className={`${styles.roles} label-mono`} data-reveal>
            {profile.roles.join(' / ')}
          </p>
          <h1 className={`${styles.name} display-hero`}>
            Alex <em className="display-italic">MacLean</em>
          </h1>
          <p className={`${styles.positioning} body-lg`} data-reveal>
            Sound, light, and code —{' '}
            <em className="display-italic">experiences that listen back.</em>
          </p>
          {profile.now && (
            <p className={styles.now} data-reveal>
              <Link
                href={profile.now.href}
                className={`${styles.nowLink} label-mono`}
              >
                <span className={styles.nowLabel}>{profile.now.label}</span>
                <span className={styles.nowText}>
                  {profile.now.text}
                  {/* nbsp: the arrow never wraps onto a line of its own */}
                  <span aria-hidden="true">{'\u00a0→'}</span>
                </span>
              </Link>
            </p>
          )}
        </div>

        <div className={styles.heroStatus}>
          <Link
            href={`/work/${reelSlug}`}
            className={`${styles.heroCaption} label-mono`}
          >
            {HERO_CAPTIONS[reelSlug]} →
          </Link>
          {reelLive && (
            <button
              type="button"
              className={`${styles.reelToggle} label-mono`}
              onClick={toggleReel}
              aria-pressed={reelPaused}
              aria-label="Pause background video"
            >
              {reelPaused ? 'Play' : 'Pause'}
            </button>
          )}
        </div>

        <p className={`${styles.descend} label-mono`} aria-hidden="true">
          Descend
          <span className={styles.descendLine} />
        </p>
      </section>

      {/* Practice */}
      <section className={styles.practice} aria-labelledby="practice-heading">
        <div className="container">
          <h2 id="practice-heading" className="label-mono">
            The practice
          </h2>
          <ul className={styles.practiceList}>
            {PRACTICE.map((row) => (
              <PracticeRowItem key={row.index} row={row} />
            ))}
          </ul>
        </div>
      </section>

      {/* Selected works */}
      <section className={styles.works} aria-labelledby="selected-works">
        <div className="container">
          <header className={styles.worksHeader}>
            <h2 id="selected-works" className="label-mono">
              Selected works
            </h2>
            <Link href="/work" className={`${styles.allLink} label-mono`}>
              All work ({String(projects.length).padStart(2, '0')}) →
            </Link>
          </header>
          <div className={styles.worksGrid}>
            {featured.map((project, i) => (
              <ProjectCard
                key={project.slug}
                project={project}
                index={i}
                image={CARD_STILLS[project.slug]}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Funders and presenters */}
      <section className={styles.support} aria-label="Funders and presenters">
        <div className={`container ${styles.supportInner}`}>
          <div className={styles.supportGroup}>
            <h2 className="label-mono">Supported by</h2>
            <LogoRow items={funders} label="Funders" />
            <p className={styles.supportNote}>
              We acknowledge the support of the{' '}
              <a
                href="https://canadacouncil.ca"
                target="_blank"
                rel="noopener noreferrer"
              >
                Canada Council for the Arts
              </a>
              .
            </p>
          </div>
          <div className={styles.supportGroup}>
            <h2 className="label-mono">Presented with</h2>
            <LogoRow items={presenters} label="Presenters" />
          </div>
        </div>
      </section>
    </>
  )
}
