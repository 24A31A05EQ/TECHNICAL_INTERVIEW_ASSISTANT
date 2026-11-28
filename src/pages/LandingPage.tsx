import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  Award,
  BookOpen,
  Bot,
  CheckCircle2,
  Code2,
  Cpu,
  FileText,
  Flame,
  LayoutDashboard,
  Sparkles,
  Swords,
  Trophy,
} from 'lucide-react'
import { PublicLayout } from '../components/layout/PublicLayout'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { TiltCard } from '../components/ui/TiltCard'
import { DIFFICULTY_LEVELS, INTERVIEW_CATEGORIES } from '../data/navigation'
import type { DifficultyLevel } from '../data/navigation'

const PLATFORM_FEATURES = [
  {
    title: 'AI Technical Interviewer',
    description:
      'One-question-at-a-time mock interviews across 12 core tracks with structured scoring, strengths, weaknesses, and ideal answers.',
    icon: Bot,
    accent: 'green' as const,
    to: '/practice',
    cta: 'Preview Interview Studio',
  },
  {
    title: 'Roadmaps & Prep Kits',
    description:
      'Organized topic notes, curated preparation kits, and high-yield practice prompts built for engineering interviews.',
    icon: BookOpen,
    accent: 'blue' as const,
    to: '/guides',
    cta: 'Explore Guides',
  },
  {
    title: 'Timed Skill Certifications',
    description:
      'Prove domain proficiency under real time constraints and earn shareable technical assessment certificates.',
    icon: Award,
    accent: 'orange' as const,
    to: '/certify',
    cta: 'View Certifications',
  },
  {
    title: 'Contests & Leaderboard',
    description:
      'Join upcoming coding and systems sprints, inspect archived rounds, and track global rank progression.',
    icon: Swords,
    accent: 'orange' as const,
    to: '/compete',
    cta: 'Browse Contests',
  },
  {
    title: 'Interactive Resume Builder',
    description:
      'Craft an ATS-ready engineering resume with live preview and clean print/PDF export right inside the platform.',
    icon: FileText,
    accent: 'green' as const,
    to: '/resume',
    cta: 'Open Resume Builder',
  },
  {
    title: 'Performance Analytics',
    description:
      'Monitor interview trends, submission history, saved bookmarks, and streaks from a single dark/light dashboard.',
    icon: Trophy,
    accent: 'blue' as const,
    to: '/dashboard',
    cta: 'Open Dashboard',
  },
]

