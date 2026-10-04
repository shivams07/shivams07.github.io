import { profile } from '../content/profile'
import { UiIcon } from './icons'
import styles from './Footer.module.css'

function backToTop() {
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
  document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true })
}

export function Footer() {
  const { contact, cv, footerTagline, name } = profile
  return (
    <footer className={styles.footer} data-tone="dark">
      <div className="container">
        <div className={styles.inner}>
          <div className={styles.meta}>
            <p className={styles.kicker}>{footerTagline}</p>
            <ul className={styles.links}>
              <li>
                <a href={`mailto:${contact.email}`}>Email</a>
              </li>
              <li>
                <a href={contact.github.href} target="_blank" rel="noreferrer">
                  GitHub
                </a>
              </li>
              <li>
                <a href={contact.linkedin.href} target="_blank" rel="noreferrer">
                  LinkedIn
                </a>
              </li>
              <li>
                <a href={cv.href} download={cv.fileName}>
                  Download CV<span className="visually-hidden"> ({cv.meta})</span>
                </a>
              </li>
            </ul>
            <button type="button" className={styles.toTop} onClick={backToTop} aria-label="Back to top">
              <UiIcon name="arrow-up" />
            </button>
          </div>
          <p className={styles.wordmark} aria-hidden="true">
            {name.split(' ').map((word, index) => (
              <span key={word} className={styles.word}>
                {index > 0 && ' '}
                {word}
              </span>
            ))}
          </p>
          <p className={styles.legal}>
            © {new Date().getFullYear()} {name}
          </p>
        </div>
      </div>
    </footer>
  )
}
