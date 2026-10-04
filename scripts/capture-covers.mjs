import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const PUBLIC = fileURLToPath(new URL('../public/', import.meta.url))

// Project covers are browser captures shown inside a CSS browser mock. Each one is captured once at
// 1616 px wide (1600 x 1000 CSS px at a 1.01 scale factor) and resized with macOS `sips` to the two
// widths the `srcset` offers, so the large file is not an upscale: covers/<name>-808.jpg and -1616.jpg.
const COVER_VIEWPORT = { width: 1600, height: 1000 }
const COVER_SCALE = 1.01
const COVER_WIDTHS = [808, 1616]
const JPEG_QUALITY = '82'

const TARGETS = {
  'estate-ease': { url: 'https://www.estateeaseusa.com', ready: 'h1', widths: COVER_WIDTHS },
  'crafx-studio': { url: 'https://crafx-studio-app.vercel.app', ready: 'h1', widths: COVER_WIDTHS },
  og: {
    url: 'http://localhost:4173/',
    file: 'og-image.jpg',
    viewport: { width: 1200, height: 630 },
    // The card is the hero on its own: no floating dock, no top bar.
    hide: 'nav[aria-label="Primary"], header',
  },
}

const names = process.argv.slice(2)
const selected = names.length > 0 ? names : ['estate-ease', 'crafx-studio']
mkdirSync(`${PUBLIC}covers`, { recursive: true })
const scratch = mkdtempSync(join(tmpdir(), 'covers-'))

/** Writes `source` (a PNG) to `destination` as a JPEG `width` px wide. */
function resize(source, width, destination) {
  execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', JPEG_QUALITY, '--resampleWidth', String(width), source, '--out', destination], {
    stdio: 'ignore',
  })
}

const browser = await chromium.launch({ channel: 'chrome' })
try {
  for (const name of selected) {
    const target = TARGETS[name]
    if (!target) throw new Error(`Unknown target "${name}". Use: ${Object.keys(TARGETS).join(', ')}`)
    const page = await browser.newPage({
      viewport: target.viewport ?? COVER_VIEWPORT,
      deviceScaleFactor: target.widths ? COVER_SCALE : 1,
      reducedMotion: 'reduce',
    })
    await page.goto(target.url, { waitUntil: 'networkidle', timeout: 60_000 })
    if (target.ready) await page.locator(target.ready).first().waitFor({ state: 'visible', timeout: 30_000 })
    if (target.hide) await page.addStyleTag({ content: `${target.hide} { display: none !important; }` })
    await page.waitForTimeout(3000)
    if (target.widths) {
      const raw = join(scratch, `${name}.png`)
      await page.screenshot({ path: raw, type: 'png' })
      for (const width of target.widths) {
        resize(raw, width, `${PUBLIC}covers/${name}-${width}.jpg`)
        console.log(`saved public/covers/${name}-${width}.jpg`)
      }
    } else {
      await page.screenshot({ path: `${PUBLIC}${target.file}`, type: 'jpeg', quality: 82 })
      console.log(`saved public/${target.file}`)
    }
    await page.close()
  }
} finally {
  await browser.close()
  rmSync(scratch, { recursive: true, force: true })
}
