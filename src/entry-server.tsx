import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { createStaticHandler, createStaticRouter, StaticRouterProvider } from 'react-router'
import { routes } from './routes'

const handler = createStaticHandler(routes)

/**
 * Build-time render of one route to the markup that goes inside `<div id="root">`
 * (`scripts/write-route-html.mjs` calls this for every page it writes). The tree matches
 * `main.tsx` so the browser can hydrate it. No route has a loader, so there is no hydration
 * data to embed (`hydrate={false}`).
 */
export async function render(path: string): Promise<string> {
  const context = await handler.query(new Request(new URL(path, 'https://singhshivam.in')))
  if (context instanceof Response) {
    throw new Error(`Pre-render of ${path} returned a ${context.status} response`)
  }
  const router = createStaticRouter(handler.dataRoutes, context)
  return renderToString(
    <StrictMode>
      <StaticRouterProvider router={router} context={context} hydrate={false} />
    </StrictMode>,
  )
}
