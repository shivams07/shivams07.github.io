import { useState } from 'react'
import { githubContributions } from '../content/githubContributions'
import { profile } from '../content/profile'
import type { ContributionAccountKey, ContributionMode, GithubContributions } from '../content/types'
import { formatCount, longestStreak, streakPhrase, total } from '../lib/contributions'
import { ContributionCalendar } from './github/ContributionCalendar'
import { TerminalCard } from './github/TerminalCard'
import { WeekdayChart } from './github/WeekdayChart'
import pill from './PillLink.module.css'
import { Reveal } from './Reveal'
import styles from './GithubActivity.module.css'

const MODES: ContributionMode[] = ['both', 'personal', 'work']
const CARD_ORDER: ContributionAccountKey[] = ['work', 'personal']

/** Contribution counts fetched at build time. A build without them leaves the section out. */
export function GithubActivity() {
  return githubContributions && <Activity data={githubContributions} />
}

function Activity({ data }: { data: GithubContributions }) {
  const { days } = data
  const accounts = data.accounts.map((account) => account.key)
  const solo = accounts.length === 1 ? accounts[0] : null
  const [mode, setMode] = useState<ContributionMode>(solo ?? 'both')
  const { kicker, lead, accounts: copy } = profile.github
  const streak = longestStreak(days, mode)

  return (
    <section className={`container ${styles.activity}`} aria-labelledby="github-heading">
      <Reveal className={styles.header}>
        <div>
          <p className={styles.kicker}>{kicker}</p>
          <h2 id="github-heading" className={styles.heading}>
            <mark className={styles.mark}>{formatCount(total(days, mode))}</mark> contributions
          </h2>
          <p className={styles.lead}>
            {solo ? copy[solo].soloLead : lead}
            {streak > 0 && ` ${streakPhrase(streak)}${mode === 'both' ? ' across the two' : ''}.`}
          </p>
        </div>
        {!solo && (
          <div className={styles.toggle} role="group" aria-label="Show contributions from">
            {MODES.map((option) => (
              <button
                key={option}
                type="button"
                className={`${pill.pill} ${option === mode ? pill.solid : pill.outline}`}
                aria-pressed={option === mode}
                onClick={() => setMode(option)}
              >
                {option !== 'both' && <span className={pill.dot} data-account={option} aria-hidden="true" />}
                {option === 'both' ? 'Both' : copy[option].label}
              </button>
            ))}
          </div>
        )}
      </Reveal>
      <Reveal>
        <ContributionCalendar data={data} mode={mode} />
      </Reveal>
      <div className={styles.terminals} data-solo={solo !== null}>
        {CARD_ORDER.filter((key) => accounts.includes(key)).map((key, index) => (
          <Reveal key={key} index={index}>
            <TerminalCard account={key} days={days} />
          </Reveal>
        ))}
      </div>
      <Reveal>
        <WeekdayChart accounts={accounts} days={days} />
      </Reveal>
    </section>
  )
}
