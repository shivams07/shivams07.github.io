import { profile } from '../../content/profile'
import type { ContributionDay, ContributionMode, GithubContributions } from '../../content/types'
import {
  cellLevel,
  countOn,
  dayOfMonth,
  daysByMonth,
  formatCount,
  formatDate,
  formatDay,
  monthName,
  total,
} from '../../lib/contributions'
import styles from './ContributionCalendar.module.css'

const LEVELS = [0, 1, 2, 3, 4] as const

/** The data attributes that colour a cell: a level per account that is shown and has a count. */
function cellFill(day: ContributionDay, mode: ContributionMode) {
  const personal = mode === 'work' ? 0 : cellLevel('personal', countOn(day, 'personal'))
  const work = mode === 'personal' ? 0 : cellLevel('work', countOn(day, 'work'))
  return { 'data-personal': personal || undefined, 'data-work': work || undefined }
}

/**
 * One square a day: weeks as columns on tablet and desktop, months as rows on phones. Both are in
 * the markup and CSS shows one, so the pre-rendered page suits every screen.
 */
export function ContributionCalendar({ data, mode }: { data: GithubContributions; mode: ContributionMode }) {
  const { days, range, generatedAt } = data
  const accounts = data.accounts.map((account) => account.key)
  const copy = profile.github.accounts
  const scale = accounts.includes('personal') ? 'personal' : 'work'

  const kind = mode === 'both' ? '' : `${mode} `
  const span = `${formatDay(range.from)}, ${range.from.slice(0, 4)} to ${formatDay(range.to)}, ${range.to.slice(0, 4)}`
  const label = `${formatCount(total(days, mode))} ${kind}contributions from ${span}`
  const tooltip = (day: ContributionDay) =>
    `${formatDay(day.date)}: ${accounts.map((key) => `${countOn(day, key)} ${key}`).join(', ')}`

  return (
    <figure className={styles.panel}>
      <div className={styles.weeks}>
        <div className={styles.monthLabels} aria-hidden="true">
          {days.map(
            (day, index) =>
              dayOfMonth(day.date) === 1 && (
                <span key={day.date} style={{ gridColumn: Math.floor(index / 7) + 1 }}>
                  {monthName(day.date)}
                </span>
              ),
          )}
        </div>
        <div className={styles.dayLabels} aria-hidden="true">
          <span>Mon</span>
          <span>Wed</span>
          <span>Fri</span>
        </div>
        <div className={styles.weekGrid} role="img" aria-label={label}>
          {days.map((day) => (
            <span key={day.date} className={styles.cell} title={tooltip(day)} {...cellFill(day, mode)} />
          ))}
        </div>
      </div>

      <div className={styles.months}>
        <p className={styles.monthsCaption}>Each row is a month, each square a day</p>
        <div className={styles.monthRows} role="img" aria-label={label}>
          {daysByMonth(days).map((month) => (
            <div key={month.month} className={styles.monthRow}>
              <span className={styles.monthName}>{month.label}</span>
              {month.days.map((day) => (
                <span
                  key={day.date}
                  className={styles.cell}
                  style={{ gridColumn: dayOfMonth(day.date) + 1 }}
                  {...cellFill(day, mode)}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      <figcaption className={styles.caption}>
        <span className={styles.legend}>
          {accounts.map((key) => (
            <span key={key} className={styles.legendItem}>
              <span className={styles.swatch} data-swatch={key} />
              <span>
                {copy[key].label}
                <span className={styles.wide}> · {copy[key].login}</span>
              </span>
            </span>
          ))}
          {accounts.length > 1 && (
            <span className={styles.legendItem}>
              <span className={styles.swatch} data-swatch="both" />
              <span>
                Both<span className={styles.wide}> on one day</span>
              </span>
            </span>
          )}
        </span>
        <span className={styles.scale}>
          Less
          {LEVELS.map((level) => (
            <span key={level} className={styles.cell} {...{ [`data-${scale}`]: level || undefined }} />
          ))}
          More
        </span>
        <span>Updated {formatDate(generatedAt)}</span>
      </figcaption>
    </figure>
  )
}
