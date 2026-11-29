export type ResumeTemplateId = 'classic' | 'modern' | 'developer' | 'minimal'

export interface ResumeTemplateMeta {
  id: ResumeTemplateId
  name: string
  tagline: string
  description: string
  badgeLabel: string
  accent: 'blue' | 'green' | 'orange'
  atsRecommended?: boolean
}

export const RESUME_TEMPLATES: ResumeTemplateMeta[] = [
  {
    id: 'classic',
    name: 'Classic',
    tagline: 'Single-column ATS standard',
    description:
      'Clean, conservative single-column hierarchy built for strict Applicant Tracking Systems and traditional recruiting.',
    badgeLabel: 'ATS Optimized',
    accent: 'blue',
    atsRecommended: true,
  },
  {
    id: 'modern',
    name: 'Modern',
    tagline: 'Refined contemporary layout',
    description:
      'Sharp typographic contrast, accent header band, and structured skill pills with clear visual hierarchy.',
    badgeLabel: 'Contemporary',
    accent: 'green',
  },
  {
    id: 'developer',
    name: 'Developer',
    tagline: 'Projects, skills & GitHub first',
    description:
      'Software engineering focus highlighting GitHub/coding profiles, stack skills, projects, experience, and education.',
    badgeLabel: 'Dev · ATS Ready',
    accent: 'orange',
    atsRecommended: true,
  },
  {
    id: 'minimal',
    name: 'Minimal',
    tagline: 'Editorial calm & whitespace',
    description:
      'Understated monochrome typography with thin hairline dividers and minimal visual decoration.',
    badgeLabel: 'Clean Editorial',
    accent: 'blue',
  },
]

export const RESUME_TEMPLATE_IDS = new Set<ResumeTemplateId>(RESUME_TEMPLATES.map((t) => t.id))

export function isResumeTemplateId(value: unknown): value is ResumeTemplateId {
  return typeof value === 'string' && RESUME_TEMPLATE_IDS.has(value as ResumeTemplateId)
}

export function getResumeTemplateMeta(id: ResumeTemplateId): ResumeTemplateMeta {
  return RESUME_TEMPLATES.find((t) => t.id === id) ?? RESUME_TEMPLATES[0]
}
