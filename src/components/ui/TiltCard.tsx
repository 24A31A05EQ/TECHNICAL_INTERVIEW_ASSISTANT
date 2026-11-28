import { useRef, useState } from 'react'
import type { MouseEvent, ReactNode } from 'react'

export type GlowAccent = 'green' | 'blue' | 'orange' | 'none'

interface TiltCardProps {
  children: ReactNode
  className?: string
  glow?: GlowAccent
  maxTilt?: number
  onClick?: () => void
}

const GLOW_RING: Record<GlowAccent, string> = {
  green: 'hover:border-emerald-500/50 hover:shadow-emerald-500/10',
  blue: 'hover:border-blue-500/50 hover:shadow-blue-500/10',
  orange: 'hover:border-orange-500/50 hover:shadow-orange-500/10',
  none: 'hover:border-slate-300 dark:hover:border-slate-700',
}

export function TiltCard({
  children,
  className = '',
  glow = 'green',
  maxTilt = 5,
  onClick,
}: TiltCardProps) {
  const cardRef = useRef<HTMLDivElement>(null)
  const [transform, setTransform] = useState('perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0px)')

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const rect = el.getBoundingClientRect()
    const x = (event.clientX - rect.left) / rect.width
    const y = (event.clientY - rect.top) / rect.height

    const rotateY = (x - 0.5) * (maxTilt * 2)
    const rotateX = (0.5 - y) * (maxTilt * 2)

    setTransform(
      `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-3px)`,
    )
  }

  const handleMouseLeave = () => {
    setTransform('perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0px)')
  }

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      style={{ transform, transformStyle: 'preserve-3d' }}
      className={`rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm transition-all duration-200 ease-out will-change-transform hover:shadow-xl dark:border-slate-800/90 dark:bg-[#0d121a] ${GLOW_RING[glow]} ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      {children}
    </div>
  )
}
