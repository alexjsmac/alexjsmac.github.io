import { useEffect, useRef, useState } from 'react'
import { Link } from 'wouter'
import type { Project, ProjectImage } from '@/data/projects'
import { useAmbientMotion } from '@/lib/useAmbientMotion'
import { Picture } from './Picture'
import styles from './ProjectCard.module.css'

/** A card moves for about this long each time, then rests on its still */
const RUN_SECONDS = 5

/**
 * The card's short loop, over its still. It plays for a few seconds when
 * the card scrolls into view and again on hover or focus — a glimpse of
 * the work moving, never a wall of perpetual motion. Hidden until it is
 * actually playing, so the still is the fallback.
 */
function CardLoop({ src }: { src: string }) {
  const allowed = useAmbientMotion()
  const ref = useRef<HTMLVideoElement>(null)
  const [live, setLive] = useState(false)

  useEffect(() => {
    const video = ref.current
    if (!allowed || !video) return
    video.muted = true
    const card = video.closest('a')
    let played = 0

    const play = () => {
      video.play().catch(() => {
        /* autoplay refused — the still stays */
      })
    }
    const start = () => {
      if (!video.paused) return
      played = 0
      play()
    }
    // Loops are boomerangs, so every pass ends back on its first frame
    const onEnded = () => {
      played += video.duration
      if (played < RUN_SECONDS - 0.5) play()
    }
    const onPlaying = () => setLive(true)

    video.addEventListener('ended', onEnded)
    video.addEventListener('playing', onPlaying)
    card?.addEventListener('pointerenter', start)
    card?.addEventListener('focus', start)

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) start()
        else video.pause()
      },
      { threshold: 0.6 },
    )
    observer.observe(video)

    return () => {
      observer.disconnect()
      video.removeEventListener('ended', onEnded)
      video.removeEventListener('playing', onPlaying)
      card?.removeEventListener('pointerenter', start)
      card?.removeEventListener('focus', start)
      video.pause()
    }
  }, [allowed])

  if (!allowed) return null
  return (
    <video
      ref={ref}
      className={styles.loop}
      data-live={live ? '' : undefined}
      src={src}
      muted
      playsInline
      preload="none"
      tabIndex={-1}
      aria-hidden="true"
    />
  )
}

interface ProjectCardProps {
  project: Project
  index: number
  /** Override the card image (so no image repeats within a page) */
  image?: ProjectImage
}

/** Editorial work card for the home page's Selected Works. */
export function ProjectCard({ project, index, image }: ProjectCardProps) {
  return (
    <Link
      href={`/work/${project.slug}`}
      className={styles.card}
      data-cursor="view"
      data-st
    >
      <span className={styles.media}>
        <span className={styles.parallax} data-parallax>
          <Picture
            image={image ?? project.thumb}
            className={styles.image}
          />
          {project.loop && <CardLoop src={project.loop} />}
        </span>
      </span>
      <span className={styles.meta}>
        <span className={`${styles.index} label-mono`}>
          {String(index + 1).padStart(2, '0')}
        </span>
        <span className={styles.title}>{project.title}</span>
        <span className={`${styles.medium} label-mono`}>
          {project.medium} · {project.year}
        </span>
      </span>
    </Link>
  )
}
