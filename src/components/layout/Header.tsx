import { Link, useLocation } from 'wouter'
import { Magnetic } from '@/components/ui/MagneticLink'
import { profile } from '@/data/profile'
import { SoundToggle } from './SoundToggle'
import styles from './Header.module.css'

const NAV = [
  { href: '/work', label: 'Work' },
  { href: '/sunntack', label: 'Sunntack' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
]

export function Header() {
  const [location] = useLocation()

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link href="/" className={styles.wordmark} aria-label="Alex MacLean — home">
          Alex MacLean
        </Link>
        <nav aria-label="Main" className={styles.nav}>
          {NAV.map((item, i) => (
            <Link
              key={item.href}
              href={item.href}
              className={styles.navLink}
              aria-current={
                location.startsWith(item.href) ? 'page' : undefined
              }
            >
              <Magnetic>
                <span className={styles.navIndex}>0{i + 1}</span>{' '}
                {item.label}
              </Magnetic>
            </Link>
          ))}
          {/* The studio is a first-class destination, not a footnote */}
          <a
            href={profile.bluheron.url}
            target="_blank"
            rel="noreferrer"
            className={styles.navLink}
            aria-label={`Studio — ${profile.bluheron.name} (opens in a new tab)`}
          >
            <Magnetic>
              <span className={styles.navIndex}>0{NAV.length + 1}</span>{' '}
              Studio{' '}
              <span className={styles.navExternal} aria-hidden="true">
                ↗
              </span>
            </Magnetic>
          </a>
          <SoundToggle />
        </nav>
      </div>
    </header>
  )
}
