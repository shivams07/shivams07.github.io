import { Footer } from '../components/Footer'
import { PageHeader } from '../components/PageHeader'
import { PillLink } from '../components/PillLink'
import pages from '../content/pages.json'
import { profile } from '../content/profile'
import { usePageMeta } from '../hooks/usePageMeta'
import styles from './NotFound.module.css'

export function NotFound() {
  usePageMeta(pages.notFound.title, pages.notFound.description)
  const { heading, message, homeLabel } = profile.notFound
  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <PageHeader variant="notFound" title={heading} subtitle={message} />
        <div className={`container ${styles.actions}`}>
          <PillLink to="/" variant="solid">
            {homeLabel}
          </PillLink>
        </div>
      </main>
      <Footer />
    </div>
  )
}
