import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router'
import '@fontsource/dm-sans/latin-300.css'
import '@fontsource/dm-sans/latin-400.css'
import '@fontsource/dm-sans/latin-500.css'
import '@fontsource/inter/latin-300.css'
import '@fontsource/inter/latin-400.css'
import '@fontsource/inter/latin-500.css'
import '@fontsource/ibm-plex-mono/latin-400.css'
import './styles/fonts.css'
import './styles/tokens.css'
import './styles/global.css'
import { routes } from './routes'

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
