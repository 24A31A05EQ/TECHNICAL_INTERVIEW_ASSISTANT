import { useState } from 'react'
import type { ReactNode } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  Bell,
  ChevronLeft,
  ChevronRight,
  LogIn,
  LogOut,
  Menu,
  Play,
  Search,
  Sparkles,
  User,
  X,
} from 'lucide-react'
import { useAuth } from '../../context/useAuth'
import { useDemoState } from '../../context/useDemoState'
import { SIDEBAR_NAV_ITEMS } from '../../data/navigation'
import type { NavItem } from '../../data/navigation'
import { BrandLogo } from '../ui/BrandLogo'
import { ThemeToggle } from '../ui/ThemeToggle'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'

interface AppShellProps {
  children: ReactNode
}

const GROUP_LABELS: Record<NavItem['group'], string> = {
  core: 'Interview Studio',
  learn: 'Learn & Compete',
  workspace: 'Career & Account',
}

const SHELL_NOTIFICATIONS = [
  {
    id: 'n-1',
    title: 'Weekly Algo Sprint #14',
    detail: 'Simulated contest: Saturday 8:00 PM IST · 90 mins',
    time: 'Upcoming',
    tone: 'orange' as const,
    to: '/compete',
  },
  {
    id: 'n-2',
    title: 'Frontend Interaction Layer Active',
    detail: 'Local demo state active. Configure notification settings anytime.',
    time: 'Setup',
    tone: 'blue' as const,
    to: '/settings',
  },
  {
    id: 'n-3',
    title: 'System Design Kit Ready',
    detail: 'Consistent hashing, sharding & caching guides available.',
    time: 'Guide',
    tone: 'green' as const,
    to: '/guides?topic=guide-system-design',
  },
]

