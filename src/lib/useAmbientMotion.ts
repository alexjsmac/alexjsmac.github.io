import { useState } from 'react'
import { useAppStore } from '@/store/app'
import { useReducedMotion } from './useReducedMotion'

function prefersLessData(): boolean {
  const connection = (
    navigator as Navigator & { connection?: { saveData?: boolean } }
  ).connection
  return connection?.saveData === true
}

/**
 * Whether decorative autoplaying video (the hero reel, card loops) may run:
 * only once the visitor is past the intro gate, and never under reduced
 * motion or Save-Data. Every such video sits over a still, so "no" simply
 * leaves the still in place.
 */
export function useAmbientMotion(): boolean {
  const reduced = useReducedMotion()
  const introDismissed = useAppStore((s) => s.introDismissed)
  const [lessData] = useState(prefersLessData)
  return introDismissed && !reduced && !lessData
}
