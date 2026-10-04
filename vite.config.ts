import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import type { Plugin } from 'vite'

/** Faces above the fold on every page: DM Sans 300/500 (headings, lead text), Inter 400/500 (top bar, pills). */
const ABOVE_FOLD_FONTS = /(dm-sans-latin-(300|500)|inter-latin-(400|500))-normal-.*\.woff2$/

function preloadAboveFoldFonts(): Plugin {
  return {
    name: 'preload-above-fold-fonts',
    transformIndexHtml(_html, ctx) {
      if (!ctx.bundle) return undefined
      return Object.values(ctx.bundle)
        .filter((asset) => ABOVE_FOLD_FONTS.test(asset.fileName))
        .sort((a, b) => a.fileName.localeCompare(b.fileName))
        .map((asset) => ({
          tag: 'link',
          attrs: { rel: 'preload', as: 'font', type: 'font/woff2', href: `/${asset.fileName}`, crossorigin: '' },
          injectTo: 'head' as const,
        }))
    },
  }
}

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react(), preloadAboveFoldFonts()],
  base: '/',
  // One year for the pre-render and the hydration pass, so the footer's copyright matches (Footer.tsx).
  define: { __BUILD_YEAR__: JSON.stringify(new Date().getFullYear()) },
  // The SSR bundle (dist-ssr) only renders the route HTML at build time; it needs no public files.
  build: { copyPublicDir: !isSsrBuild },
}))
