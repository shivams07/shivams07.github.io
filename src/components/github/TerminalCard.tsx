import type { CSSProperties } from 'react'
import { profile } from '../../content/profile'
import type { ContributionAccountKey, ContributionDay } from '../../content/types'
import {
  activeDays,
  barShare,
  busiestDay,
  busiestMonth,
  formatCount,
  formatDay,
  monthlyTotals,
  total,
} from '../../lib/contributions'
import styles from './TerminalCard.module.css'

/** One account's year, set as the output of a terminal command. */
export function TerminalCard({ account, days }: { account: ContributionAccountKey; days: ContributionDay[] }) {
  const { login, href, tab } = profile.github.accounts[account]
  const count = total(days, account)
  const months = monthlyTotals(days, account)
  const topMonth = busiestMonth(days, account)
  const topDay = busiestDay(days, account)
  const axis = [months[0], months[Math.floor(months.length / 2)], months[months.length - 1]]

  return (
    <article className={styles.card} data-tone="dark" data-account={account} aria-label={`GitHub, ${login}`}>
      <div className={styles.bar}>
        <span className={styles.light} />
        <span className={styles.light} />
        <span className={styles.light} />
        <span className={styles.tab}>{tab}</span>
      </div>
      <div className={styles.body}>
        <p className={styles.command}>
          <span className={styles.prompt}>$</span> gh contributions --user <span className={styles.token}>{login}</span>
          <span className={styles.wide}>
            {' '}
            <span className={styles.token}>--last 12m</span>
          </span>
        </p>
        <div className={styles.summary}>
          <p className={styles.count}>
            <span className={styles.total}>{formatCount(count)}</span>{' '}
            <span className={styles.unit}>contributions</span>
          </p>
          <div className={styles.bars} aria-hidden="true">
            {months.map((month) => (
              <span
                key={month.month}
                data-top={count > 0 && month.month === topMonth.month}
                style={{ '--share': barShare(month.count, topMonth.count) } as CSSProperties}
              />
            ))}
          </div>
          <div className={styles.axis} aria-hidden="true">
            {axis.map((month) => (
              <span key={month.month}>{month.label}</span>
            ))}
          </div>
        </div>
        {count > 0 ? (
          <dl className={styles.log}>
            <div>
              <dt>busiest month</dt>
              <dd>
                {topMonth.label} · {formatCount(topMonth.count)}
              </dd>
            </div>
            <div>
              <dt>busiest day</dt>
              <dd>
                {formatCount(topDay.count)} on {formatDay(topDay.date)}
              </dd>
            </div>
            <div>
              <dt>active days</dt>
              <dd>{activeDays(days, account)}</dd>
            </div>
          </dl>
        ) : (
          <p className={styles.log}>&gt; no public activity in the last 12 months</p>
        )}
        <a className={styles.link} href={href} target="_blank" rel="noreferrer">
          {href.replace('https://', '')} <span aria-hidden="true">↗</span>
          <span className="visually-hidden"> (opens in a new tab)</span>
        </a>
      </div>
    </article>
  )
}
