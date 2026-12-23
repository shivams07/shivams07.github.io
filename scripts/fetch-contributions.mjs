import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

/**
 * Writes the per-day contribution counts behind the home page's GitHub section, for the site
 * bundle and for publishing beside it. The published copy is what a later build falls back to
 * when GitHub does not answer. Only dates and counts are written.
 *
 * Always exits 0: without data the site builds and simply leaves the section out.
 */

const LOGINS = { personal: 'shivams07', work: 'shivam-singh-CT' }
const PUBLISHED_URL = 'https://singhshivam.in/github-contributions.json'
const OUTPUTS = ['../src/content/github-contributions.json', '../public/github-contributions.json']
const TIMEOUT_MS = 15_000
const DAY_MS = 86_400_000

/** @param {string} message */
function log(message) {
  console.log(`contributions: ${message}`)
}

/** @param {unknown} error */
function reason(error) {
  return error instanceof Error ? error.message : String(error)
}

/** @param {string} text */
function writeOutputs(text) {
  for (const output of OUTPUTS) {
    const path = fileURLToPath(new URL(output, import.meta.url))
    mkdirSync(dirname(path), { recursive: true })
    writeFileSync(path, text)
  }
}

/** Today in UTC, back to the Sunday on or before 364 days ago, so the calendar has 53 columns. */
function contributionRange() {
  const to = new Date(new Date().toISOString().slice(0, 10))
  const from = new Date(to.getTime() - 364 * DAY_MS)
  from.setUTCDate(from.getUTCDate() - from.getUTCDay())
  return { from: from.toISOString().slice(0, 10), to: to.toISOString().slice(0, 10) }
}

/**
 * @param {string} token
 * @param {{ from: string, to: string }} range
 */
async function fetchLive(token, range) {
  const keys = Object.keys(LOGINS)
  const users = Object.entries(LOGINS).map(([key, login]) => `${key}: user(login: ${JSON.stringify(login)}) { ...Counts }`)
  const query = `query ($from: DateTime!, $to: DateTime!) { ${users.join(' ')} }
    fragment Counts on User {
      contributionsCollection(from: $from, to: $to) {
        restrictedContributionsCount
        contributionCalendar { totalContributions weeks { contributionDays { date contributionCount } } }
      }
    }`
  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json', 'user-agent': 'contributions-build' },
    body: JSON.stringify({ query, variables: { from: `${range.from}T00:00:00Z`, to: `${range.to}T23:59:59Z` } }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
  if (!response.ok) throw new Error(`GitHub answered HTTP ${response.status}`)
  const { data, errors } = await response.json()
  if (errors?.length) throw new Error(`GitHub returned errors: ${errors.map((error) => error.message).join('; ')}`)
  const missing = keys.filter((key) => !data?.[key])
  if (missing.length > 0) throw new Error(`no GitHub user for: ${missing.map((key) => LOGINS[key]).join(', ')}`)

  /** @type {Map<string, Record<string, string | number>>} */
  const days = new Map()
  for (let time = Date.parse(range.from); time <= Date.parse(range.to); time += DAY_MS) {
    const date = new Date(time).toISOString().slice(0, 10)
    days.set(date, { date, ...Object.fromEntries(keys.map((key) => [key, 0])) })
  }
  const accounts = keys.map((key) => {
    const { restrictedContributionsCount: restricted, contributionCalendar: calendar } = data[key].contributionsCollection
    let total = 0
    for (const { date, contributionCount } of calendar.weeks.flatMap((week) => week.contributionDays)) {
      const day = days.get(date)
      if (!day) continue
      day[key] = contributionCount
      total += contributionCount
    }
    log(`${key} (${LOGINS[key]}): ${total} contributions, ${restricted} restricted`)
    if (key === 'work' && restricted === 0) {
      log('hint: no private work contributions. Turn on "Include private contributions on my profile" for that account.')
    }
    return { key, login: LOGINS[key], total }
  })
  return { version: 1, generatedAt: new Date().toISOString(), range, accounts, days: [...days.values()] }
}

async function reusePublished() {
  const response = await fetch(PUBLISHED_URL, { signal: AbortSignal.timeout(TIMEOUT_MS) })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  const text = await response.text()
  const { version, accounts, generatedAt } = JSON.parse(text)
  if (version !== 1) throw new Error(`unexpected version ${version}`)
  writeOutputs(text)
  for (const { key, login, total } of accounts ?? []) log(`${key} (${login}): ${total} contributions`)
  log(`reused the published copy from ${generatedAt}`)
}

/** @param {string} name */
function useFixture(name) {
  if (name === 'empty') {
    log('fixture "empty": nothing written')
    return
  }
  writeOutputs(readFileSync(new URL(`./fixtures/contributions-${name}.json`, import.meta.url), 'utf8'))
  log(`fixture "${name}" written (made-up numbers)`)
}

async function main() {
  const fixture = process.env.CONTRIB_FIXTURE
  if (fixture) {
    useFixture(fixture)
    return
  }
  try {
    const token = process.env.GH_CONTRIB_TOKEN
    if (!token) throw new Error('GH_CONTRIB_TOKEN is not set')
    writeOutputs(`${JSON.stringify(await fetchLive(token, contributionRange()))}\n`)
    log('live data written')
  } catch (error) {
    log(`no live data: ${reason(error)}`)
    try {
      await reusePublished()
    } catch (fallbackError) {
      log(`no published copy to reuse: ${reason(fallbackError)}. Nothing written.`)
    }
  }
}

try {
  await main()
} catch (error) {
  log(`${reason(error)}. Nothing written.`)
}
