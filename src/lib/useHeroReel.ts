import { useCallback, useEffect, useRef, useState } from 'react'
import cues from '@/data/hero-reel.json'
import { useAppStore } from '@/store/app'
import { useReducedMotion } from './useReducedMotion'

/** Work on screen at a given second of the reel (cue sheet from the build). */
function slugAt(time: number): string {
  for (const cue of cues) if (time < cue.until) return cue.slug
  return cues[0]!.slug
}

function prefersLessData(): boolean {
  const connection = (
    navigator as Navigator & { connection?: { saveData?: boolean } }
  ).connection
  return connection?.saveData === true
}

/**
 * Drives the home hero's background reel.
 *
 * The reel is strictly an enhancement over the hero still: it only mounts
 * once the visitor is past the intro gate, never under reduced motion or
 * Save-Data, and only reports `live` after the browser has actually started
 * playing it — so a blocked autoplay (iOS Low Power Mode) or a failed load
 * just leaves the still in place. It pauses while the hero is off screen,
 * and the visitor can pause it themselves.
 */
export function useHeroReel() {
  const reduced = useReducedMotion()
  const introDismissed = useAppStore((s) => s.introDismissed)
  const [lessData] = useState(prefersLessData)
  const enabled = introDismissed && !reduced && !lessData

  const ref = useRef<HTMLVideoElement>(null)
  const [live, setLive] = useState(false)
  const [paused, setPaused] = useState(false)
  const [slug, setSlug] = useState(cues[0]!.slug)
  const userPaused = useRef(false)
  const onScreen = useRef(true)

  useEffect(() => {
    const video = ref.current
    if (!enabled || !video) return
    // React doesn't reliably reflect `muted` as an attribute; autoplay
    // policies check the property
    video.muted = true

    const play = () => {
      if (userPaused.current || !onScreen.current) return
      video.play().catch(() => {
        /* autoplay refused — the still stays */
      })
    }

    const onPlaying = () => setLive(true)
    const onTime = () => setSlug(slugAt(video.currentTime))
    video.addEventListener('playing', onPlaying)
    video.addEventListener('timeupdate', onTime)

    // Frame-accurate cue changes where the browser offers them; timeupdate
    // (≈4 Hz) covers the rest
    let frameCallback = 0
    const onFrame: VideoFrameRequestCallback = (_now, meta) => {
      setSlug(slugAt(meta.mediaTime))
      frameCallback = video.requestVideoFrameCallback(onFrame)
    }
    if ('requestVideoFrameCallback' in video) {
      frameCallback = video.requestVideoFrameCallback(onFrame)
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        onScreen.current = entry?.isIntersecting ?? true
        if (onScreen.current) play()
        else video.pause()
      },
      { threshold: 0.05 },
    )
    observer.observe(video)

    return () => {
      observer.disconnect()
      video.removeEventListener('playing', onPlaying)
      video.removeEventListener('timeupdate', onTime)
      if (frameCallback) video.cancelVideoFrameCallback(frameCallback)
      video.pause()
    }
  }, [enabled])

  const toggle = useCallback(() => {
    const video = ref.current
    if (!video) return
    userPaused.current = !userPaused.current
    setPaused(userPaused.current)
    if (userPaused.current) video.pause()
    else void video.play().catch(() => {})
  }, [])

  return {
    ref,
    /** Mount the <video> at all */
    enabled,
    /** The reel has started playing — safe to show it and its controls */
    live: enabled && live,
    paused,
    toggle,
    /** Slug of the work currently on screen */
    slug: enabled && live ? slug : cues[0]!.slug,
  }
}
