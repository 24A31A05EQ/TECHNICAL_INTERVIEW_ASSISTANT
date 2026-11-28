import { useState } from 'react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Menu, X } from 'lucide-react'
import { BrandLogo } from '../ui/BrandLogo'
import { ThemeToggle } from '../ui/ThemeToggle'
import { Button } from '../ui/Button'

interface PublicLayoutProps {
  children: ReactNode
}

export function PublicLayout({ children }: PublicLayoutProps) {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-950 dark:bg-[#07090d] dark:text-slate-50">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#07090d]/85">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="focus:outline-none">
            <BrandLogo />
          </Link>

          <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex dark:text-slate-300">
            <a href="#tracks" className="hover:text-emerald-500 transition-colors">
              12 Tracks
            </a>
            <a href="#platform" className="hover:text-blue-500 transition-colors">
              Platform
            </a>
            <Link to="/guides" className="hover:text-emerald-500 transition-colors">
              Guides
            </Link>
            <Link to="/compete" className="hover:text-orange-500 transition-colors">
              Compete
            </Link>
            <Link to="/dashboard" className="hover:text-blue-500 transition-colors">
              Dashboard
            </Link>
          </nav>

          <div className="hidden items-center gap-2.5 md:flex">
            <ThemeToggle />
            <Link to="/auth">
              <Button variant="outline" size="sm">
                Sign In
              </Button>
            </Link>
            <Link to="/dashboard">
              <Button variant="primary" size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                Open Studio
              </Button>
            </Link>
          </div>

          <div className="flex items-center gap-2 md:hidden">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 cursor-pointer"
              aria-label="Toggle menu"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden dark:border-slate-800 dark:bg-[#0a0e14]">
            <div className="flex flex-col gap-3 text-sm font-medium">
              <Link to="/dashboard" onClick={() => setMenuOpen(false)} className="py-1">
                Dashboard
              </Link>
              <Link to="/practice" onClick={() => setMenuOpen(false)} className="py-1">
                AI Practice
              </Link>
              <Link to="/guides" onClick={() => setMenuOpen(false)} className="py-1">
                Learning Guides
              </Link>
              <Link to="/compete" onClick={() => setMenuOpen(false)} className="py-1">
                Compete
              </Link>
              <Link to="/auth" onClick={() => setMenuOpen(false)} className="py-1 text-emerald-500">
                Sign In / Sign Up
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-slate-200 bg-slate-50 dark:border-slate-800/80 dark:bg-[#0a0e14]">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-8 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-6 lg:px-8 dark:text-slate-400">
          <div className="flex items-center gap-3">
            <BrandLogo compact />
            <span>
              PrepForge AI · Technical Interview Preparation Platform (Phase 1 Foundation)
            </span>
          </div>
          <div className="flex flex-wrap gap-4">
            <Link to="/dashboard" className="hover:text-emerald-500">
              Dashboard
            </Link>
            <Link to="/practice" className="hover:text-blue-500">
              AI Practice
            </Link>
            <Link to="/certify" className="hover:text-orange-500">
              Certify
            </Link>
            <Link to="/resume" className="hover:text-emerald-500">
              Resume Builder
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
