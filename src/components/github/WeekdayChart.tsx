import type { CSSProperties } from 'react'
import { profile } from '../../content/profile'
import type { ContributionAccountKey, ContributionDay } from '../../content/types'
import { barShare, formatCount, weekdayTotals, workStopsAtWeekend } from '../../lib/contributions'
import styles from './WeekdayChart.module.css'

/** Work to the left of the weekday, side projects to the right; one account alone runs to the right. */
export function WeekdayChart({ accounts, days }: { accounts: ContributionAccountKey[]; days: ContributionDay[] }) {
  const { weekdays: copy, accounts: accountCopy } = profile.github
  const weekdays = weekdayTotals(days)
  const max = Math.max(...weekdays.flatMap((day) => accounts.map((key) => day[key])))
  const solo = accounts.length === 1
  const left: ContributionAccountKey | null = solo ? null : 'work'
  const right: ContributionAccountKey = solo ? accounts[0] : 'personal'
  const sides = left ? [left, right] : [right]
  const label = weekdays
    .map((day) => `${day.label}: ${sides.map((key) => `${formatCount(day[key])} ${key}`).join(', ')}`)
    .join('; ')

  const bar = (key: ContributionAccountKey, count: number, side: 'left' | 'right') => (
    <div className={styles.side} data-side={side}>
      <span className={styles.bar} data-account={key} style={{ '--share': barShare(count, max) } as CSSProperties} />
      <span className={styles.count}>{formatCount(count)}</span>
    </div>
  )
  const accountName = (key: ContributionAccountKey) => (
    <span data-account={key}>
      {accountCopy[key].label}
      <span className={styles.wide}> · {accountCopy[key].login}</span>
    </span>
  )

  return (
    <figure className={styles.panel} data-solo={solo}>
      <figcaption className={styles.header}>
        <p className={styles.headline}>{workStopsAtWeekend(weekdays) ? copy.weekendHeadline : copy.headline}</p>
        <p className={styles.caption}>{copy.caption}</p>
      </figcaption>
      <div className={styles.rows} role="img" aria-label={label}>
        {weekdays.map((day) => (
          <div key={day.label} className={styles.row}>
            {left && bar(left, day[left], 'left')}
            <span className={styles.day}>{day.label}</span>
            {bar(right, day[right], 'right')}
          </div>
        ))}
      </div>
      <div className={`${styles.row} ${styles.names}`}>
        {left && accountName(left)}
        <span />
        {accountName(right)}
      </div>
    </figure>
  )
}
