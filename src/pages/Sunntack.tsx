import { useState } from 'react'
import { Link } from 'wouter'
import { Meta } from '@/components/ui/Meta'
import { VideoEmbed } from '@/components/ui/VideoEmbed'
import { BandcampEmbed } from '@/components/ui/BandcampEmbed'
import { Magnetic } from '@/components/ui/MagneticLink'
import { bySlug } from '@/data/projects'
import { sunntack, type Show } from '@/data/sunntack'
import { useMagnetic } from '@/lib/useMagnetic'
import seo from '@/data/seo.json'
import styles from './Sunntack.module.css'

function CopyButton({ text, label }: { text: string; label: string }) {
  const [state, setState] = useState<'idle' | 'ok' | 'fail'>('idle')
  // Clipboard API needs a secure context; hide a dead control otherwise
  if (typeof navigator === 'undefined' || !navigator.clipboard) return null
  return (
    <button
      type="button"
      className={`${styles.copy} label-mono`}
      onClick={() => {
        navigator.clipboard
          .writeText(text)
          .then(() => setState('ok'))
          .catch(() => setState('fail'))
          .finally(() => setTimeout(() => setState('idle'), 2000))
      }}
    >
      {state === 'ok' ? 'Copied ✓' : state === 'fail' ? 'Copy failed' : label}
    </button>
  )
}

function ShowRow({ show }: { show: Show }) {
  return (
    <li className={styles.show} data-st>
      <span className={`${styles.showDate} label-mono`}>{show.date}</span>
      <span className={styles.showBody}>
        {show.href ? (
          <a
            href={show.href}
            target="_blank"
            rel="noreferrer"
            className={styles.showLink}
          >
            <span className={styles.showTitle}>{show.title}</span>
            <span className={`${styles.showArrow} label-mono`} aria-hidden="true">
              ↗
            </span>
          </a>
        ) : (
          <span className={styles.showTitle}>{show.title}</span>
        )}
        <span className={`${styles.showVenue} label-mono`}>
          {show.venue}
          {show.note ? ` · ${show.note}` : ''}
        </span>
      </span>
    </li>
  )
}

