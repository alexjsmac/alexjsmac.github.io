import type { CSSProperties } from 'react'
import type { Supporter } from '@/data/supporters'
import styles from './LogoRow.module.css'

// Optical balance: size each mark to roughly the same visual area rather
// than the same height, so a stacked square logo isn't dwarfed by a long
// horizontal wordmark. Clamped so neither extreme gets silly.
const AREA = 4400
function markHeight(width: number, height: number, scale = 1): number {
  const balanced = Math.sqrt(AREA / (width / height))
  return Math.round(scale * Math.min(56, Math.max(28, balanced)))
}

/**
 * A row of organisation marks. Each entry shows its logo when there is a
 * file for it and falls back to its name in type otherwise.
 */
export function LogoRow({
  items,
  label,
}: {
  items: Supporter[]
  label: string
}) {
  return (
    <ul className={styles.row} aria-label={label}>
      {items.map(({ name, logo, scale }) => (
        <li key={name}>
          {logo ? (
            <img
              className={styles.mark}
              src={logo.src}
              alt={name}
              width={logo.width}
              height={logo.height}
              loading="lazy"
              decoding="async"
              style={
                {
                  '--h': `${markHeight(logo.width, logo.height, scale)}px`,
                } as CSSProperties
              }
            />
          ) : (
            <span className={styles.name}>{name}</span>
          )}
        </li>
      ))}
    </ul>
  )
}
