import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useLocation } from 'react-router'
import { navigation } from '../data/dashboard'
import Sidebar from './Sidebar'
import TopBar from './TopBar'

type AppLayoutProps = {
  children: ReactNode
}

export default function AppLayout({ children }: AppLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const mainRef = useRef<HTMLElement>(null)
  const location = useLocation()
  const previousPathRef = useRef(location.pathname)
  const currentPage: string = navigation.find((item) => item.path === location.pathname)?.label ?? 'Page not found'

  useEffect(() => {
    if (previousPathRef.current === location.pathname) return
    previousPathRef.current = location.pathname
    mainRef.current?.focus()
  }, [location.pathname])

  useEffect(() => {
    if (!sidebarOpen) return

    const isMobile = window.matchMedia('(max-width: 767px)').matches
    const sidebar = document.querySelector<HTMLElement>('[aria-label="Main sidebar"]')
    const focusableElements = sidebar?.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled])',
    )
    const firstFocusable = focusableElements?.item(0)
    const lastFocusable = focusableElements?.item((focusableElements.length ?? 1) - 1)

    if (isMobile) firstFocusable?.focus()

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSidebarOpen(false)
        menuButtonRef.current?.focus()
        return
      }

      if (event.key === 'Tab' && isMobile && firstFocusable && lastFocusable) {
        if (event.shiftKey && document.activeElement === firstFocusable) {
          event.preventDefault()
          lastFocusable.focus()
        } else if (!event.shiftKey && document.activeElement === lastFocusable) {
          event.preventDefault()
          firstFocusable.focus()
        }
      }
    }

    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [sidebarOpen])

  const closeSidebar = () => {
    setSidebarOpen(false)
    menuButtonRef.current?.focus()
  }

  return (
    <div className="min-h-screen bg-background">
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          className="fixed inset-0 z-30 bg-black/60 md:hidden"
          onClick={closeSidebar}
        />
      )}
      <Sidebar
        isOpen={sidebarOpen}
        onNavigate={() => {
          setSidebarOpen(false)
          if (window.matchMedia('(max-width: 767px)').matches) {
            menuButtonRef.current?.focus()
          }
        }}
      />
      <div className="min-h-screen md:pl-64">
        <TopBar
          page={currentPage}
          menuButtonRef={menuButtonRef}
          sidebarOpen={sidebarOpen}
          onMenuClick={() => setSidebarOpen((open) => !open)}
        />
        <main
          ref={mainRef}
          id="main-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-[1440px] px-5 pb-10 pt-8 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[-2px] focus-visible:outline-accent sm:px-8 lg:px-10"
        >
          {children}
        </main>
      </div>
    </div>
  )
}
