import type { GithubContributions } from './types'

/** Empty when the build has no data file; a plain import would fail there. */
const files = import.meta.glob('./github-contributions.json', { eager: true, import: 'default' })

function validate(value: unknown): GithubContributions | null {
  const data = value as Partial<GithubContributions> | undefined
  if (data?.version !== 1) return null
  if (!Array.isArray(data.accounts) || data.accounts.length === 0) return null
  if (!Array.isArray(data.days) || data.days.length === 0) return null
  return data as GithubContributions
}

export const githubContributions = validate(files['./github-contributions.json'])
