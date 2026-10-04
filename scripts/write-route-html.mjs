import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

// Server build of src/entry-server.tsx (`vite build --ssr`, see the build script in package.json).
const { render } = await import(new URL('../dist-ssr/entry-server.js', import.meta.url).href)

const ORIGIN = 'https://singhshivam.in'

const dist = fileURLToPath(new URL('../dist/', import.meta.url))
const pages = JSON.parse(readFileSync(new URL('../src/content/pages.json', import.meta.url), 'utf8'))

/**
 * @param {string} value
 * @returns {string}
 */
function escapeAttr(value) {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

/**
 * @param {string} value
 * @returns {string}
 */
function escapeText(value) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

/**
 * Replaces the first match of `pattern`, or exits when the tag is missing.
 * @param {string} html
 * @param {RegExp} pattern
 * @param {string} replacement
 * @param {string} label
 * @returns {string}
 */
function replaceTag(html, pattern, replacement, label) {
  if (!pattern.test(html)) {
    console.error(`write-route-html: ${label} not found in dist/index.html`)
    process.exit(1)
  }
  return html.replace(pattern, () => replacement)
}

/**
 * Rewrites the head for `page` and fills `#root` with the page pre-rendered at `page.path`.
 * `data-prerendered` tells main.tsx which path the markup belongs to, so it only hydrates there.
 * A `noindex` page (the 404) gets a robots meta and no canonical link.
 * @param {string} source
 * @param {{ path: string, title: string, description: string, themeColor: string, noindex?: boolean }} page
 * @returns {Promise<string>}
 */
async function renderRoute(source, page) {
  const url = ORIGIN + page.path
  const title = escapeAttr(page.title)
  const description = escapeAttr(page.description)
  let html = source
  html = replaceTag(html, /<title>[^<]*<\/title>/, `<title>${escapeText(page.title)}</title>`, '<title>')
  html = replaceTag(
    html,
    /<meta name="description" content="[^"]*"\s*\/?>/,
    `<meta name="description" content="${description}" />`,
    'meta description',
  )
  html = replaceTag(
    html,
    /<meta property="og:title" content="[^"]*"\s*\/?>/,
    `<meta property="og:title" content="${title}" />`,
    'og:title',
  )
  html = replaceTag(
    html,
    /<meta property="og:description" content="[^"]*"\s*\/?>/,
    `<meta property="og:description" content="${description}" />`,
    'og:description',
  )
  html = replaceTag(
    html,
    /<meta name="twitter:title" content="[^"]*"\s*\/?>/,
    `<meta name="twitter:title" content="${title}" />`,
    'twitter:title',
  )
  html = replaceTag(
    html,
    /<meta name="twitter:description" content="[^"]*"\s*\/?>/,
    `<meta name="twitter:description" content="${description}" />`,
    'twitter:description',
  )
  html = replaceTag(
    html,
    /<meta property="og:url" content="[^"]*"\s*\/?>/,
    `<meta property="og:url" content="${escapeAttr(url)}" />`,
    'og:url',
  )
  html = replaceTag(
    html,
    /<meta name="theme-color" content="[^"]*"\s*\/?>/,
    `<meta name="theme-color" content="${escapeAttr(page.themeColor)}" />`,
    'theme-color',
  )
  html = html.replace(/\s*<link rel="canonical"[^>]*>/g, '')
  const headEnd = page.noindex
    ? '  <meta name="robots" content="noindex" />\n  </head>'
    : `  <link rel="canonical" href="${escapeAttr(url)}" />\n  </head>`
  html = replaceTag(html, /<\/head>/, headEnd, '</head>')
  // Last, so none of the head patterns above can match inside the page markup.
  const markup = await render(page.path)
  return replaceTag(
    html,
    /<div id="root"><\/div>/,
    `<div id="root" data-prerendered="${escapeAttr(page.path)}">${markup}</div>`,
    '<div id="root">',
  )
}

async function main() {
  const source = readFileSync(`${dist}index.html`, 'utf8')
  const home = await renderRoute(source, pages.home)
  writeFileSync(`${dist}index.html`, home)
  writeFileSync(`${dist}skills.html`, await renderRoute(source, pages.skills))
  writeFileSync(`${dist}projects.html`, await renderRoute(source, pages.projects))
  // GitHub Pages serves 404.html for unknown paths; it carries its own title and description.
  writeFileSync(`${dist}404.html`, await renderRoute(source, pages.notFound))
  console.log('Pre-rendered route HTML: index.html, skills.html, projects.html, 404.html')
}

await main()
