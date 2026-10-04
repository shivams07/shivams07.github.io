import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router'
import '@fontsource/dm-sans/latin-300.css'
import '@fontsource/dm-sans/latin-400.css'
import '@fontsource/dm-sans/latin-500.css'
import '@fontsource/inter/latin-400.css'
import '@fontsource/inter/latin-500.css'
import '@fontsource/ibm-plex-mono/latin-400.css'
import './styles/fonts.css'
import './styles/tokens.css'
import './styles/global.css'
import { routes } from './routes'

/**
 * GitHub Pages also answers `/index.html` and `/skills.html` (the files themselves) and serves
 * `/skills/` from 404.html, none of which the router knows. Map them to the real routes before
 * the router reads the location, so they show the right page instead of "Page not found", and
 * hydrate when the file served is that route's own pre-render.
 */
function canonicalPath(pathname: string): string {
  if (pathname === '/index.html') return '/'
  const match = /^\/(skills|projects)(?:\.html|\/)$/.exec(pathname)
  return match ? `/${match[1]}` : pathname
}

const { pathname, search, hash } = window.location
const canonical = canonicalPath(pathname)
if (canonical !== pathname) window.history.replaceState(window.history.state, '', canonical + search + hash)

const router = createBrowserRouter(routes)
const container = document.getElementById('root')!
const app = (
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
)

// Each pre-rendered page records the path it was rendered for. GitHub Pages also serves those
// files at other URLs (404.html for every unknown path, /skills/ included; index.html at
// /index.html), where the router renders a different page, so hydrate only on an exact match
// and otherwise render from scratch (the dev server's empty #root takes this path too).
if (container.dataset.prerendered === window.location.pathname) {
  hydrateRoot(container, app)
} else {
  createRoot(container).render(app)
}