export default function Sunntack() {
  const currentWork = bySlug[sunntack.currentSet.workSlug]
  const coverRef = useMagnetic<HTMLAnchorElement>(0.18, 10)

  return (
    <>
      <Meta path="/sunntack" {...seo['/sunntack']} />
      <article className={styles.page}>
        <div className="container">
          {/* Identity */}
          <header className={styles.header}>
            <p className="label-mono" data-reveal>
              Live A/V · Electronic press kit
            </p>
            <h1 className="display-hero">
              Sunn<em className="display-italic">tack</em>
            </h1>
            <p className={`${styles.oneLiner} body-lg measure`} data-reveal>
              {sunntack.oneLiner}
            </p>
            <p className={`${styles.locationLine} label-mono`} data-reveal>
              {sunntack.location}
            </p>
          </header>

          {/* Album callout — the record leads with its artwork */}
          <div className={styles.album} data-st>
            <a
              ref={coverRef}
              href="/small-vibrations/"
              className={styles.albumCover}
              aria-label="Small Vibrations — experience the visual album"
            >
              <img
                src={sunntack.album.cover.src}
                width={sunntack.album.cover.width}
                height={sunntack.album.cover.height}
                alt={sunntack.album.cover.alt}
                loading="lazy"
                decoding="async"
              />
            </a>
            <div className={styles.albumBody}>
              <span className="label-mono">{sunntack.album.label}</span>
              <span className={`${styles.albumTitle} display-lg`}>
                <em className="display-italic">{sunntack.album.title}</em>
              </span>
              <span className={styles.albumDescription}>
                {sunntack.album.description}
              </span>
              <span className={`${styles.albumDetail} label-mono`}>
                {sunntack.album.detail}
              </span>
              <span className={styles.albumActions}>
                {sunntack.album.actions.map((action) => {
                  // Root-relative hrefs stay on this domain, so they open in the
                  // same tab and take the → affordance instead of ↗.
                  const offsite = !action.href.startsWith('/')
                  const target = offsite
                    ? ({ target: '_blank', rel: 'noreferrer' } as const)
                    : {}
                  return action.style === 'link' ? (
                    <a
                      key={action.label}
                      href={action.href}
                      {...target}
                      className={`${styles.inlineLink} label-mono`}
                    >
                      {action.label} {offsite ? '↗' : '→'}
                    </a>
                  ) : (
                    <Magnetic key={action.label}>
                      <a
                        href={action.href}
                        {...target}
                        className={`${styles.pill} ${
                          action.style === 'primary' ? styles.pillSolid : ''
                        } label-mono`}
                      >
                        {action.label} {offsite ? '↗' : '→'}
                      </a>
                    </Magnetic>
                  )
                })}
              </span>
              <span className={styles.albumFunders}>
                <span className={`${styles.albumSupport} label-mono`}>
                  {sunntack.album.support}
                </span>
                <span className={styles.funderLogos}>
                  {sunntack.album.logos.map((l) => (
                    <img
                      key={l.alt}
                      src={l.src}
                      width={l.width}
                      height={l.height}
                      alt={l.alt}
                      loading="lazy"
                      decoding="async"
                    />
                  ))}
                </span>
              </span>
            </div>
          </div>

          {/* Listen — newest release leads */}
          <section className={styles.section} aria-labelledby="epk-listen">
            <h2 id="epk-listen" className="label-mono" data-st>
              Listen
            </h2>
            <div className={styles.listen} data-st>
              {sunntack.listen.map((item) => (
                <BandcampEmbed
                  key={item.id}
                  id={item.id}
                  kind={item.kind}
                  title={item.title}
                  meta={item.meta}
                />
              ))}
              <a
                href={sunntack.bandcampUrl}
                target="_blank"
                rel="noreferrer"
                className={`${styles.inlineLink} label-mono`}
              >
                Sunntack on Bandcamp ↗
              </a>
            </div>
          </section>

          {/* Watch */}
          <section className={styles.section} aria-labelledby="epk-watch">
            <h2 id="epk-watch" className="label-mono" data-st>
              Watch — the current set
            </h2>
            {currentWork?.video && (
              <div className={styles.video} data-st>
                <VideoEmbed
                  video={currentWork.video}
                  poster={currentWork.hero}
                  title={currentWork.title}
                />
              </div>
            )}
            <div className={styles.watchBody} data-st>
              <p className={styles.prose}>{sunntack.currentSet.description}</p>
              <div className={styles.watchLinks}>
                <Link
                  href={`/work/${sunntack.currentSet.workSlug}`}
                  className={`${styles.inlineLink} label-mono`}
                >
                  About {sunntack.currentSet.title} →
                </Link>
              </div>
            </div>
          </section>

          {/* Live — upcoming shows (when any), then history */}
          <section className={styles.section} aria-labelledby="epk-live">
            <h2 id="epk-live" className="label-mono" data-st>
              Live
            </h2>
            {sunntack.upcoming.length > 0 && (
              <>
                <p className={`${styles.groupLabel} label-mono`} data-st>
                  Upcoming
                </p>
                <ul className={styles.shows}>
                  {sunntack.upcoming.map((show) => (
                    <ShowRow key={`${show.date}-${show.title}`} show={show} />
                  ))}
                </ul>
              </>
            )}
            <p
              className={`${styles.groupLabel} ${styles.groupLabelPast} label-mono`}
              data-st
            >
              Past
            </p>
            <ul className={styles.shows}>
              {sunntack.shows.map((show) => (
                <ShowRow key={`${show.date}-${show.title}`} show={show} />
              ))}
            </ul>
          </section>

          {/* Press photos */}
          <section className={styles.section} aria-labelledby="epk-photos">
            <h2 id="epk-photos" className="label-mono" data-st>
              Press photos
            </h2>
            <p className={`${styles.sectionNote} label-mono`} data-st>
              Click any photo for the print-quality original
            </p>
            <div className={styles.photoGrid}>
              {sunntack.photos.map((p) => (
                <a
                  key={p.download}
                  href={p.download}
                  target="_blank"
                  rel="noreferrer"
                  className={styles.photoLink}
                  data-dim={p.dim ? '' : undefined}
                  data-st
                >
                  <img
                    src={p.src}
                    style={
                      p.position ? { objectPosition: p.position } : undefined
                    }
                    width={p.width}
                    height={p.height}
                    alt={p.alt}
                    loading="lazy"
                    decoding="async"
                  />
                </a>
              ))}
            </div>
          </section>

          {/* Bio */}
          <section className={styles.section} aria-labelledby="epk-bio">
            <h2 id="epk-bio" className="label-mono" data-st>
              Bio
            </h2>
            <div className={styles.bio} data-st>
              <p className={`${styles.prose} measure`}>{sunntack.bio}</p>
              <div className={styles.bioActions}>
                <CopyButton text={sunntack.bio} label="Copy bio" />
                <Link href="/about" className={`${styles.inlineLink} label-mono`}>
                  Full artist bio →
                </Link>
              </div>
            </div>
          </section>

          {/* Booking */}
          <section className={styles.section} aria-labelledby="epk-booking">
            <h2 id="epk-booking" className="label-mono" data-st>
              Booking & links
            </h2>
            <div className={styles.bookingRow} data-st>
              <Magnetic>
                <Link
                  href="/contact"
                  className={`${styles.pill} ${styles.pillSolid} label-mono`}
                >
                  Booking inquiries →
                </Link>
              </Magnetic>
              {sunntack.links.map((l) => (
                <a
                  key={l.label}
                  href={l.href}
                  target="_blank"
                  rel="noreferrer"
                  className={`${styles.inlineLink} label-mono`}
                >
                  {l.label} ↗
                </a>
              ))}
            </div>
          </section>
        </div>
      </article>
    </>
  )
}
