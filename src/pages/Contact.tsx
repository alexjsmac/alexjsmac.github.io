import { Meta } from '@/components/ui/Meta'
import { ContactForm } from '@/components/ui/ContactForm'
import { profile } from '@/data/profile'
import { depthMeters } from '@/scene/moods'
import seo from '@/data/seo.json'
import styles from './Contact.module.css'

export default function Contact() {
  return (
    <>
      <Meta path="/contact" {...seo['/contact']} />
      <section className={styles.page}>
        <div className="container">
          {/* Same number the depth gauge reads at the top of this page */}
          <p className="label-mono">
            Contact · {depthMeters('contact', 0)}m
          </p>
          <h1 className={`${styles.title} display-hero`}>
            Let’s make something{' '}
            <em className="display-italic">resonant</em>
          </h1>
          <p className={`${styles.note} body-lg measure`}>
            {profile.contactNote}
          </p>
          <p className={`${styles.availability} measure`}>
            Available for installation commissions, live A/V bookings, and
            creative-technology development — from technical art direction to
            production software.
          </p>

          <div className={styles.formWrap} data-st>
            <ContactForm />
          </div>

          <p className={`${styles.elsewhere} label-mono`} data-st>
            Or find me on
          </p>
          <ul className={styles.links} aria-label="Contact links">
            {profile.socials.map((social) => (
              <li key={social.label}>
                <a
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  className={styles.link}
                >
                  <span className={styles.linkLabel}>{social.label}</span>
                  <span className={`${styles.linkArrow} label-mono`}>↗</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  )
}
