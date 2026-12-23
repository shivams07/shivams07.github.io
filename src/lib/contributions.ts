import type { ContributionAccountKey, ContributionDay, ContributionMode } from '../content/types'

/*
 * Pure helpers for the GitHub section. Dates are read in UTC and formatted from fixed names, never
 * the runtime's locale or clock, so the pre-rendered markup matches the browser's first render.
 */

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONDAY_FIRST = [1, 2, 3, 4, 5, 6, 0]
const MONTH_BUCKETS = 13

export type CellLevel = 0 | 1 | 2 | 3 | 4

/** The lowest count of levels 1 to 4. */
const LEVEL_FLOORS: Record<ContributionAccountKey, [number, number, number, number]> = {
  personal: [1, 4, 13, 36],
  work: [1, 3, 6, 20],
}

export function formatCount(count: number): string {
  return count.toLocaleString('en-US')
}

/**
 * A bar's length as a fraction of the longest, for CSS. Rounded: a long run of decimals in the
 * markup could look like a phone number to scripts/check-dist.mjs.
 */
export function barShare(count: number, max: number): number {
  return max === 0 ? 0 : Number((count / max).toFixed(4))
}

export function monthName(date: string): string {
  return MONTHS[new Date(date).getUTCMonth()]
}

/** "Dec 22" */
export function formatDay(date: string): string {
  return `${monthName(date)} ${dayOfMonth(date)}`
}

/** "23 Dec 2026" */
export function formatDate(date: string): string {
  return `${dayOfMonth(date)} ${monthName(date)} ${new Date(date).getUTCFullYear()}`
}

export function dayOfMonth(date: string): number {
  return new Date(date).getUTCDate()
}

export function countOn(day: ContributionDay, mode: ContributionMode): number {
  return mode === 'both' ? (day.personal ?? 0) + (day.work ?? 0) : (day[mode] ?? 0)
}

export function total(days: ContributionDay[], mode: ContributionMode): number {
  return days.reduce((sum, day) => sum + countOn(day, mode), 0)
}

/** Most days in a row with at least one contribution. */
export function longestStreak(days: ContributionDay[], mode: ContributionMode): number {
  let run = 0
  let longest = 0
  for (const day of days) {
    run = countOn(day, mode) > 0 ? run + 1 : 0
    longest = Math.max(longest, run)
  }
  return longest
}

/** "A 12-day streak", "An 18-day streak". */
export function streakPhrase(length: number): string {
  const vowelSound = length === 11 || length === 18 || String(length).startsWith('8')
  return `${vowelSound ? 'An' : 'A'} ${length}-day streak`
}

/** The days grouped by calendar month, oldest first. */
export function daysByMonth(days: ContributionDay[]): { month: string; label: string; days: ContributionDay[] }[] {
  const months: { month: string; label: string; days: ContributionDay[] }[] = []
  for (const day of days) {
    const month = day.date.slice(0, 7)
    const current = months.at(-1)
    if (current?.month === month) current.days.push(day)
    else months.push({ month, label: monthName(day.date), days: [day] })
  }
  return months
}

export interface MonthTotal {
  month: string
  label: string
  count: number
}

/**
 * The last 13 months. A window that starts in the closing days of a month touches a 14th, whose
 * few days are left out here.
 */
export function monthlyTotals(days: ContributionDay[], account: ContributionAccountKey): MonthTotal[] {
  return daysByMonth(days)
    .slice(-MONTH_BUCKETS)
    .map(({ month, label, days: monthDays }) => ({ month, label, count: total(monthDays, account) }))
}

/** The first of the highest months. */
export function busiestMonth(days: ContributionDay[], account: ContributionAccountKey): MonthTotal {
  return monthlyTotals(days, account).reduce((best, month) => (month.count > best.count ? month : best))
}

/** The first of the highest days. */
export function busiestDay(days: ContributionDay[], account: ContributionAccountKey): { date: string; count: number } {
  const best = days.reduce((top, day) => (countOn(day, account) > countOn(top, account) ? day : top))
  return { date: best.date, count: countOn(best, account) }
}

/** "214 of 368" */
export function activeDays(days: ContributionDay[], account: ContributionAccountKey): string {
  return `${days.filter((day) => countOn(day, account) > 0).length} of ${days.length}`
}

export interface WeekdayTotal {
  label: string
  personal: number
  work: number
}

/** Monday to Sunday. */
export function weekdayTotals(days: ContributionDay[]): WeekdayTotal[] {
  return MONDAY_FIRST.map((weekday) => {
    const matching = days.filter((day) => new Date(day.date).getUTCDay() === weekday)
    return { label: WEEKDAYS[weekday], personal: total(matching, 'personal'), work: total(matching, 'work') }
  })
}

/** Whether work all but stops on Saturday and Sunday while side projects lean into them. */
export function workStopsAtWeekend(weekdays: WeekdayTotal[]): boolean {
  const weekendShare = (account: ContributionAccountKey) => {
    const all = weekdays.reduce((sum, day) => sum + day[account], 0)
    return all === 0 ? null : (weekdays[5][account] + weekdays[6][account]) / all
  }
  const work = weekendShare('work')
  const personal = weekendShare('personal')
  return work !== null && personal !== null && work < 0.15 && personal > work
}

/** 0 for an empty day, then 1 to 4 on the account's own scale. */
export function cellLevel(account: ContributionAccountKey, count: number): CellLevel {
  return LEVEL_FLOORS[account].filter((floor) => count >= floor).length as CellLevel
}
