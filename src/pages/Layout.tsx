import { useEffect, useRef } from 'react'
import { Outlet, ScrollRestoration, useLocation, useNavigationType } from 'react-router'
import { DockNav } from '../components/DockNav'

export function Layout() {
  const { pathname } = useLocation()
  const navigationType = useNavigationType()
  const previousPath = useRef(pathname)

  useEffect(() => {
    if (previousPath.current === pathname) return
    previousPath.current = pathname
    // Back and Forward (POP) restore the scroll position the visitor left; moving focus to the h1
    // at the top would send the next Tab back up the page. Only new pages (PUSH, REPLACE) take focus.
    if (navigationType === 'POP') return
    document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true })
  }, [pathname, navigationType])

  return (
    <>
      <Outlet />
      <DockNav />
      <ScrollRestoration getKey={(location) => (location.key === 'default' ? location.pathname : location.key)} />
    </>
  )
}