export function LandingPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>(INTERVIEW_CATEGORIES[3].name)
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyLevel>('Intermediate')
  const navigate = useNavigate()

  return (
    <PublicLayout>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200 dark:border-slate-800/80">
        <div className="bg-grid-pattern pointer-events-none absolute inset-0 opacity-70 dark:opacity-50" />
        <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-emerald-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-blue-500/15 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-20">
          <div className="lg:col-span-7 animate-fade-slide-up">
            <div className="flex flex-wrap items-center gap-2">
              <Badge color="green" dot>
                Black · Green · Blue · Orange Engineering UI
              </Badge>
              <Badge color="orange">Phase 1 Live UI</Badge>
            </div>

            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-950 sm:text-5xl lg:text-6xl dark:text-white">
              Master Technical Interviews{' '}
              <span className="bg-gradient-to-r from-emerald-500 via-blue-500 to-orange-500 bg-clip-text text-transparent">
                With Precision.
              </span>
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
              A modern coding and interview preparation platform combining AI-guided mock sessions,
              structured CS roadmaps, timed certifications, live contests, and an ATS-friendly
              resume studio.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link to="/dashboard">
                <Button
                  variant="primary"
                  size="lg"
                  leftIcon={<LayoutDashboard className="h-4 w-4" />}
                  rightIcon={<ArrowRight className="h-4 w-4" />}
                >
                  Launch Dashboard
                </Button>
              </Link>
              <Link to="/practice">
                <Button
                  variant="secondary"
                  size="lg"
                  leftIcon={<Bot className="h-4 w-4" />}
                >
                  Explore AI Practice
                </Button>
              </Link>
              <Link to="/auth">
                <Button variant="outline" size="lg">
                  Sign Up / Login
                </Button>
              </Link>
            </div>

            <div className="mt-8 grid max-w-lg grid-cols-3 gap-4 border-t border-slate-200 pt-6 dark:border-slate-800">
              <div>
                <p className="text-2xl font-extrabold text-emerald-500">12</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Core Tech Tracks</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-blue-500">3</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Difficulty Tiers</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-orange-500">10+</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Integrated Modules</p>
              </div>
            </div>
          </div>

          {/* Interactive 3D Terminal Preview */}
          <div className="lg:col-span-5">
            <TiltCard glow="green" maxTilt={6} className="p-0 overflow-hidden bg-slate-950 dark:bg-[#0b1017]">
              <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-orange-500" />
                  <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                  <span className="ml-2 font-mono text-xs text-slate-400">
                    interview-session.tsx
                  </span>
                </div>
                <Badge color="green" dot>
                  Preview
                </Badge>
              </div>

              <div className="space-y-4 p-5 text-slate-100">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs text-emerald-400">
                    <Cpu className="h-3.5 w-3.5" />
                    Track: {selectedCategory}
                  </span>
                  <Badge color="orange">{selectedDifficulty}</Badge>
                </div>

                <div className="rounded-xl border border-slate-800 bg-[#070a0f] p-3.5">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-blue-400">
                    Sample Prompt Preview
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
                    Explain how you would design a thread-safe LRU Cache with O(1) lookup and
                    eviction, and discuss trade-offs under high concurrency.
                  </p>
                </div>

                {/* Quick selector inside card */}
                <div>
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Try Selecting Difficulty
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {DIFFICULTY_LEVELS.map((level) => (
                      <button
                        key={level}
                        type="button"
                        onClick={() => setSelectedDifficulty(level)}
                        className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                          selectedDifficulty === level
                            ? 'border-emerald-500 bg-emerald-500/20 text-emerald-300'
                            : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:border-slate-700 hover:text-white'
                        }`}
                      >
                        {level}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-slate-800 pt-3">
                  <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                    <Sparkles className="h-3.5 w-3.5 text-orange-400" />
                    Local Ollama (qwen2.5:3b) integration active
                  </span>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => navigate('/practice')}
                    rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
                  >
                    Open Studio
                  </Button>
                </div>
              </div>
            </TiltCard>
          </div>
        </div>
      </section>

      {/* 12 Technical Categories Section */}
      <section id="tracks" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <Badge color="blue" dot>
              Interview Tracks
            </Badge>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl dark:text-white">
              12 Core Engineering Domains
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Click any category to preview it in the hero simulator or launch the practice workspace.
            </p>
          </div>
          <Link to="/practice">
            <Button variant="outline" size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
              Go to AI Practice
            </Button>
          </Link>
        </div>

        <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {INTERVIEW_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.name
            return (
              <TiltCard
                key={cat.id}
                glow={cat.color}
                maxTilt={4}
                onClick={() => setSelectedCategory(cat.name)}
                className={`p-4 ${
                  active ? 'ring-2 ring-emerald-500/60 border-emerald-500/50' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <Code2 className="h-4 w-4 text-emerald-500" />
                  <Badge color={cat.color}>{cat.tag}</Badge>
                </div>
                <p className="mt-3 text-sm font-bold text-slate-950 dark:text-white">
                  {cat.name}
                </p>
              </TiltCard>
            )
          })}
        </div>
      </section>

      {/* Platform Feature Cards */}
      <section
        id="platform"
        className="border-t border-slate-200 bg-slate-50/70 py-14 dark:border-slate-800/80 dark:bg-[#0a0e14]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <Badge color="orange" dot>
              Complete Ecosystem
            </Badge>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl dark:text-white">
              Everything You Need in One Workflow
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Every module is routed and ready in the dashboard sidebar—built cleanly in phases.
            </p>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {PLATFORM_FEATURES.map((feat) => {
              const Icon = feat.icon
              return (
                <TiltCard key={feat.title} glow={feat.accent} className="flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-emerald-400 dark:bg-[#141c28]">
                        <Icon className="h-5 w-5" />
                      </div>
                      <CheckCircle2 className="h-4 w-4 text-emerald-500/70" />
                    </div>
                    <h3 className="mt-4 text-base font-bold text-slate-950 dark:text-white">
                      {feat.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {feat.description}
                    </p>
                  </div>
                  <div className="mt-5 pt-3 border-t border-slate-200/80 dark:border-slate-800">
                    <Link
                      to={feat.to}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-emerald-500 dark:text-blue-400"
                    >
                      {feat.cta}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </TiltCard>
              )
            })}
          </div>

          {/* CTA Banner */}
          <div className="mt-12 flex flex-col items-start justify-between gap-6 rounded-3xl border border-emerald-500/30 bg-slate-950 p-6 text-white sm:flex-row sm:items-center sm:p-8 dark:bg-[#0d141d]">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-orange-400">
                <Flame className="h-4 w-4" />
                Ready to Build Today
              </div>
              <h3 className="mt-2 text-xl font-extrabold sm:text-2xl">
                Jump into the PrepForge Dashboard
              </h3>
              <p className="mt-1 text-sm text-slate-300">
                Explore the dark/light coding UI, responsive sidebar, analytics preview, and all 11
                feature pages.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/dashboard">
                <Button variant="primary" size="lg" rightIcon={<ArrowRight className="h-4 w-4" />}>
                  Go to Dashboard
                </Button>
              </Link>
              <Link to="/settings">
                <Button variant="accent" size="lg">
                  Theme & Setup
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  )
}