export function AppShell({ children }: AppShellProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const location = useLocation()
  const navigate = useNavigate()
  const { isConfigured, isAuthenticated, signOut } = useAuth()
  const {
    profile,
    updateProfile,
    readNotificationIds,
    markNotificationRead,
    syncError,
    clearSyncError,
  } = useDemoState()

  const groups: NavItem['group'][] = ['core', 'learn', 'workspace']
  const unreadCount = SHELL_NOTIFICATIONS.filter(
    (n) => !readNotificationIds.includes(n.id),
  ).length

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const q = searchQuery.trim().toLowerCase()
    if (!q) return
    const match = SIDEBAR_NAV_ITEMS.find((item) => item.label.toLowerCase().includes(q))
    if (match) {
      navigate(match.to)
      setSearchQuery('')
    } else {
      navigate('/guides')
    }
  }

  const handleDemoLogout = async () => {
    if (isConfigured && isAuthenticated) {
      await signOut()
    }
    void updateProfile({ demoSignedIn: false })
    navigate('/')
  }

  const renderNavContent = (isMobile: boolean) => (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-4 dark:border-slate-800/80">
          <Link to="/" onClick={() => setMobileOpen(false)} className="focus:outline-none">
            <BrandLogo compact={!isMobile && sidebarCollapsed} />
          </Link>
          {isMobile ? (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-white/5 cursor-pointer"
              aria-label="Close navigation"
            >
              <X className="h-5 w-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setSidebarCollapsed((c) => !c)}
              className="hidden rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 lg:inline-flex dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-white cursor-pointer"
              aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {sidebarCollapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </button>
          )}
        </div>

        <nav className="space-y-5 px-3 py-4" aria-label="Primary Sidebar">
          {groups.map((group) => {
            const items = SIDEBAR_NAV_ITEMS.filter((item) => item.group === group)
            return (
              <div key={group}>
                {(!sidebarCollapsed || isMobile) && (
                  <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    {GROUP_LABELS[group]}
                  </p>
                )}
                <ul className="space-y-1">
                  {items.map((item) => {
                    const Icon = item.icon
                    return (
                      <li key={item.to}>
                        <NavLink
                          to={item.to}
                          onClick={() => setMobileOpen(false)}
                          title={sidebarCollapsed && !isMobile ? item.label : undefined}
                          className={({ isActive }) =>
                            `group flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 ${
                              isActive
                                ? 'bg-emerald-500/12 text-emerald-700 ring-1 ring-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300'
                                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-white'
                            }`
                          }
                        >
                          {({ isActive }) => (
                            <>
                              <span className="flex items-center gap-3 min-w-0">
                                <Icon
                                  className={`h-4 w-4 shrink-0 transition-transform duration-150 group-hover:scale-110 ${
                                    isActive
                                      ? 'text-emerald-500'
                                      : 'text-slate-400 group-hover:text-blue-500 dark:text-slate-500'
                                  }`}
                                />
                                {(!sidebarCollapsed || isMobile) && (
                                  <span className="truncate">{item.label}</span>
                                )}
                              </span>
                              {(!sidebarCollapsed || isMobile) && item.badge && (
                                <span className="ml-2 rounded-md bg-slate-900/5 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-white/10 dark:text-slate-300">
                                  {item.badge}
                                </span>
                              )}
                            </>
                          )}
                        </NavLink>
                      </li>
                    )
                  })}
                </ul>
              </div>
            )
          })}
        </nav>
      </div>

      <div className="border-t border-slate-200 p-3 dark:border-slate-800/80">
        {!sidebarCollapsed || isMobile ? (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-[#0b1017]">
            <div className="flex items-center justify-between">
              <Badge color={isAuthenticated ? 'green' : 'orange'} dot>
                {isAuthenticated ? 'Supabase Sync' : isConfigured ? 'Signed Out' : 'Local Preview'}
              </Badge>
              <span className="font-mono text-[10px] text-slate-500">
                {isAuthenticated ? 'Verified' : 'Local'}
              </span>
            </div>
            <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
              {isAuthenticated
                ? 'Authenticated via Supabase with RLS-protected persistence.'
                : 'Add Supabase keys in .env to enable live auth & cloud persistence.'}
            </p>
            <Link
              to="/practice"
              onClick={() => setMobileOpen(false)}
              className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-slate-950 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-600 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
            >
              <Play className="h-3.5 w-3.5" />
              Start Practice
            </Link>
          </div>
        ) : (
          <Link
            to="/practice"
            title="Start Practice"
            className="flex h-10 w-full items-center justify-center rounded-xl bg-emerald-500 text-slate-950 hover:bg-emerald-400"
          >
            <Sparkles className="h-4 w-4" />
          </Link>
        )}
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950 dark:bg-[#07090d] dark:text-slate-50">
      {/* Desktop Sidebar */}
      <aside
        className={`no-print fixed inset-y-0 left-0 z-30 hidden border-r border-slate-200 bg-white transition-all duration-300 lg:block dark:border-slate-800/80 dark:bg-[#0a0e14] ${
          sidebarCollapsed ? 'w-20' : 'w-64'
        }`}
      >
        {renderNavContent(false)}
      </aside>

      {/* Mobile Drawer Backdrop */}
      {mobileOpen && (
        <div
          className="no-print fixed inset-0 z-40 bg-black/60 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile Sidebar Drawer */}
      <aside
        className={`no-print fixed inset-y-0 left-0 z-50 w-72 border-r border-slate-200 bg-white transition-transform duration-300 lg:hidden dark:border-slate-800 dark:bg-[#0a0e14] ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {renderNavContent(true)}
      </aside>

      {/* Main Content Area */}
      <div
        className={`flex min-h-screen flex-col transition-all duration-300 print:pl-0 ${
          sidebarCollapsed ? 'lg:pl-20' : 'lg:pl-64'
        }`}
      >
        <header className="no-print sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-slate-200/90 bg-white/85 px-4 backdrop-blur-md sm:px-6 dark:border-slate-800/80 dark:bg-[#07090d]/85">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 lg:hidden dark:border-slate-800 dark:text-slate-200 dark:hover:bg-white/5 cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            <form onSubmit={handleQuickSearch} className="relative hidden sm:block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Jump to page (e.g. practice, resume, certify)..."
                className="h-9 w-64 rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none md:w-80 dark:border-slate-800 dark:bg-[#0d121a] dark:text-slate-100"
              />
            </form>
          </div>

          <div className="flex items-center gap-2.5">
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Play className="h-3.5 w-3.5" />}
              onClick={() => navigate('/practice')}
              className="hidden sm:inline-flex"
            >
              Quick Interview
            </Button>

            {/* Notifications Popover */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotificationsOpen((o) => !o)}
                aria-label="Toggle notifications"
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition-colors hover:border-blue-500/50 dark:border-slate-800 dark:bg-[#0e141d] dark:text-slate-200 cursor-pointer"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-orange-500" />
                )}
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-slate-200 bg-white p-3 shadow-2xl dark:border-slate-800 dark:bg-[#0d121a]">
                  <div className="mb-2 flex items-center justify-between px-1">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Notifications ({unreadCount} Unread)
                    </span>
                    <button
                      type="button"
                      onClick={() => setNotificationsOpen(false)}
                      className="text-xs text-blue-500 hover:underline cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                  <div className="space-y-2">
                    {SHELL_NOTIFICATIONS.map((n) => {
                      const isRead = readNotificationIds.includes(n.id)
                      return (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            markNotificationRead(n.id)
                            setNotificationsOpen(false)
                            navigate(n.to)
                          }}
                          className={`w-full rounded-xl border p-2.5 text-left transition-colors hover:border-blue-500/40 cursor-pointer ${
                            isRead
                              ? 'border-slate-200/60 bg-slate-50/50 opacity-75 dark:border-slate-800/60 dark:bg-[#0b1017]'
                              : 'border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-[#111824]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-slate-900 dark:text-white">
                              {n.title}
                            </span>
                            <Badge color={n.tone}>{n.time}</Badge>
                          </div>
                          <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-400">
                            {n.detail}
                          </p>
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>

            <ThemeToggle />

            {isAuthenticated || profile.demoSignedIn ? (
              <div className="flex items-center gap-1.5">
                <Link
                  to="/profile"
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-800 transition-colors hover:border-emerald-500/50 dark:border-slate-800 dark:bg-[#0e141d] dark:text-slate-200"
                >
                  <User className="h-3.5 w-3.5 text-emerald-500" />
                  <span className="hidden md:inline">{profile.fullName.split(' ')[0]}</span>
                </Link>
                <button
                  type="button"
                  onClick={() => void handleDemoLogout()}
                  title="Logout"
                  aria-label="Logout"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:border-orange-500/50 hover:text-orange-500 dark:border-slate-800 dark:bg-[#0e141d] dark:text-slate-300 cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <Link
                to="/auth"
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-800 transition-colors hover:border-emerald-500/50 dark:border-slate-800 dark:bg-[#0e141d] dark:text-slate-200"
              >
                <LogIn className="h-3.5 w-3.5 text-emerald-500" />
                <span className="hidden md:inline">Sign In</span>
              </Link>
            )}
          </div>
        </header>

        <main
          key={location.pathname}
          className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8 print:max-w-none print:p-0 animate-fade-slide-up"
        >
          {syncError && (
            <div className="no-print mb-4 flex items-center justify-between gap-3 rounded-xl border border-orange-500/35 bg-orange-500/10 px-4 py-2.5 text-xs text-orange-700 dark:text-orange-300">
              <span>{syncError}</span>
              <button
                type="button"
                onClick={clearSyncError}
                className="font-bold underline cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  )
}
