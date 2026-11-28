import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Bookmark, BookmarkX, Search, Trash2 } from 'lucide-react'
import { AppShell } from '../components/layout/AppShell'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { PhasePreviewNotice } from '../components/ui/PhasePreviewNotice'
import { SectionHeader } from '../components/ui/SectionHeader'
import { TiltCard } from '../components/ui/TiltCard'
import { useDemoState } from '../context/useDemoState'

export function BookmarksPage() {
  const { bookmarks, removeBookmark } = useDemoState()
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
          title="Saved Questions & Learning Resources"
          subtitle="Manage items you bookmarked from Learning Guides and AI Interview Practice."
          actions={
            <Link to="/guides">
              <Button variant="outline" size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                Browse Guides
              </Button>
            </Link>
          }
        />

        <PhasePreviewNotice
          phaseLabel="Local Bookmark Persistence"
          description="Bookmarks are saved in browser localStorage. Bookmark or unbookmark any guide or interview question to see updates immediately."
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {(['all', 'guide', 'question', 'resource'] as const).map((t) => (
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
                {t}
              </button>
            ))}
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

        {visible.length === 0 ? (
          <TiltCard glow="none" className="py-12 text-center">
            <BookmarkX className="mx-auto h-9 w-9 text-slate-400" />
            <h2 className="mt-3 text-base font-bold text-slate-950 dark:text-white">
              No bookmarks found
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Save any topic from Learning Guides or a question in AI Practice to revisit it here.
            </p>
            <div className="mt-4 flex justify-center gap-2.5">
              <Link to="/guides">
                <Button variant="primary" size="sm">
                  Explore Guides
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
            {visible.map((item) => (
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
                    onClick={() => removeBookmark(item.id)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-orange-500 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>
              </TiltCard>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  )
}
