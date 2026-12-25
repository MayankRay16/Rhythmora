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
  const location = useLocation()
  const currentPage = navigation.find((item) => item.path === location.pathname)?.label ?? 'Overview'

  useEffect(() => {
    if (!sidebarOpen) return

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSidebarOpen(false)
        menuButtonRef.current?.focus()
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
          onMenuClick={() => setSidebarOpen(true)}
        />
        <main id="main-content" className="mx-auto w-full max-w-[1440px] px-5 pb-10 pt-8 sm:px-8 lg:px-10">
          {children}
        </main>
      </div>
    </div>
  )
}
