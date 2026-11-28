import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { PublicLayout } from '../components/layout/PublicLayout'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'

export function NotFoundPage() {
  return (
    <PublicLayout>
      <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-20 text-center">
        <Badge color="orange">404 · Route Not Found</Badge>
        <h1 className="mt-4 text-3xl font-extrabold text-slate-950 dark:text-white">
          This page doesn&apos;t exist
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Return to the public landing page or open your dashboard studio.
        </p>
        <div className="mt-6 flex gap-3">
          <Link to="/">
            <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              Home
            </Button>
          </Link>
          <Link to="/dashboard">
            <Button variant="primary">Dashboard</Button>
          </Link>
        </div>
      </div>
    </PublicLayout>
  )
}
