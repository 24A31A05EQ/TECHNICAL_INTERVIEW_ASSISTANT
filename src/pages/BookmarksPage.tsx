import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  ArrowRight,
  Bookmark,
  BookmarkX,
  Loader2,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react'
import { AppShell } from '../components/layout/AppShell'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { PhasePreviewNotice } from '../components/ui/PhasePreviewNotice'
import { SectionHeader } from '../components/ui/SectionHeader'
import { TiltCard } from '../components/ui/TiltCard'
import { useAuth } from '../context/useAuth'
import { useDemoState } from '../context/useDemoState'

export function BookmarksPage() {
  const { isAuthenticated } = useAuth()
  const {
    bookmarks,
    pendingBookmarkIds,
    removeBookmark,
    syncingCloud,
    syncError,
    clearSyncError,
    refreshCloudData,
  } = useDemoState()
  const [filter, setFilter] = useState<'all' | 'guide' | 'question' | 'resource'>('all')
  const [query, setQuery] = useState('')

  const visible = bookmarks.filter((item) => {
    if (filter !== 'all' && item.type !== filter) return false
    if (query.trim()) {
      const q = query.toLowerCase()
      return (
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q)
      )
    }
    return true
  })

  return (
    <AppShell>
      <div className="space-y-6">
        <SectionHeader
          eyebrow="Bookmarks"
          eyebrowColor="blue"
          title="Saved Guides, Certifications & Questions"
          subtitle="Manage items you bookmarked from Learning Guides, Certifications, and AI Interview Practice."
          actions={
            <div className="flex flex-wrap items-center gap-2">
              {isAuthenticated && (
                <Button
                  variant="outline"
                  size="sm"
                  disabled={syncingCloud}
                  onClick={() => void refreshCloudData()}
                  leftIcon={
                    <RefreshCw className={`h-3.5 w-3.5 ${syncingCloud ? 'animate-spin' : ''}`} />
                  }
                >
                  {syncingCloud ? 'Syncing...' : 'Refresh'}
                </Button>
              )}
              <Link to="/guides">
                <Button variant="outline" size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                  Browse Guides
                </Button>
              </Link>
            </div>
          }
        />

        <PhasePreviewNotice
          phaseLabel={
            isAuthenticated
              ? syncingCloud
                ? 'Syncing Supabase Bookmarks...'
                : 'Supabase Account Synced'
              : 'Local Browser Storage'
          }
          description={
            isAuthenticated
              ? 'Bookmarks persist in your Supabase account across refreshes and devices with user-scoped Row-Level Security.'
              : 'Sign in with a verified account to persist bookmarks across devices and sessions.'
          }
        />

        {syncError && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-orange-500/40 bg-orange-500/10 px-4 py-3 text-xs text-orange-800 dark:text-orange-200">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" />
              <span>{syncError}</span>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={syncingCloud}
                onClick={() => void refreshCloudData()}
              >
                Retry Sync
              </Button>
              <Button variant="ghost" size="sm" onClick={clearSyncError}>
                Dismiss
              </Button>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {(['all', 'guide', 'question', 'resource'] as const).map((t) => {
              const count =
                t === 'all' ? bookmarks.length : bookmarks.filter((b) => b.type === t).length
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => setFilter(t)}
                  className={`rounded-xl border px-3.5 py-1.5 text-xs font-bold capitalize transition-colors cursor-pointer ${
                    filter === t
                      ? 'border-blue-500 bg-blue-600 text-white'
                      : 'border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-[#0d121a] dark:text-slate-300'
                  }`}
                >
                  {t} ({count})
                </button>
              )
            })}
          </div>

          <div className="relative min-w-[220px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search saved items..."
              className="h-9 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-xs focus:border-blue-500 focus:outline-none dark:border-slate-800 dark:bg-[#0d121a]"
            />
          </div>
        </div>

        {syncingCloud && bookmarks.length === 0 ? (
          <TiltCard glow="none" className="py-12 text-center">
            <Loader2 className="mx-auto h-7 w-7 animate-spin text-blue-500" />
            <p className="mt-3 text-xs font-medium text-slate-500 dark:text-slate-400">
              Loading your saved bookmarks from Supabase...
            </p>
          </TiltCard>
        ) : visible.length === 0 ? (
          <TiltCard glow="none" className="py-12 text-center">
            <BookmarkX className="mx-auto h-9 w-9 text-slate-400" />
            <h2 className="mt-3 text-base font-bold text-slate-950 dark:text-white">
              {bookmarks.length === 0 ? 'No bookmarks saved yet' : 'No matching bookmarks found'}
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Save any Learning Guide chapter, certification track, or interview question to revisit it here.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2.5">
              <Link to="/guides">
                <Button variant="primary" size="sm">
                  Explore Guides
                </Button>
              </Link>
              <Link to="/certify">
                <Button variant="outline" size="sm">
                  View Certifications
                </Button>
              </Link>
              <Link to="/practice">
                <Button variant="outline" size="sm">
                  Open AI Practice
                </Button>
              </Link>
            </div>
          </TiltCard>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {visible.map((item) => {
              const isPending = pendingBookmarkIds.includes(item.id)
              return (
                <TiltCard key={item.id} glow="blue" className="flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <Bookmark className="h-4 w-4 text-blue-500 fill-current" />
                      <div className="flex items-center gap-1.5">
                        <Badge color="green">{item.type}</Badge>
                        <Badge color="neutral">{item.category}</Badge>
                      </div>
                    </div>
                    <h3 className="mt-3 text-sm font-bold text-slate-950 dark:text-white">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {item.summary}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-3 dark:border-slate-800">
                    <Link
                      to={item.targetPath}
                      className="text-xs font-semibold text-blue-500 hover:underline"
                    >
                      Open Resource →
                    </Link>
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => removeBookmark(item.id)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-orange-500 disabled:opacity-50 cursor-pointer"
                    >
                      {isPending ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="h-3.5 w-3.5" />
                      )}
                      Remove
                    </button>
                  </div>
                </TiltCard>
              )
            })}
          </div>
        )}
      </div>
    </AppShell>
  )
}
