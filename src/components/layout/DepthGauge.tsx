import { useEffect, useRef } from 'react'
import { frameBus } from '@/lib/frameBus'
import { useAppStore } from '@/store/app'
import { depthAt } from '@/scene/moods'
import styles from './DepthGauge.module.css'

const MAX_METERS = 4000

/**
 * Right-edge depth readout — the site as a scientific instrument.
 *
 * Reads depth from the route and scroll position directly rather than from
 * the scene, so it keeps working in the static tier (reduced motion, or a
 * browser where WebGL never starts). It only tracks the visitor's own
 * scroll, so it is safe under reduced motion.
 */
export function DepthGauge() {
  const value = useRef<HTMLSpanElement>(null)
  const fill = useRef<HTMLSpanElement>(null)
  const lastShown = useRef(-1)

  useEffect(() => {
    let raf = 0
    const tick = () => {
      const depth = depthAt(
        useAppStore.getState().moodKey,
        frameBus.scroll.progress,
      )
      const meters = Math.round(depth * MAX_METERS)
      if (meters !== lastShown.current) {
        lastShown.current = meters
        if (value.current) value.current.textContent = `−${meters}m`
        if (fill.current) fill.current.style.transform = `scaleY(${depth})`
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <div className={styles.gauge} aria-hidden="true">
      <span className={styles.track}>
        <span ref={fill} className={styles.fill} />
      </span>
      <span ref={value} className={styles.value}>
        −0m
      </span>
    </div>
  )
}
