import { useEffect } from 'react'

/** Sets the content of the named `<meta>` tag in the head, creating the tag when it is missing. */
function setMeta(name: string, content: string) {
  let tag = document.querySelector<HTMLMetaElement>(`meta[name="${name}"]`)
  if (!tag) {
    tag = document.createElement('meta')
    tag.name = name
    document.head.appendChild(tag)
  }
  tag.content = content
}

/**
 * Keeps the head in step with the route during client navigation. The pre-rendered HTML already
 * carries the same values per route (scripts/write-route-html.mjs); `themeColor` is the browser
 * bar colour, black over the dark Skills page and white elsewhere.
 */
export function usePageMeta({ title, description, themeColor }: { title: string; description: string; themeColor: string }) {
  useEffect(() => {
    document.title = title
    setMeta('description', description)
    setMeta('theme-color', themeColor)
  }, [title, description, themeColor])
}
